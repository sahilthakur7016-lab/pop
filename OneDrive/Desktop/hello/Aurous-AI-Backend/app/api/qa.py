from fastapi import APIRouter, Depends, HTTPException, status, Request, Query
from slowapi import Limiter
from slowapi.util import get_remote_address
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, func
from sqlalchemy.orm import selectinload
from typing import List, Optional
from app.database import get_db
from app.schemas.qa import QuestionRequest, QuestionResponse, SourceResponse, QuestionHistoryItem, QuestionHistoryResponse
from app.models.question import Question, QuestionSource
from app.models.document import Document
from app.models.user import User
from app.core.security import require_client_admin_or_user
from app.core.rag import get_rag_engine
from app.utils.logging import logger
from app.config import settings
import uuid

router = APIRouter(prefix="/api/qa", tags=["qa"])

# Rate limiting - will be initialized in main.py
limiter = None


def init_rate_limiter(app_limiter):
    """Initialize rate limiter from main app."""
    global limiter
    limiter = app_limiter


def get_user_id_for_rate_limit(request: Request):
    """Extract user ID from request for rate limiting."""
    # This will be set by middleware or we'll use IP as fallback
    return get_remote_address(request)


@router.post("/ask", response_model=QuestionResponse)
async def ask_question(
    request: QuestionRequest,
    request_obj: Request,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_client_admin_or_user)
):
    """Ask a question using RAG. Rate limited."""
    # Rate limiting is handled by SlowAPIMiddleware
    # For per-user rate limiting, we could enhance this later
    if not current_user.client_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Client users only"
        )
    
    try:
        # Check if there are any READY documents for this client (exclude deleted)
        docs_result = await db.execute(
            select(func.count(Document.id)).where(
                Document.client_id == current_user.client_id,
                Document.status == "READY",
                Document.is_deleted == False
            )
        )
        ready_docs_count = docs_result.scalar() or 0
        
        # Also check for processing/error documents to give better error message
        processing_result = await db.execute(
            select(func.count(Document.id)).where(
                Document.client_id == current_user.client_id,
                Document.status == "PROCESSING",
                Document.is_deleted == False
            )
        )
        processing_count = processing_result.scalar() or 0
        
        error_result = await db.execute(
            select(func.count(Document.id)).where(
                Document.client_id == current_user.client_id,
                Document.status == "ERROR",
                Document.is_deleted == False
            )
        )
        error_count = error_result.scalar() or 0
        
        if ready_docs_count == 0:
            error_detail = "No processed documents available."
            if processing_count > 0:
                error_detail += f" {processing_count} document(s) are still being processed. Please wait for processing to complete."
            if error_count > 0:
                error_detail += f" {error_count} document(s) failed processing. Please check and retry those documents."
            if processing_count == 0 and error_count == 0:
                error_detail += " Please upload documents first."
            
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=error_detail
            )
        
        # Use RAG engine to search for chunks first
        rag_engine = get_rag_engine()
        
        # Step 1: Generate question embedding and search Qdrant
        try:
            question_embedding = rag_engine.get_embedding(request.question)
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to generate embedding: {str(e)}"
            )
        
        try:
            from app.core.qdrant import qdrant_manager
            logger.info(f"Searching Qdrant for question: {request.question[:100]}, client_id={current_user.client_id}")
            # Increase top_k significantly to get chunks from ALL documents, not just the most similar ones
            chunks = qdrant_manager.search(
                query_embedding=question_embedding,
                client_id=str(current_user.client_id),
                top_k=30,  # Good balance - enough chunks to search all documents
                score_threshold=0.0  # No threshold - get all chunks
            )
            logger.info(f"Qdrant search returned {len(chunks)} chunks for client_id={current_user.client_id}")
        except Exception as e:
            logger.error(f"Qdrant search failed for client_id={current_user.client_id}: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Vector search failed: {str(e)}. Please check if Qdrant is running."
            )
        
        if not chunks:
            logger.warning(f"No chunks retrieved from Qdrant for client_id={current_user.client_id}, question={request.question[:50]}")
            return QuestionResponse(
                answer="I couldn't find any relevant chunks in the vector database for this question. The documents may not be processed yet or there may be an issue with document indexing. Please check if documents are in READY status.",
                sources=[]
            )
        
        # Step 2: Filter chunks to only include valid (non-deleted, READY) documents
        valid_chunks = []
        valid_document_ids = set()
        document_titles = {}  # Cache document titles
        
        for chunk in chunks:
            try:
                doc_id = uuid.UUID(chunk["document_id"])
                
                # Check if we already validated this document
                if doc_id in valid_document_ids:
                    valid_chunks.append(chunk)
                    continue
                
                # Check if document exists in database, is not deleted, and is READY
                doc_result = await db.execute(
                    select(Document).where(
                        Document.id == doc_id,
                        Document.client_id == current_user.client_id,
                        Document.is_deleted == False,
                        Document.status == "READY"
                    )
                )
                doc = doc_result.scalar_one_or_none()
                
                # Only include chunks from valid documents
                if doc:
                    valid_chunks.append(chunk)
                    valid_document_ids.add(doc_id)
                    document_titles[doc_id] = doc.title
                    logger.debug(f"Valid chunk found from document: {doc.title} (ID: {doc_id})")
                else:
                    logger.debug(f"Chunk from document_id={doc_id} filtered out (document not found, deleted, or not READY)")
            except (ValueError, TypeError) as e:
                logger.warning(f"Skipping invalid document_id: {chunk.get('document_id')}, error: {str(e)}")
                continue
        
        # If no valid chunks found, return early
        if not valid_chunks:
            logger.warning(f"No valid chunks found after filtering for client_id={current_user.client_id}. Total chunks: {len(chunks)}, Valid chunks: {len(valid_chunks)}")
            return QuestionResponse(
                answer="I retrieved chunks from the vector database, but none of them belong to valid (non-deleted, READY) documents. This might mean the documents were deleted or are still processing. Please check document status.",
                sources=[]
            )
        
        # Step 3: Generate answer using only valid chunks - SIMPLE APPROACH
        # Sort by score and use top chunks - simple and effective
        valid_chunks_sorted = sorted(valid_chunks, key=lambda x: x.get('score', 0), reverse=True)
        
        # Use top 20 chunks - simple approach that works
        chunks_to_use = valid_chunks_sorted[:20]
        
        logger.info(f"Using {len(chunks_to_use)} valid chunks (out of {len(valid_chunks)} total valid) for answer generation")
        try:
            answer = rag_engine.generate_answer(request.question, chunks_to_use)
            logger.info(f"Answer generated successfully (length: {len(answer)} chars)")
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to generate answer: {str(e)}"
            )
        
        # Step 4: Format sources from valid chunks (sorted by score)
        source_responses = []
        # Use top 10 sources for display (sorted by relevance score)
        for chunk in valid_chunks_sorted[:10]:
            doc_id = uuid.UUID(chunk["document_id"])
            # Avoid duplicate document sources
            if any(src.document_id == doc_id for src in source_responses):
                continue
            source_responses.append(SourceResponse(
                document_id=doc_id,
                document_title=document_titles.get(doc_id, "Unknown"),
                snippet=chunk["chunk_text"][:500],
                score=chunk.get("score")
            ))
        
        # Store question and answer
        question = Question(
            client_id=current_user.client_id,
            user_id=current_user.id,
            question_text=request.question,
            answer_text=answer
        )
        db.add(question)
        await db.commit()
        await db.refresh(question)
        
        # Store sources - only for valid document IDs
        for source_resp in source_responses:
            # Double check document exists (defensive programming)
            if source_resp.document_id in valid_document_ids:
                question_source = QuestionSource(
                    question_id=question.id,
                    document_id=source_resp.document_id,
                    snippet=source_resp.snippet,
                    score=source_resp.score
                )
                db.add(question_source)
        
        try:
            await db.commit()
        except Exception as db_error:
            # Rollback on error
            await db.rollback()
            logger.error(f"Failed to save question sources: {str(db_error)}")
            # Still return the answer even if sources couldn't be saved
            return QuestionResponse(
                answer=answer,
                sources=source_responses
            )
        
        logger.info("Question answered", question_id=str(question.id), user_id=str(current_user.id))
        
        return QuestionResponse(
            answer=answer,
            sources=source_responses
        )
    
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        
        # Rollback session if there was an error
        try:
            await db.rollback()
        except Exception:
            pass  # Ignore rollback errors
        
        # Get user ID safely (don't access current_user.id if session is broken)
        user_id_str = "unknown"
        try:
            user_id_str = str(current_user.id)
        except Exception:
            pass
        
        logger.error("Q&A error", error=str(e), traceback=error_trace, user_id=user_id_str)
        
        # Provide more helpful error messages
        error_detail = str(e)
        if "foreign key" in error_detail.lower() or "document_id" in error_detail.lower():
            error_detail = "Data inconsistency detected. Some documents may have been deleted. Please try again."
        elif "qdrant" in error_detail.lower() or "connection" in error_detail.lower():
            error_detail = "Vector database connection error. Please check if Qdrant is running."
        elif "openai" in error_detail.lower() or "api" in error_detail.lower():
            error_detail = "OpenAI API error. Please check API key and network connection."
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process question: {error_detail}"
        )


