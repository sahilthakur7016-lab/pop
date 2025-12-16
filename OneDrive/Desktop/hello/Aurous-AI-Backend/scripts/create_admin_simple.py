"""
Simple script to create super admin user.
Run: python scripts/create_admin_simple.py
"""
import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select
from app.config import settings
from app.models.user import User, UserRole
from app.core.security import get_password_hash

async def create_admin():
    email = "admin@example.com"
    password = "admin123"  # Change this!
    
    engine = create_async_engine(settings.DATABASE_URL, echo=False)
    SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with SessionLocal() as db:
        # Check if exists
        result = await db.execute(select(User).where(User.email == email))
        existing = result.scalar_one_or_none()
        
        if existing:
            print(f"User {email} already exists!")
            return
        
        # Create user
        admin = User(
            email=email,
            password_hash=get_password_hash(password),
            role=UserRole.SUPER_ADMIN,
            client_id=None,
            is_active=True
        )
        
        db.add(admin)
        await db.commit()
        await db.refresh(admin)
        
        print("✅ Super admin created successfully!")
        print(f"Email: {email}")
        print(f"Password: {password}")
        print(f"User ID: {admin.id}")
        print("\n⚠️  Change the password in production!")
    
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(create_admin())

