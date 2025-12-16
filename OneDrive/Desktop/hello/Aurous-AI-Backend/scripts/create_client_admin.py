"""
Script to create CLIENT_ADMIN user.
Usage: python scripts/create_client_admin.py
"""
import asyncio
import sys
from pathlib import Path
import uuid

sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select
from app.config import settings
from app.models.user import User, UserRole
from app.models.client import Client
from app.core.security import get_password_hash


async def create_client_admin():
    # ===== CONFIGURE THESE VALUES =====
    email = "clientadmin@acme.com"
    password = "SecurePassword123!"  # Change this!
    client_id_str = "d0c4ee1b-bab3-4041-ae2a-d9648453adbd"  # Your client ID
    # ===================================
    
    try:
        client_id = uuid.UUID(client_id_str)
    except ValueError:
        print(f"❌ Invalid client_id format: {client_id_str}")
        print("   Please provide a valid UUID")
        return
    
    engine = create_async_engine(settings.DATABASE_URL, echo=False)
    SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with SessionLocal() as db:
        # Check if client exists
        result = await db.execute(select(Client).where(Client.id == client_id))
        client = result.scalar_one_or_none()
        
        if not client:
            print(f"❌ Client not found with ID: {client_id}")
            print("   Please create the client first or use a valid client_id")
            await engine.dispose()
            return
        
        print(f"✅ Client found: {client.name}")
        
        # Check if user already exists
        result = await db.execute(select(User).where(User.email == email))
        existing = result.scalar_one_or_none()
        
        if existing:
            print(f"❌ User with email '{email}' already exists!")
            print(f"   User ID: {existing.id}")
            print(f"   Role: {existing.role.value}")
            await engine.dispose()
            return
        
        # Create user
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
        
        print("\n✅ CLIENT_ADMIN user created successfully!")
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
        print(f"   Password: {password}")
        print(f"\n⚠️  Change the password after first login!")
    
    await engine.dispose()


if __name__ == "__main__":
    print("🚀 Creating CLIENT_ADMIN user...\n")
    asyncio.run(create_client_admin())

