#!/usr/bin/env python
"""
Cleanup script to remove chunks from Qdrant for deleted documents.

This script will:
1. Find all soft-deleted documents from database
2. Remove their chunks from Qdrant
3. Optionally find and remove orphaned chunks (chunks whose document_ids don't exist in database)

Usage:
    python cleanup_qdrant_chunks.py
    python cleanup_qdrant_chunks.py --orphaned-only  # Only clean orphaned chunks
    python cleanup_qdrant_chunks.py --all-clients    # Clean for all clients
"""

import sys
import os
import asyncio
import argparse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker

# Add project root to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.config import settings
from app.models.document import Document
from app.core.qdrant import QdrantManager
from app.utils.logging import logger


# Create async engine for script
script_engine = create_async_engine(settings.DATABASE_URL, echo=False)
ScriptSessionLocal = async_sessionmaker(
    script_engine,
    class_=AsyncSession,
    expire_on_commit=False
)


async def cleanup_deleted_documents(client_id: str = None):
    """Clean up chunks for soft-deleted documents."""
    async with ScriptSessionLocal() as db:
        # Find all soft-deleted documents
        query = select(Document).where(Document.is_deleted == True)
        if client_id:
            query = query.where(Document.client_id == client_id)
        
        result = await db.execute(query)
        deleted_docs = result.scalars().all()
        
        if not deleted_docs:
            print(f"✅ No deleted documents found{'(for this client)' if client_id else ''}")
            return 0
        
        print(f"\n📋 Found {len(deleted_docs)} deleted document(s)")
        print("-" * 60)
        
        qdrant_mgr = QdrantManager()
        cleaned_count = 0
        failed_count = 0
        
        for doc in deleted_docs:
            try:
                print(f"🗑️  Cleaning chunks for: {doc.title} (ID: {doc.id})")
                qdrant_mgr.delete_document_chunks(
                    client_id=str(doc.client_id),
                    document_id=str(doc.id)
                )
                cleaned_count += 1
                print(f"   ✅ Removed chunks for document: {doc.title}")
            except Exception as e:
                failed_count += 1
                print(f"   ❌ Failed to remove chunks: {str(e)}")
        
        print("-" * 60)
        print(f"✅ Successfully cleaned: {cleaned_count} document(s)")
        if failed_count > 0:
            print(f"❌ Failed to clean: {failed_count} document(s)")
        
        return cleaned_count


