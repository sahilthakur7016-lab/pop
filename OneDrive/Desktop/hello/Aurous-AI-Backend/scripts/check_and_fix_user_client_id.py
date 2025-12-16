"""
Script to check and fix user's client_id.
Useful if user was created without proper client_id.

Usage:
    python scripts/check_and_fix_user_client_id.py --db-url "postgresql+asyncpg://user:pass@host:port/dbname" --email "user@example.com" --client-id "uuid-here"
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
from app.models.user import User
from app.models.client import Client


async def check_and_fix_user_client_id(database_url: str, email: str, client_id_str: str = None):
    """Check and fix user's client_id."""
    print(f"\n🔗 Connecting to database...")
    
    try:
        # Validate client_id if provided
        client_id = None
        if client_id_str:
            try:
                client_id = uuid.UUID(client_id_str)
            except ValueError:
                print(f"\n❌ Invalid client_id format: {client_id_str}")
                print("   Please provide a valid UUID")
                return False
        
        engine = create_async_engine(database_url, echo=False)
        SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
        
        async with SessionLocal() as db:
            # Find user
            print(f"\n🔍 Looking for user: {email}")
            result = await db.execute(select(User).where(User.email == email))
            user = result.scalar_one_or_none()
            
            if not user:
                print(f"\n❌ User not found!")
                await engine.dispose()
                return False
            
            print(f"\n📋 Current User Details:")
            print(f"   ID: {user.id}")
            print(f"   Email: {user.email}")
            print(f"   Role: {user.role.value}")
            print(f"   Client ID: {user.client_id or '❌ None (This is the problem!)'}")
            print(f"   Is Active: {user.is_active}")
            
            # If client_id is already set
            if user.client_id:
                print(f"\n✅ User already has client_id: {user.client_id}")
                
                # Verify client exists
                result = await db.execute(select(Client).where(Client.id == user.client_id))
                client = result.scalar_one_or_none()
                
                if client:
                    print(f"✅ Client exists: {client.name}")
                    await engine.dispose()
                    return True
                else:
                    print(f"⚠️  Client with ID {user.client_id} not found!")
                    if not client_id_str:
                        print(f"\n💡 Provide --client-id to update it")
                        await engine.dispose()
                        return False
            
            # If client_id is None and we need to set it
            if not user.client_id:
                if not client_id_str:
                    print(f"\n❌ User has no client_id and no --client-id provided!")
                    print(f"\n💡 To fix, provide a valid client_id:")
                    print(f"   python scripts/check_and_fix_user_client_id.py \\")
                    print(f"     --db-url \"{database_url}\" \\")
                    print(f"     --email \"{email}\" \\")
                    print(f"     --client-id \"<valid-client-id>\"")
                    await engine.dispose()
                    return False
                
                # Verify client exists
                print(f"\n🔍 Verifying client exists...")
                result = await db.execute(select(Client).where(Client.id == client_id))
                client = result.scalar_one_or_none()
                
                if not client:
                    print(f"\n❌ Client not found with ID: {client_id}")
                    await engine.dispose()
                    return False
                
                print(f"✅ Client found: {client.name}")
                
                # Update user's client_id
                print(f"\n➕ Updating user's client_id...")
                user.client_id = client_id
                await db.commit()
                await db.refresh(user)
                
                print(f"\n✅ User updated successfully!")
                print(f"\n📋 Updated User Details:")
                print(f"   ID: {user.id}")
                print(f"   Email: {user.email}")
                print(f"   Role: {user.role.value}")
                print(f"   Client ID: {user.client_id}")
                print(f"   Client Name: {client.name}")
                print(f"\n🎉 User can now upload documents!")
            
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
        description="Check and fix user's client_id"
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
        "--client-id",
        type=str,
        help="Client ID to set (if user doesn't have one)"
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
    
    # Check and fix
    success = asyncio.run(check_and_fix_user_client_id(database_url, args.email, args.client_id))
    
    if success:
        print("\n🎉 Done!")
        sys.exit(0)
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()
