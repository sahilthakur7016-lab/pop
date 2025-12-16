"""Script to add missing columns to documents table"""
import asyncio
from sqlalchemy import text
from app.database import engine
from app.utils.logging import logger

async def fix_documents_table():
    """Add is_deleted and deleted_at columns if they don't exist"""
    try:
        async with engine.begin() as conn:
            # Check if columns exist
            result = await conn.execute(text("""
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_name='documents' 
                AND column_name IN ('is_deleted', 'deleted_at')
            """))
            existing_columns = [row[0] for row in result]
            
            # Add is_deleted if missing
            if 'is_deleted' not in existing_columns:
                logger.info("Adding is_deleted column to documents table")
                await conn.execute(text("""
                    ALTER TABLE documents 
                    ADD COLUMN is_deleted BOOLEAN NOT NULL DEFAULT false
                """))
                await conn.execute(text("""
                    CREATE INDEX IF NOT EXISTS ix_documents_is_deleted 
                    ON documents(is_deleted)
                """))
                logger.info("Added is_deleted column")
            else:
                logger.info("is_deleted column already exists")
            
            # Add deleted_at if missing
            if 'deleted_at' not in existing_columns:
                logger.info("Adding deleted_at column to documents table")
                await conn.execute(text("""
                    ALTER TABLE documents 
                    ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE
                """))
                logger.info("Added deleted_at column")
            else:
                logger.info("deleted_at column already exists")
            
            logger.info("Documents table fix completed successfully")
    except Exception as e:
        logger.error(f"Error fixing documents table: {str(e)}")
        raise

if __name__ == "__main__":
    asyncio.run(fix_documents_table())