@router.get("/history", response_model=QuestionHistoryResponse)
async def get_question_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_client_admin_or_user)
):
    """Get user's question history."""
    if not current_user.client_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Client users only"
        )
    
    # Get questions for current user
    query = select(Question).where(
        Question.user_id == current_user.id
    ).order_by(desc(Question.created_at))
    
    # Get total count
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    # Apply pagination
    query = query.offset((page - 1) * page_size).limit(page_size)
    
    # Load sources
    query = query.options(selectinload(Question.sources))
    
    result = await db.execute(query)
    questions = result.scalars().all()
    
    # Format response
    history_items = []
    for question in questions:
        # Get document titles for sources
        sources_info = []
        for source in question.sources:
            doc_result = await db.execute(
                select(Document).where(Document.id == source.document_id)
            )
            doc = doc_result.scalar_one_or_none()
            sources_info.append({
                "document_id": str(source.document_id),
                "document_title": doc.title if doc else None,
                "snippet": source.snippet[:200] + "..." if len(source.snippet) > 200 else source.snippet
            })
        
        history_items.append(QuestionHistoryItem(
            id=str(question.id),
            question_text=question.question_text,
            answer_text=question.answer_text[:500] + "..." if question.answer_text and len(question.answer_text) > 500 else (question.answer_text or ""),
            sources_count=len(question.sources),
            created_at=question.created_at
        ))
    
    return QuestionHistoryResponse(
        items=history_items,
        total=total,
        page=page,
        page_size=page_size
    )

