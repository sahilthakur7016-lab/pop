"""
Script to delete a user from database by email.
Useful for cleaning up invalid users.

Usage:
    python scripts/delete_user.py --db-url "postgresql+asyncpg://user:pass@host:port/dbname" --email "user@example.com"
"""
import asyncio
import sys
import argparse
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select
from app.models.user import User


async def delete_user(database_url: str, email: str):
    """Delete a user by email from the specified database."""
    print(f"\n🔗 Connecting to database...")
    
    try:
        engine = create_async_engine(database_url, echo=False)
        SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
        
        async with SessionLocal() as db:
            # Find user
            print(f"\n🔍 Looking for user with email: {email}")
            result = await db.execute(
                select(User).where(User.email == email)
            )
            user = result.scalar_one_or_none()
            
            if not user:
                print(f"\n❌ User with email '{email}' not found!")
                await engine.dispose()
                return False
            
            print(f"\n📋 Found user:")
            print(f"   ID: {user.id}")
            print(f"   Email: {user.email}")
            print(f"   Role: {user.role.value}")
            print(f"   Is Active: {user.is_active}")
            
            # Confirm deletion
            print(f"\n⚠️  About to DELETE this user permanently!")
            
            # Delete the user
            await db.delete(user)
            await db.commit()
            
            print(f"\n✅ User deleted successfully!")
            
            await engine.dispose()
            return True
            
    except Exception as e:
        print(f"\n❌ Error deleting user:")
        print(f"   {str(e)}")
        return False


def main():
    parser = argparse.ArgumentParser(
        description="Delete a user from database by email"
    )
    
    parser.add_argument(
        "--db-url",
        type=str,
        required=True,
        help="Database URL (e.g., postgresql+asyncpg://user:pass@host:port/dbname)"
    )
    
    parser.add_argument(
        "--email",
        type=str,
        required=True,
        help="Email of the user to delete"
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
    
    # Delete user
    success = asyncio.run(delete_user(database_url, args.email))
    
    if success:
        print("\n🎉 Done!")
        sys.exit(0)
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()
