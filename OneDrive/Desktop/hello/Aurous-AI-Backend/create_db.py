"""
Script to create database if it doesn't exist.
Run: python create_db.py
"""
import asyncio
import asyncpg
from app.config import settings

async def create_database():
    """Create database if it doesn't exist."""
    # Parse DATABASE_URL to get connection details
    db_url = settings.DATABASE_URL
    
    # Extract database name from URL
    # Format: postgresql+asyncpg://user:pass@host:port/dbname
    if "+asyncpg" in db_url:
        db_url = db_url.replace("+asyncpg", "")
    
    # Parse URL
    parts = db_url.replace("postgresql://", "").split("/")
    if len(parts) < 2:
        print("Invalid DATABASE_URL format")
        return
    
    db_name = parts[-1]
    conn_string = parts[0]  # user:pass@host:port
    
    # Connect to default 'postgres' database to create new database
    default_conn_string = f"postgresql://{conn_string}/postgres"
    
    try:
        # Connect to postgres database
        conn = await asyncpg.connect(default_conn_string.replace("postgresql://", ""))
        
        # Check if database exists
        exists = await conn.fetchval(
            "SELECT 1 FROM pg_database WHERE datname = $1", db_name
        )
        
        if exists:
            print(f"Database '{db_name}' already exists!")
        else:
            # Create database
            await conn.execute(f'CREATE DATABASE "{db_name}"')
            print(f"Database '{db_name}' created successfully!")
        
        await conn.close()
        
    except Exception as e:
        print(f"Error: {str(e)}")
        print("\nTrying alternative method...")
        print(f"Please create database manually in pgAdmin:")
        print(f"  Database name: {db_name}")
        print(f"  Or run SQL: CREATE DATABASE {db_name};")

if __name__ == "__main__":
    asyncio.run(create_database())

