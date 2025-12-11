#!/usr/bin/env python
"""
Script to fix stuck documents (PROCESSING status).
This script will:
1. Find all documents stuck in PROCESSING status
2. Check if they can be processed
3. Retry processing for them
"""
import sys
import os
import asyncio
from datetime import datetime, timedelta
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import AsyncSessionLocal
from app.models.document import Document, DocumentStatus
from app.workers.document_processor import process_document_task
from sqlalchemy import select
from app.utils.logging import logger

async def fix_stuck_documents():
    """Find and retry stuck documents."""
    async with AsyncSessionLocal() as db:
        # Get all PROCESSING documents older than 5 minutes
        # (if processing takes longer, it might be stuck)
        cutoff_time = datetime.utcnow() - timedelta(minutes=5)
        
        result = await db.execute(
            select(Document).where(
                Document.status == DocumentStatus.PROCESSING
            ).order_by(Document.created_at)
        )
        documents = result.scalars().all()
        
        if not documents:
            print("✅ No documents stuck in PROCESSING status.")
            return
        
        print(f"🔍 Found {len(documents)} document(s) in PROCESSING status:\n")
        
        retried_count = 0
        error_count = 0
        
        for doc in documents:
            print(f"📄 Document: {doc.title}")
            print(f"   ID: {doc.id}")
            print(f"   Status: {doc.status.value}")
            print(f"   Created: {doc.created_at}")
            
            # Check if document is old enough to be considered stuck
            age_minutes = (datetime.utcnow() - doc.created_at.replace(tzinfo=None)).total_seconds() / 60
            print(f"   Age: {age_minutes:.1f} minutes")
            
            if age_minutes < 5:
                print(f"   ⏳ Document is still new, might be processing...")
                print()
                continue
            
            # Retry processing
            print(f"   🔄 Retrying processing...")
            try:
                # Reset status and retry
                doc.status = DocumentStatus.PROCESSING
                doc.error_message = None
                await db.commit()
                await db.refresh(doc)
                
                # Queue task
                task_result = process_document_task.delay(str(doc.id))
                print(f"   ✅ Task queued with ID: {task_result.id}")
                retried_count += 1
            except Exception as e:
                print(f"   ❌ Error: {str(e)}")
                error_count += 1
                # Mark as error if retry fails
                try:
                    doc.status = DocumentStatus.ERROR
                    doc.error_message = f"Retry failed: {str(e)}"
                    await db.commit()
                except:
                    pass
            
            print()
        
        print("=" * 60)
        print(f"📊 Summary:")
        print(f"   Total stuck documents: {len(documents)}")
        print(f"   Retried: {retried_count}")
        print(f"   Errors: {error_count}")
        print()
        print("💡 Make sure Celery worker is running for processing to complete!")
        print("   Run: python run_celery_worker.py")

if __name__ == "__main__":
    print("🔧 Fixing stuck documents...\n")
    asyncio.run(fix_stuck_documents())