async def cleanup_orphaned_chunks(client_id: str = None):
    """Find and remove orphaned chunks (chunks whose document_ids don't exist in database)."""
    from qdrant_client.models import Filter, FieldCondition, MatchValue
    
    print("\n🔍 Scanning Qdrant for orphaned chunks...")
    
    qdrant_mgr = QdrantManager()
    
    # Get all unique document_ids from Qdrant
    try:
        # Scroll through all points to get unique document_ids
        results = qdrant_mgr.client.scroll(
            collection_name=qdrant_mgr.collection_name,
            limit=10000,
            with_payload=True,
            with_vectors=False
        )
        
        points = results[0] if results else []
        if not points:
            print("✅ No chunks found in Qdrant")
            return 0
        
        # Extract unique document_ids from Qdrant
        qdrant_doc_ids = set()
        client_ids = set()
        for point in points:
            if 'document_id' in point.payload:
                qdrant_doc_ids.add(point.payload['document_id'])
            if 'client_id' in point.payload:
                client_ids.add(point.payload['client_id'])
        
        print(f"📊 Found {len(qdrant_doc_ids)} unique document IDs in Qdrant")
        print(f"📊 Found {len(client_ids)} unique client IDs in Qdrant")
        
        # Get all existing document IDs from database
        async with ScriptSessionLocal() as db:
            query = select(Document.id, Document.client_id).where(Document.is_deleted == False)
            if client_id:
                query = query.where(Document.client_id == client_id)
            
            result = await db.execute(query)
            db_docs = result.all()
            
            # Create set of (client_id, document_id) tuples
            existing_docs = {(str(doc.client_id), str(doc.id)) for doc in db_docs}
            
            print(f"📊 Found {len(existing_docs)} active documents in database")
        
        # Find orphaned chunks
        orphaned_chunks = []
        for point in points:
            point_client_id = point.payload.get('client_id')
            point_doc_id = point.payload.get('document_id')
            
            # Skip if client_id filter is set and doesn't match
            if client_id and str(point_client_id) != str(client_id):
                continue
            
            if not point_client_id or not point_doc_id:
                # Chunk with missing metadata - consider orphaned
                orphaned_chunks.append(point)
                continue
            
            # Check if (client_id, document_id) exists in database
            doc_key = (str(point_client_id), str(point_doc_id))
            if doc_key not in existing_docs:
                orphaned_chunks.append(point)
        
        if not orphaned_chunks:
            print("✅ No orphaned chunks found!")
            return 0
        
        print(f"\n⚠️  Found {len(orphaned_chunks)} orphaned chunk(s)")
        print("-" * 60)
        
        # Group by document_id for better reporting
        orphaned_by_doc = {}
        for point in orphaned_chunks:
            doc_id = point.payload.get('document_id', 'unknown')
            client_id_key = point.payload.get('client_id', 'unknown')
            key = f"{client_id_key}:{doc_id}"
            if key not in orphaned_by_doc:
                orphaned_by_doc[key] = []
            orphaned_by_doc[key].append(point)
        
        print(f"📋 Found orphaned chunks for {len(orphaned_by_doc)} document(s):")
        for key, points in orphaned_by_doc.items():
            print(f"   - {key}: {len(points)} chunks")
        
        # Ask for confirmation (optional - can be automated)
        print("\n🗑️  Removing orphaned chunks...")
        removed_count = 0
        
        # Delete orphaned chunks
        for key, points in orphaned_by_doc.items():
            try:
                point_ids = [p.id for p in points]
                qdrant_mgr.client.delete(
                    collection_name=qdrant_mgr.collection_name,
                    points_selector=point_ids
                )
                removed_count += len(point_ids)
                print(f"   ✅ Removed {len(point_ids)} chunks for {key}")
            except Exception as e:
                print(f"   ❌ Failed to remove chunks for {key}: {str(e)}")
        
        print("-" * 60)
        print(f"✅ Successfully removed {removed_count} orphaned chunk(s)")
        
        return removed_count
        
    except Exception as e:
        print(f"❌ Error scanning Qdrant: {str(e)}")
        import traceback
        traceback.print_exc()
        return 0


async def main():
    parser = argparse.ArgumentParser(description='Cleanup Qdrant chunks for deleted documents')
    parser.add_argument('--orphaned-only', action='store_true', 
                        help='Only clean orphaned chunks (chunks whose documents don\'t exist)')
    parser.add_argument('--client-id', type=str, default=None,
                        help='Only clean chunks for specific client ID')
    parser.add_argument('--dry-run', action='store_true',
                        help='Show what would be cleaned without actually cleaning')
    
    args = parser.parse_args()
    
    print("=" * 60)
    print("🧹 Qdrant Chunks Cleanup Script")
    print("=" * 60)
    
    if args.dry_run:
        print("\n⚠️  DRY RUN MODE - No changes will be made")
    
    total_cleaned = 0
    
    if not args.orphaned_only:
        print("\n📋 Step 1: Cleaning chunks for deleted documents...")
        if args.dry_run:
            print("   (Dry run - skipping actual cleanup)")
        else:
            cleaned = await cleanup_deleted_documents(client_id=args.client_id)
            total_cleaned += cleaned
    
    if args.orphaned_only or not args.dry_run:
        print("\n📋 Step 2: Cleaning orphaned chunks...")
        if args.dry_run:
            print("   (Dry run - skipping actual cleanup)")
        else:
            orphaned = await cleanup_orphaned_chunks(client_id=args.client_id)
            total_cleaned += orphaned
    
    print("\n" + "=" * 60)
    print(f"✅ Cleanup completed! Total chunks cleaned: {total_cleaned if not args.dry_run else 0}")
    print("=" * 60)
    
    # Close engine
    await script_engine.dispose()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n\n⚠️  Cleanup interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

