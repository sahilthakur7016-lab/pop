"""
Quick script to delete user using raw SQL (if delete_user.py is not available).
This is a fallback option.

Usage:
    python scripts/delete_user_sql.py --db-url "postgresql+asyncpg://user:pass@host:port/dbname" --email "user@example.com"
"""
import asyncio
import sys
import argparse
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import text


async def delete_user_sql(database_url: str, email: str):
    """Delete a user by email using raw SQL."""
    print(f"\n🔗 Connecting to database...")
    
    try:
        engine = create_async_engine(database_url, echo=False)
        SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
        
        async with SessionLocal() as db:
            # Check if user exists
            print(f"\n🔍 Checking if user exists: {email}")
            result = await db.execute(
                text("SELECT id, email, role FROM users WHERE email = :email"),
                {"email": email}
            )
            user = result.fetchone()
            
            if not user:
                print(f"\n❌ User with email '{email}' not found!")
                await engine.dispose()
                return False
            
            print(f"\n📋 Found user:")
            print(f"   ID: {user[0]}")
            print(f"   Email: {user[1]}")
            print(f"   Role: {user[2]}")
            
            # Delete related data first (if needed)
            user_id = user[0]
            
            # Delete password reset tokens
            await db.execute(
                text("DELETE FROM password_reset_tokens WHERE user_id = :user_id"),
                {"user_id": user_id}
            )
            
            # Delete questions and their sources
            await db.execute(
                text("""
                    DELETE FROM question_sources 
                    WHERE question_id IN (SELECT id FROM questions WHERE user_id = :user_id)
                """),
                {"user_id": user_id}
            )
            await db.execute(
                text("DELETE FROM questions WHERE user_id = :user_id"),
                {"user_id": user_id}
            )
            
            # Delete audit logs
            await db.execute(
                text("DELETE FROM audit_logs WHERE user_id = :user_id"),
                {"user_id": user_id}
            )
            
            # Finally delete the user
            print(f"\n⚠️  Deleting user...")
            await db.execute(
                text("DELETE FROM users WHERE id = :user_id"),
                {"user_id": user_id}
            )
            
            await db.commit()
            
            print(f"\n✅ User deleted successfully!")
            
            await engine.dispose()
            return True
            
    except Exception as e:
        print(f"\n❌ Error deleting user:")
        print(f"   {str(e)}")
        import traceback
        traceback.print_exc()
        return False


def main():
    parser = argparse.ArgumentParser(
        description="Delete a user from database by email (SQL version)"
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
    success = asyncio.run(delete_user_sql(database_url, args.email))
    
    if success:
        print("\n🎉 Done!")
        sys.exit(0)
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()
