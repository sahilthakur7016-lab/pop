"""
Script to create a super admin user.
Run: python scripts/init_superadmin.py
"""
import asyncio
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select
from app.config import settings
from app.models.user import User, UserRole
from app.core.security import get_password_hash


async def create_superadmin(email: str, password: str):
    """Create a super admin user."""
    engine = create_async_engine(settings.DATABASE_URL, echo=False)
    SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with SessionLocal() as db:
        # Check if super admin already exists
        result = await db.execute(
            select(User).where(User.email == email)
        )
        existing_user = result.scalar_one_or_none()
        
        if existing_user:
            print(f"User with email {email} already exists!")
            return
        
        # Create super admin
        superadmin = User(
            email=email,
            password_hash=get_password_hash(password),
            role=UserRole.SUPER_ADMIN,
            client_id=None,  # Super admin has no client
            is_active=True
        )
        
        db.add(superadmin)
        await db.commit()
        await db.refresh(superadmin)
        
        print(f"Super admin created successfully!")
        print(f"Email: {email}")
        print(f"User ID: {superadmin.id}")
    
    await engine.dispose()


if __name__ == "__main__":
    import getpass
    
    email = input("Enter super admin email: ")
    password = getpass.getpass("Enter password: ")
    confirm_password = getpass.getpass("Confirm password: ")
    
    if password != confirm_password:
        print("Passwords do not match!")
        sys.exit(1)
    
    if len(password) < 8:
        print("Password must be at least 8 characters!")
        sys.exit(1)
    
    asyncio.run(create_superadmin(email, password))

