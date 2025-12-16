from celery import Task
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select
from app.workers.celery_app import celery_app
from app.config import settings
from app.models.document import Document, DocumentStatus
from app.core.s3 import S3Manager, get_s3_manager
from app.core.qdrant import QdrantManager
from app.core.rag import RAGEngine
from app.utils.document_parser import extract_text
from app.utils.chunking import chunk_text
from app.utils.logging import logger
import io
import uuid

# Initialize managers in worker context (lazy)
def get_managers():
    return {
        's3': get_s3_manager(),
        'qdrant': QdrantManager(),
        'rag': RAGEngine()
    }


# Create async engine for worker
worker_engine = create_async_engine(settings.DATABASE_URL, echo=False)
WorkerSessionLocal = async_sessionmaker(
    worker_engine,
    class_=AsyncSession,
    expire_on_commit=False
)


@celery_app.task(bind=True, name="process_document")
def process_document_task(self: Task, document_id: str):
    """Process a document: extract text, chunk, generate embeddings, store in Qdrant."""
    import asyncio
    import sys
    
    async def process():
        async with WorkerSessionLocal() as db:
            try:
                # Get document
                result = await db.execute(
                    select(Document).where(Document.id == uuid.UUID(document_id))
                )
                document = result.scalar_one_or_none()
                
                if not document:
                    logger.error(f"Document not found: {document_id}")
                    return
                
                if document.status == DocumentStatus.READY:
                    logger.info(f"Document already processed: {document_id}")
                    return
                
                logger.info(f"Processing document: {document_id}")
                
                # Get managers (lazy initialization)
                try:
                    managers = get_managers()
                    s3_mgr = managers['s3']
                    qdrant_mgr = managers['qdrant']
                    rag_mgr = managers['rag']
                    logger.info(f"Managers initialized successfully for document {document_id}")
                except Exception as mgr_error:
                    logger.error(f"Failed to initialize managers: {str(mgr_error)}")
                    raise Exception(f"Manager initialization failed: {str(mgr_error)}")
                
                # Download file from S3
                logger.info(f"Downloading file from S3: {document.file_path}")
                file_content = s3_mgr.download_file(document.file_path)
                logger.info(f"Downloaded {len(file_content)} bytes from S3")
                
                if not file_content or len(file_content) == 0:
                    raise Exception("Downloaded file is empty")
                
                file_obj = io.BytesIO(file_content)
                
                # Extract file extension from S3 path (format: client_id/document_id/uuid.extension)
                # Get the last part of the path and extract extension
                s3_path_parts = document.file_path.split('/')
                s3_filename = s3_path_parts[-1] if s3_path_parts else "document"
                logger.info(f"Processing file: {s3_filename}")
                
                # Extract text using S3 filename (which has extension)
                try:
                    text, page_count = extract_text(file_obj, s3_filename)
                    logger.info(f"Extracted text: {len(text)} characters, {page_count} pages")
                except Exception as extract_error:
                    logger.error(f"Text extraction failed: {str(extract_error)}")
                    raise Exception(f"Failed to extract text from document: {str(extract_error)}")
                
                if not text or len(text.strip()) == 0:
                    raise Exception("No text extracted from document. The document might be scanned (image-based) or empty.")
                
                logger.info(f"Extracted {len(text)} characters from document {document_id}")
                
                # Chunk text
                chunks = chunk_text(text, chunk_size=1000, chunk_overlap=200)
                logger.info(f"Created {len(chunks)} chunks for document {document_id}")
                
                # Generate embeddings for chunks
                embeddings = []
                for chunk in chunks:
                    embedding = rag_mgr.get_embedding(chunk["text"])
                    embeddings.append(embedding)
                
                logger.info(f"Generated {len(embeddings)} embeddings for document {document_id}")
                
                # Store chunks in Qdrant
                try:
                    logger.info(f"Storing {len(chunks)} chunks in Qdrant for document {document_id}, client_id={document.client_id}")
                    qdrant_mgr.add_chunks(
                        chunks=chunks,
                        embeddings=embeddings,
                        client_id=str(document.client_id),
                        document_id=str(document.id)
                    )
                    logger.info(f"Successfully stored chunks in Qdrant for document {document_id}")
                except Exception as qdrant_error:
                    logger.error(f"Qdrant storage failed for document {document_id}: {str(qdrant_error)}")
                    raise Exception(f"Failed to store chunks in Qdrant: {str(qdrant_error)}")
                
                # Update document status
                document.status = DocumentStatus.READY
                document.error_message = None
                await db.commit()
                
                logger.info(f"Document processing completed: {document_id}")
                
            except Exception as e:
                import traceback
                error_trace = traceback.format_exc()
                logger.error(f"Error processing document {document_id}: {str(e)}")
                logger.error(f"Full traceback:\n{error_trace}")
                
                # Update document status to ERROR with detailed error message
                try:
                    result = await db.execute(
                        select(Document).where(Document.id == uuid.UUID(document_id))
                    )
                    document = result.scalar_one_or_none()
                    if document:
                        document.status = DocumentStatus.ERROR
                        # Store full error message including traceback for debugging
                        error_msg = f"{str(e)}\n\nTraceback:\n{error_trace}"
                        # Truncate if too long (database column limit)
                        if len(error_msg) > 2000:
                            error_msg = error_msg[:2000] + "... (truncated)"
                        document.error_message = error_msg
                        await db.commit()
                        logger.info(f"Document {document_id} marked as ERROR with message: {str(e)}")
                except Exception as db_error:
                    logger.error(f"Failed to update document status: {str(db_error)}")
                    logger.error(f"DB error traceback:\n{traceback.format_exc()}")
                
                raise
    
    # Run async function with proper event loop handling for Windows/Celery
    # Celery runs in threads, so we need to create a new event loop
    try:
        # Try to get existing event loop (might not exist in thread)
        loop = asyncio.get_event_loop()
        if loop.is_closed():
            raise RuntimeError("Loop is closed")
    except RuntimeError:
        # No event loop exists, create a new one
        if sys.platform == 'win32':
            # Windows: Set event loop policy to ProactorEventLoop
            asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())
            loop = asyncio.new_event_loop()
        else:
            loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
    
    try:
        # Run the async function
        loop.run_until_complete(process())
    finally:
        # Clean up - don't close the loop, let it be reused
        try:
            # Cancel any remaining tasks
            pending = [t for t in asyncio.all_tasks(loop) if not t.done()]
            if pending:
                for task in pending:
                    task.cancel()
                loop.run_until_complete(asyncio.gather(*pending, return_exceptions=True))
        except Exception:
            pass

