"""
Script to retry processing for documents in ERROR or stuck in PROCESSING status.
This will trigger Celery task again for the document.

Usage:
    python scripts/retry_document_processing.py --db-url "postgresql+asyncpg://user:pass@host:port/dbname" --document-id "uuid-here"
    OR
    python scripts/retry_document_processing.py --db-url "postgresql+asyncpg://user:pass@host:port/dbname" --title "Employee"
"""
import asyncio
import sys
import argparse
import uuid
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select
from app.models.document import Document, DocumentStatus
from app.workers.document_processor import process_document_task


async def retry_document_processing(database_url: str, document_id_str: str = None, title: str = None):
    """Retry processing for a document."""
    print(f"\n🔗 Connecting to database...")
    
    try:
        engine = create_async_engine(database_url, echo=False)
        SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
        
        async with SessionLocal() as db:
            # Find document
            if document_id_str:
                try:
                    document_id = uuid.UUID(document_id_str)
                    print(f"\n🔍 Looking for document with ID: {document_id}")
                    result = await db.execute(
                        select(Document).where(Document.id == document_id)
                    )
                    document = result.scalar_one_or_none()
                    
                    if not document:
                        print(f"\n❌ Document not found with ID: {document_id}")
                        await engine.dispose()
                        return False
                except ValueError:
                    print(f"\n❌ Invalid document_id format: {document_id_str}")
                    await engine.dispose()
                    return False
            elif title:
                print(f"\n🔍 Looking for document with title: {title}")
                result = await db.execute(
                    select(Document).where(Document.title == title).order_by(Document.created_at.desc())
                )
                documents = result.scalars().all()
                
                if not documents:
                    print(f"\n❌ No documents found with title: {title}")
                    await engine.dispose()
                    return False
                
                if len(documents) > 1:
                    print(f"\n⚠️  Found {len(documents)} documents with title '{title}':")
                    print(f"\n📋 All Documents:")
                    for idx, doc in enumerate(documents, 1):
                        status_icon = "❌" if doc.status == DocumentStatus.ERROR else "⏳" if doc.status == DocumentStatus.PROCESSING else "✅"
                        print(f"   {idx}. {status_icon} ID: {doc.id}")
                        print(f"      Status: {doc.status.value}")
                        print(f"      Created: {doc.created_at}")
                    
                    # Retry the most recent ERROR document, or most recent if no ERROR
                    error_docs = [d for d in documents if d.status == DocumentStatus.ERROR]
                    if error_docs:
                        document = error_docs[0]  # Most recent ERROR (already sorted by created_at desc)
                        print(f"\n📌 Retrying most recent ERROR document (ID: {document.id})")
                    else:
                        processing_docs = [d for d in documents if d.status == DocumentStatus.PROCESSING]
                        if processing_docs:
                            document = processing_docs[0]
                            print(f"\n📌 Retrying most recent PROCESSING document (ID: {document.id})")
                        else:
                            document = documents[0]  # Most recent document
                            print(f"\n📌 Retrying most recent document (ID: {document.id})")
                    
                    print(f"\n💡 Tip: Use --document-id to retry a specific document")
                else:
                    document = documents[0]
            else:
                print(f"\n❌ Either --document-id or --title is required!")
                await engine.dispose()
                return False
            
            print(f"\n📋 Document Details:")
            print(f"   ID: {document.id}")
            print(f"   Title: {document.title}")
            print(f"   Current Status: {document.status.value}")
            
            if document.status == DocumentStatus.READY:
                print(f"\n✅ Document is already READY!")
                print(f"   No need to retry processing.")
                await engine.dispose()
                return True
            
            # Reset status to PROCESSING
            print(f"\n🔄 Resetting document status to PROCESSING...")
            document.status = DocumentStatus.PROCESSING
            document.error_message = None
            await db.commit()
            await db.refresh(document)
            
            print(f"✅ Document status reset to PROCESSING")
            
            # Trigger Celery task
            print(f"\n🚀 Triggering Celery task for document processing...")
            try:
                task = process_document_task.delay(str(document.id))
                print(f"✅ Celery task triggered!")
                print(f"   Task ID: {task.id}")
                print(f"\n💡 Task is now queued. Check Celery worker logs to see progress:")
                print(f"   docker-compose logs celery --tail 50 -f")
            except Exception as celery_error:
                print(f"\n❌ Failed to trigger Celery task:")
                print(f"   {str(celery_error)}")
                print(f"\n💡 Make sure:")
                print(f"   1. Celery worker is running")
                print(f"   2. Redis is accessible")
                print(f"   3. REDIS_URL is correct in .env file")
                await engine.dispose()
                return False
            
            await engine.dispose()
            return True
            
    except Exception as e:
        print(f"\n❌ Error:")
        print(f"   {str(e)}")
        import traceback
        traceback.print_exc()
        return False


def main():
    parser = argparse.ArgumentParser(
        description="Retry document processing"
    )
    
    parser.add_argument(
        "--db-url",
        type=str,
        required=True,
        help="Database URL"
    )
    
    parser.add_argument(
        "--document-id",
        type=str,
        help="Document ID (UUID)"
    )
    
    parser.add_argument(
        "--title",
        type=str,
        help="Document title"
    )
    
    args = parser.parse_args()
    
    # Validate database URL format
    database_url = args.db_url
    if not database_url.startswith(("postgresql://", "postgresql+asyncpg://")):
        print("❌ Error: Database URL must be a PostgreSQL URL")
        sys.exit(1)
    
    # Ensure asyncpg driver
    if database_url.startswith("postgresql://") and "+asyncpg" not in database_url:
        database_url = database_url.replace("postgresql://", "postgresql+asyncpg://", 1)
    
    # Retry processing
    success = asyncio.run(retry_document_processing(
        database_url,
        args.document_id,
        args.title
    ))
    
    if success:
        print("\n🎉 Done!")
        sys.exit(0)
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()
