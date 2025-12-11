"""
Script to fix a user's missing client_id.
Usage: python scripts/fix_user_client_id.py
"""
import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select
from app.config import settings
from app.models.user import User, UserRole
from app.models.client import Client, ClientStatus


async def fix_user_client_id():
    # ===== CONFIGURE THESE VALUES =====
    user_email = "clientadmin@gmail.com"  # Email of the user to fix
    # If client_id is None, will use the first active client found
    client_id_str = None  # Optional: specify a client ID, or leave None to auto-assign
    # ===================================
    
    engine = create_async_engine(settings.DATABASE_URL, echo=False)
    SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with SessionLocal() as db:
        # Find the user
        result = await db.execute(select(User).where(User.email == user_email))
        user = result.scalar_one_or_none()
        
        if not user:
            print(f"❌ User with email '{user_email}' not found!")
            await engine.dispose()
            return
        
        print(f"✅ Found user: {user.email}")
        print(f"   ID: {user.id}")
        print(f"   Role: {user.role.value}")
        print(f"   Current client_id: {user.client_id}")
        
        # Check if user already has a client_id
        if user.client_id:
            print(f"\n✅ User already has a client_id: {user.client_id}")
            print("   No changes needed.")
            await engine.dispose()
            return
        
        # Determine which client to assign
        client_id = None
        
        if client_id_str:
            # Use specified client_id
            try:
                import uuid
                client_id = uuid.UUID(client_id_str)
            except ValueError:
                print(f"❌ Invalid client_id format: {client_id_str}")
                await engine.dispose()
                return
        else:
            # Find first active client
            result = await db.execute(
                select(Client).where(Client.status == ClientStatus.ACTIVE).limit(1)
            )
            client = result.scalar_one_or_none()
            
            if not client:
                print("❌ No active clients found in database!")
                print("   Please create a client first or specify a client_id")
                await engine.dispose()
                return
            
            client_id = client.id
            print(f"\n📋 Will assign client: {client.name} (ID: {client.id})")
        
        # Verify client exists
        result = await db.execute(select(Client).where(Client.id == client_id))
        client = result.scalar_one_or_none()
        
        if not client:
            print(f"❌ Client with ID {client_id} not found!")
            await engine.dispose()
            return
        
        # Update user
        user.client_id = client_id
        await db.commit()
        await db.refresh(user)
        
        print(f"\n✅ Successfully updated user!")
        print(f"   Email: {user.email}")
        print(f"   Client ID: {user.client_id}")
        print(f"   Client Name: {client.name}")
        print(f"\n🎉 User can now upload documents!")
    
    await engine.dispose()


if __name__ == "__main__":
    print("🔧 Fixing user client_id...\n")
    asyncio.run(fix_user_client_id())

