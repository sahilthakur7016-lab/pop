"""
Script to create a client in a database.
This script accepts a database URL as parameter, so you can create client for any database.

Usage:
    python scripts/create_client_for_db.py --db-url "postgresql+asyncpg://user:pass@host:port/dbname" --name "Client Name"
    
    OR with all options:
    python scripts/create_client_for_db.py --db-url "postgresql+asyncpg://user:pass@host:port/dbname" --name "Client Name" --plan "PREMIUM" --logo-url "https://example.com/logo.png"
"""
import asyncio
import sys
import argparse
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select
from app.models.client import Client, ClientPlan, ClientStatus


async def create_client(
    database_url: str,
    name: str,
    logo_url: str = None,
    plan: str = "BASIC",
    document_limit: str = None,
    user_limit: str = None,
    questions_per_month_limit: str = None
):
    """Create a client in the specified database."""
    print(f"\n🔗 Connecting to database...")
    print(f"   Database URL: {database_url.split('@')[1] if '@' in database_url else '***'}")
    
    try:
        # Validate plan
        try:
            client_plan = ClientPlan[plan.upper()]
        except KeyError:
            print(f"\n❌ Invalid plan: {plan}")
            print(f"   Valid plans: {', '.join([p.value for p in ClientPlan])}")
            return False
        
        engine = create_async_engine(database_url, echo=False)
        SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
        
        async with SessionLocal() as db:
            # Check if client with same name already exists
            print(f"\n🔍 Checking if client already exists...")
            result = await db.execute(select(Client).where(Client.name == name))
            existing_client = result.scalar_one_or_none()
            
            if existing_client:
                print(f"\n⚠️  Client with name '{name}' already exists!")
                print(f"   Client ID: {existing_client.id}")
                print(f"   Plan: {existing_client.plan.value}")
                print(f"   Status: {existing_client.status.value}")
                print(f"\n💡 Use this Client ID to create CLIENT_ADMIN:")
                print(f"   {existing_client.id}")
                await engine.dispose()
                return False
            
            # Create client
            print(f"\n➕ Creating client...")
            new_client = Client(
                name=name,
                logo_url=logo_url,
                plan=client_plan,
                status=ClientStatus.ACTIVE,
                document_limit=document_limit,
                user_limit=user_limit,
                questions_per_month_limit=questions_per_month_limit
            )
            
            db.add(new_client)
            await db.commit()
            await db.refresh(new_client)
            
            print(f"\n✅ Client created successfully!")
            print(f"\n📋 Client Details:")
            print(f"   ID: {new_client.id}")
            print(f"   Name: {new_client.name}")
            print(f"   Plan: {new_client.plan.value}")
            print(f"   Status: {new_client.status.value}")
            print(f"   Logo URL: {new_client.logo_url or 'Not set'}")
            print(f"   Document Limit: {new_client.document_limit or 'Not set'}")
            print(f"   User Limit: {new_client.user_limit or 'Not set'}")
            print(f"   Questions/Month Limit: {new_client.questions_per_month_limit or 'Not set'}")
            print(f"   Created At: {new_client.created_at}")
            print(f"\n🔑 Use this Client ID to create CLIENT_ADMIN:")
            print(f"   {new_client.id}")
            print(f"\n💡 Example command to create CLIENT_ADMIN:")
            print(f"   python scripts/create_client_admin_for_client.py \\")
            print(f"     --db-url \"{database_url}\" \\")
            print(f"     --email \"admin@{name.lower().replace(' ', '')}.com\" \\")
            print(f"     --password \"securepass123\" \\")
            print(f"     --client-id \"{new_client.id}\"")
            
            await engine.dispose()
            return True
            
    except Exception as e:
        print(f"\n❌ Error creating client:")
        print(f"   {str(e)}")
        import traceback
        traceback.print_exc()
        print(f"\n💡 Make sure:")
        print(f"   - Database URL is correct")
        print(f"   - Database is accessible")
        print(f"   - Database schema is initialized (migrations run)")
        return False


def main():
    parser = argparse.ArgumentParser(
        description="Create a client in a database",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # Basic client creation
  python scripts/create_client_for_db.py --db-url "postgresql+asyncpg://postgres:123456789@localhost:5432/eng_client_db" --name "Acme Corporation"
  
  # With all options
  python scripts/create_client_for_db.py --db-url "postgresql+asyncpg://postgres:123456789@localhost:5432/eng_client_db" --name "Acme Corporation" --plan "PREMIUM" --logo-url "https://example.com/logo.png" --document-limit "10000" --user-limit "50" --questions-limit "5000"
  
  # Using environment variable
  export DATABASE_URL="postgresql+asyncpg://postgres:123456789@localhost:5432/eng_client_db"
  python scripts/create_client_for_db.py --name "Acme Corporation"
        """
    )
    
    parser.add_argument(
        "--db-url",
        type=str,
        help="Database URL (e.g., postgresql+asyncpg://user:pass@host:port/dbname)"
    )
    
    parser.add_argument(
        "--name",
        type=str,
        required=True,
        help="Client name"
    )
    
    parser.add_argument(
        "--logo-url",
        type=str,
        help="Logo URL for the client"
    )
    
    parser.add_argument(
        "--plan",
        type=str,
        default="BASIC",
        choices=["FREE", "BASIC", "PREMIUM", "ENTERPRISE"],
        help="Client plan (default: BASIC)"
    )
    
    parser.add_argument(
        "--document-limit",
        type=str,
        help="Document limit (e.g., '1000' or 'unlimited')"
    )
    
    parser.add_argument(
        "--user-limit",
        type=str,
        help="User limit (e.g., '50' or 'unlimited')"
    )
    
    parser.add_argument(
        "--questions-limit",
        type=str,
        help="Questions per month limit (e.g., '5000' or 'unlimited')"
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
    
    # Get name
    name = args.name.strip()
    if not name:
        print("❌ Error: Client name is required!")
        sys.exit(1)
    
    # Create client
    success = asyncio.run(create_client(
        database_url=database_url,
        name=name,
        logo_url=args.logo_url,
        plan=args.plan,
        document_limit=args.document_limit,
        user_limit=args.user_limit,
        questions_per_month_limit=args.questions_limit
    ))
    
    if success:
        print("\n🎉 Done!")
        sys.exit(0)
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()
