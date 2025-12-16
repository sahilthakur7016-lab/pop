"""
Test script to verify password hashing and verification.
Useful for debugging login issues.

Usage:
    python scripts/test_password.py --db-url "postgresql+asyncpg://user:pass@host:port/dbname" --email "user@example.com" --password "testpass"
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
from app.core.security import verify_password, get_password_hash


async def test_password(database_url: str, email: str, password: str):
    """Test password verification for a user."""
    print(f"\n🔗 Connecting to database...")
    
    try:
        engine = create_async_engine(database_url, echo=False)
        SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
        
        async with SessionLocal() as db:
            # Find user
            print(f"\n🔍 Looking for user: {email}")
            result = await db.execute(
                select(User).where(User.email == email)
            )
            user = result.scalar_one_or_none()
            
            if not user:
                print(f"\n❌ User not found!")
                await engine.dispose()
                return False
            
            print(f"\n📋 User Details:")
            print(f"   ID: {user.id}")
            print(f"   Email: {user.email}")
            print(f"   Role: {user.role.value}")
            print(f"   Is Active: {user.is_active}")
            print(f"   Password Hash (first 50 chars): {user.password_hash[:50]}...")
            print(f"   Password Hash Length: {len(user.password_hash)}")
            
            # Check hash type
            is_bcrypt = user.password_hash.startswith(('$2a$', '$2b$', '$2y$'))
            print(f"   Hash Type: {'bcrypt' if is_bcrypt else 'SHA256 (fallback)'}")
            
            # Test password verification
            print(f"\n🔐 Testing password verification...")
            print(f"   Input Password: {password}")
            
            try:
                is_valid = verify_password(password, user.password_hash)
                print(f"\n{'✅' if is_valid else '❌'} Password Verification: {is_valid}")
                
                if not is_valid:
                    print(f"\n💡 Password doesn't match!")
                    print(f"   Trying to create new hash for comparison...")
                    new_hash = get_password_hash(password)
                    print(f"   New Hash: {new_hash[:50]}...")
                    print(f"   Hash Match: {new_hash == user.password_hash}")
                
            except Exception as e:
                print(f"\n❌ Error during password verification:")
                print(f"   {str(e)}")
                import traceback
                traceback.print_exc()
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
        description="Test password verification for a user"
    )
    
    parser.add_argument(
        "--db-url",
        type=str,
        required=True,
        help="Database URL"
    )
    
    parser.add_argument(
        "--email",
        type=str,
        required=True,
        help="User email"
    )
    
    parser.add_argument(
        "--password",
        type=str,
        required=True,
        help="Password to test"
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
    
    # Test password
    success = asyncio.run(test_password(database_url, args.email, args.password))
    
    if success:
        print("\n🎉 Done!")
        sys.exit(0)
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()
