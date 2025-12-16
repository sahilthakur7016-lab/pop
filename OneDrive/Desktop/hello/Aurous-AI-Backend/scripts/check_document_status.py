"""
Script to check document status and error messages.
Useful for debugging why documents are in ERROR status.

Usage:
    python scripts/check_document_status.py --db-url "postgresql+asyncpg://user:pass@host:port/dbname" --document-id "uuid-here"
    OR
    python scripts/check_document_status.py --db-url "postgresql+asyncpg://user:pass@host:port/dbname" --title "Employee"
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


async def check_document_status(database_url: str, document_id_str: str = None, title: str = None):
    """Check document status and error message."""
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
                        if doc.status == DocumentStatus.ERROR and doc.error_message:
                            error_preview = doc.error_message[:100] + "..." if len(doc.error_message) > 100 else doc.error_message
                            print(f"      Error: {error_preview}")
                    
                    # Show details for the most recent ERROR document, or most recent if no ERROR
                    error_docs = [d for d in documents if d.status == DocumentStatus.ERROR]
                    if error_docs:
                        document = error_docs[0]  # Most recent ERROR (already sorted by created_at desc)
                        print(f"\n📌 Showing details for most recent ERROR document (ID: {document.id})")
                    else:
                        document = documents[0]  # Most recent document
                        print(f"\n📌 Showing details for most recent document (ID: {document.id})")
                    
                    print(f"\n💡 Tip: Use --document-id to check a specific document")
                else:
                    document = documents[0]
            else:
                print(f"\n❌ Either --document-id or --title is required!")
                await engine.dispose()
                return False
            
            print(f"\n📋 Document Details:")
            print(f"   ID: {document.id}")
            print(f"   Title: {document.title}")
            print(f"   Status: {document.status.value}")
            print(f"   Client ID: {document.client_id}")
            print(f"   Uploader ID: {document.uploader_id}")
            print(f"   File Path: {document.file_path}")
            print(f"   Department: {document.department or 'Not set'}")
            print(f"   Tags: {document.tags or 'Not set'}")
            print(f"   Created At: {document.created_at}")
            
            if document.status == DocumentStatus.ERROR:
                print(f"\n❌ Document is in ERROR status!")
                if document.error_message:
                    print(f"\n📝 Error Message:")
                    print(f"   {document.error_message}")
                else:
                    print(f"\n⚠️  No error message stored in database")
                
                print(f"\n💡 Possible causes:")
                print(f"   1. Celery worker not running")
                print(f"   2. S3 file not accessible")
                print(f"   3. Text extraction failed")
                print(f"   4. Qdrant connection issue")
                print(f"   5. OpenAI API issue")
                
                print(f"\n🔧 To fix:")
                print(f"   1. Check Celery worker logs: docker-compose logs celery")
                print(f"   2. Check if file exists in S3")
                print(f"   3. Retry processing (if needed)")
                
            elif document.status == DocumentStatus.PROCESSING:
                print(f"\n⏳ Document is still PROCESSING...")
                print(f"\n💡 This means:")
                print(f"   - Document upload was successful")
                print(f"   - Celery task was triggered")
                print(f"   - Processing is in progress or stuck")
                
                print(f"\n🔧 To check:")
                print(f"   1. Check Celery worker is running: docker-compose ps celery")
                print(f"   2. Check Celery logs: docker-compose logs celery --tail 50")
                print(f"   3. Check if task is queued in Redis")
                
            elif document.status == DocumentStatus.READY:
                print(f"\n✅ Document is READY!")
                print(f"   Document has been successfully processed and is ready for Q&A")
            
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
        description="Check document status and error messages"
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
    
    # Check document
    success = asyncio.run(check_document_status(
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
