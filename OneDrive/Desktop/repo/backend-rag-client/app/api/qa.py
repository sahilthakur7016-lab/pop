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
        # Use RAG engine to get answer
        rag_engine = get_rag_engine()
        result = rag_engine.ask_question(
            question=request.question,
            client_id=str(current_user.client_id),
            top_k=5
        )
        
        # Get document titles for sources
        source_responses = []
        for source in result["sources"]:
            doc_id = uuid.UUID(source["document_id"])
            doc_result = await db.execute(
                select(Document).where(
                    Document.id == doc_id,
                    Document.client_id == current_user.client_id
                )
            )
            doc = doc_result.scalar_one_or_none()
            
            source_responses.append(SourceResponse(
                document_id=doc_id,
                document_title=doc.title if doc else None,
                snippet=source["snippet"],
                score=source.get("score")
            ))
        
        # Store question and answer
        question = Question(
            client_id=current_user.client_id,
            user_id=current_user.id,
            question_text=request.question,
            answer_text=result["answer"]
        )
        db.add(question)
        await db.commit()
        await db.refresh(question)
        
        # Store sources
        for source_resp in source_responses:
            question_source = QuestionSource(
                question_id=question.id,
                document_id=source_resp.document_id,
                snippet=source_resp.snippet,
                score=source_resp.score
            )
            db.add(question_source)
        
        await db.commit()
        
        logger.info("Question answered", question_id=str(question.id), user_id=str(current_user.id))
        
        return QuestionResponse(
            answer=result["answer"],
            sources=source_responses
        )
    
    except Exception as e:
        logger.error("Q&A error", error=str(e), user_id=str(current_user.id))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process question: {str(e)}"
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

