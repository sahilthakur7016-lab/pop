#!/usr/bin/env python
"""
Script to run Celery worker for document processing.
Run this in a separate terminal while the main server is running.

IMPORTANT: This worker MUST be running for documents to process!
Without this worker, documents will stay in PROCESSING status forever.
"""
import sys
import os

# Add project root to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.workers.celery_app import celery_app

if __name__ == "__main__":
    print("=" * 60)
    print("🚀 Starting Celery Worker for Document Processing")
    print("=" * 60)
    print()
    print("⚠️  IMPORTANT: Keep this terminal open!")
    print("   Documents will NOT process if this worker is not running.")
    print()
    print("📋 This worker will:")
    print("   - Process uploaded documents")
    print("   - Extract text from PDFs/DOCX files")
    print("   - Generate embeddings")
    print("   - Store in Qdrant vector database")
    print("   - Update document status to READY")
    print()
    print("Press Ctrl+C to stop the worker")
    print("-" * 60)
    print()
    
    try:
        celery_app.worker_main([
            'worker',
            '--loglevel=info',
            '--concurrency=2',  # Number of worker processes
            '--pool=solo',  # Use solo pool for Windows compatibility
        ])
    except KeyboardInterrupt:
        print()
        print("🛑 Worker stopped by user")
    except Exception as e:
        print()
        print(f"❌ Error starting worker: {str(e)}")
        print()
        print("📋 Full error traceback:")
        import traceback
        traceback.print_exc()
        print()
        print("💡 Troubleshooting:")
        print("   1. Check if Redis is running: redis-cli ping")
        print("   2. Check .env file for REDIS_URL")
        print("   3. Make sure all dependencies are installed")
        sys.exit(1)

