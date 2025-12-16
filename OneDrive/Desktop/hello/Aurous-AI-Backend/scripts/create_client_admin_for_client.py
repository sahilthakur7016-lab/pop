"""
Script to create a CLIENT_ADMIN user for a client's database.
This script accepts a database URL as parameter, so you can create CLIENT_ADMIN for any client's database.

Usage:
    python scripts/create_client_admin_for_client.py --db-url "postgresql+asyncpg://user:pass@host:port/dbname" --email "admin@client.com" --password "securepass123" --client-id "uuid-here"
"""
import asyncio
import sys
import argparse
import getpass
import uuid
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select
from app.models.user import User, UserRole
from app.models.client import Client
from app.core.security import get_password_hash


async def create_client_admin(database_url: str, email: str, password: str, client_id_str: str):
    """Create a CLIENT_ADMIN user in the specified database."""
    print(f"\n🔗 Connecting to database...")
    print(f"   Database URL: {database_url.split('@')[1] if '@' in database_url else '***'}")
    
    try:
        # Validate client_id
        try:
            client_id = uuid.UUID(client_id_str)
        except ValueError:
            print(f"\n❌ Invalid client_id format: {client_id_str}")
            print("   Please provide a valid UUID")
            return False
        
        engine = create_async_engine(database_url, echo=False)
        SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
        
        async with SessionLocal() as db:
            # Check if client exists
            print(f"\n🔍 Checking if client exists...")
            result = await db.execute(select(Client).where(Client.id == client_id))
            client = result.scalar_one_or_none()
            
            if not client:
                print(f"\n❌ Client not found with ID: {client_id}")
                print("   Please create the client first or use a valid client_id")
                await engine.dispose()
                return False
            
            print(f"✅ Client found: {client.name}")
            
            # Check if user already exists
            print(f"\n🔍 Checking if user already exists...")
            result = await db.execute(select(User).where(User.email == email))
            existing_user = result.scalar_one_or_none()
            
            if existing_user:
                print(f"\n❌ User with email '{email}' already exists!")
                print(f"   User ID: {existing_user.id}")
                print(f"   Role: {existing_user.role.value}")
                print(f"   Client ID: {existing_user.client_id}")
                print(f"   Is Active: {existing_user.is_active}")
                await engine.dispose()
                return False
            
            # Create CLIENT_ADMIN user
            print(f"\n➕ Creating CLIENT_ADMIN user...")
            new_user = User(
                email=email,
                password_hash=get_password_hash(password),
                role=UserRole.CLIENT_ADMIN,
                client_id=client_id,
                is_active=True
            )
            
            db.add(new_user)
            await db.commit()
            await db.refresh(new_user)
            
            print(f"\n✅ CLIENT_ADMIN user created successfully!")
            print(f"\n📋 User Details:")
            print(f"   ID: {new_user.id}")
            print(f"   Email: {new_user.email}")
            print(f"   Role: {new_user.role.value}")
            print(f"   Client ID: {new_user.client_id}")
            print(f"   Client Name: {client.name}")
            print(f"   Is Active: {new_user.is_active}")
            print(f"   Created At: {new_user.created_at}")
            print(f"\n🔑 Login Credentials:")
            print(f"   Email: {email}")
            print(f"   Password: {'*' * len(password)}")
            print(f"\n⚠️  Please save these credentials securely!")
            
            await engine.dispose()
            return True
            
    except Exception as e:
        print(f"\n❌ Error creating CLIENT_ADMIN user:")
        print(f"   {str(e)}")
        import traceback
        traceback.print_exc()
        print(f"\n💡 Make sure:")
        print(f"   - Database URL is correct")
        print(f"   - Database is accessible")
        print(f"   - Client ID exists in the database")
        print(f"   - Database schema is initialized (migrations run)")
        return False


def main():
    parser = argparse.ArgumentParser(
        description="Create a CLIENT_ADMIN user for a client's database",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # With all parameters
  python scripts/create_client_admin_for_client.py --db-url "postgresql+asyncpg://postgres:123456789@localhost:5432/eng_client_db" --email "admin@client.com" --password "securepass123" --client-id "3fa85f64-5717-4562-b3fc-2c963f66afa6"
  
  # Using environment variable for DATABASE_URL
  export DATABASE_URL="postgresql+asyncpg://postgres:123456789@localhost:5432/eng_client_db"
  python scripts/create_client_admin_for_client.py --email "admin@client.com" --password "securepass123" --client-id "3fa85f64-5717-4562-b3fc-2c963f66afa6"
        """
    )
    
    parser.add_argument(
        "--db-url",
        type=str,
        help="Database URL (e.g., postgresql+asyncpg://user:pass@host:port/dbname)"
    )
    
    parser.add_argument(
        "--email",
        type=str,
        required=True,
        help="Email for the CLIENT_ADMIN user"
    )
    
    parser.add_argument(
        "--password",
        type=str,
        help="Password for the CLIENT_ADMIN user (not recommended, use prompt instead)"
    )
    
    parser.add_argument(
        "--client-id",
        type=str,
        required=True,
        help="Client ID (UUID) for the CLIENT_ADMIN user"
    )
    
    args = parser.parse_args()
    
    # Get database URL
    database_url = args.db_url
    if not database_url:
        import os
        database_url = os.getenv("DATABASE_URL")
    
    if not database_url:
        print("❌ Error: Database URL is required!")
        print("\n💡 Provide it using:")
        print("   --db-url argument, OR")
        print("   DATABASE_URL environment variable")
        sys.exit(1)
    
    # Validate database URL format
    if not database_url.startswith(("postgresql://", "postgresql+asyncpg://")):
        print("❌ Error: Database URL must be a PostgreSQL URL")
        print("   Expected format: postgresql+asyncpg://user:password@host:port/database")
        sys.exit(1)
    
    # Ensure asyncpg driver
    if database_url.startswith("postgresql://") and "+asyncpg" not in database_url:
        database_url = database_url.replace("postgresql://", "postgresql+asyncpg://", 1)
    
    # Get email
    email = args.email.strip()
    if not email:
        print("❌ Error: Email is required!")
        sys.exit(1)
    
    # Validate email format (basic)
    if "@" not in email or "." not in email.split("@")[1]:
        print("❌ Error: Invalid email format!")
        sys.exit(1)
    
    # Get password
    password = args.password
    if not password:
        password = getpass.getpass("🔒 Enter password: ")
        if not password:
            print("❌ Error: Password is required!")
            sys.exit(1)
        
        confirm_password = getpass.getpass("🔒 Confirm password: ")
        if password != confirm_password:
            print("❌ Error: Passwords do not match!")
            sys.exit(1)
    
    # Validate password
    if len(password) < 8:
        print("❌ Error: Password must be at least 8 characters!")
        sys.exit(1)
    
    # Validate client_id
    client_id = args.client_id.strip()
    if not client_id:
        print("❌ Error: Client ID is required!")
        sys.exit(1)
    
    # Create CLIENT_ADMIN
    success = asyncio.run(create_client_admin(database_url, email, password, client_id))
    
    if success:
        print("\n🎉 Done!")
        sys.exit(0)
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()
