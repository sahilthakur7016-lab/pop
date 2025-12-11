#!/usr/bin/env python
"""
Production Server Pe Super Admin Create Karne Ke Liye Script
Usage: python scripts/create_superadmin_production.py
"""
import asyncio
import sys
import os
from pathlib import Path

# Add project root to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select
from app.config import settings
from app.models.user import User, UserRole
from app.core.security import get_password_hash


async def create_superadmin_production(email: str, password: str):
    """Create super admin user on production server."""
    print("=" * 60)
    print("🚀 Creating Super Admin on Production Server")
    print("=" * 60)
    print()
    
    # Check database connection
    try:
        engine = create_async_engine(settings.DATABASE_URL, echo=False)
        SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
        print(f"✅ Database connection: {settings.DATABASE_URL.split('@')[1] if '@' in settings.DATABASE_URL else 'Connected'}")
    except Exception as e:
        print(f"❌ Database connection failed: {str(e)}")
        print("   Please check your DATABASE_URL in .env file")
        return
    
    async with SessionLocal() as db:
        # Check if super admin already exists
        result = await db.execute(
            select(User).where(User.email == email)
        )
        existing_user = result.scalar_one_or_none()
        
        if existing_user:
            print(f"⚠️  User with email '{email}' already exists!")
            print(f"   User ID: {existing_user.id}")
            print(f"   Role: {existing_user.role.value}")
            print(f"   Is Active: {existing_user.is_active}")
            print()
            response = input("Do you want to update this user to SUPER_ADMIN? (yes/no): ")
            if response.lower() != 'yes':
                print("❌ Operation cancelled")
                await engine.dispose()
                return
            
            # Update existing user
            existing_user.role = UserRole.SUPER_ADMIN
            existing_user.client_id = None
            existing_user.password_hash = get_password_hash(password)
            existing_user.is_active = True
            await db.commit()
            await db.refresh(existing_user)
            
            print()
            print("✅ User updated to SUPER_ADMIN successfully!")
            print(f"   Email: {existing_user.email}")
            print(f"   User ID: {existing_user.id}")
            print(f"   Role: {existing_user.role.value}")
            await engine.dispose()
            return
        
        # Create new super admin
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
        
        print()
        print("✅ Super admin created successfully!")
        print()
        print("📋 User Details:")
        print(f"   Email: {superadmin.email}")
        print(f"   User ID: {superadmin.id}")
        print(f"   Role: {superadmin.role.value}")
        print(f"   Client ID: {superadmin.client_id} (None - Global Access)")
        print(f"   Is Active: {superadmin.is_active}")
        print(f"   Created At: {superadmin.created_at}")
        print()
        print("🔑 Login Credentials:")
        print(f"   Email: {email}")
        print(f"   Password: {'*' * len(password)}")
        print()
        print("⚠️  IMPORTANT:")
        print("   - Save these credentials securely!")
        print("   - Change password after first login (recommended)")
        print("   - Super admin has access to ALL clients")
        print()
    
    await engine.dispose()


if __name__ == "__main__":
    import getpass
    
    print()
    print("=" * 60)
    print("Super Admin Creation - Production Server")
    print("=" * 60)
    print()
    
    # Get email
    email = input("Enter super admin email: ").strip()
    if not email:
        print("❌ Email cannot be empty!")
        sys.exit(1)
    
    if '@' not in email:
        print("❌ Invalid email format!")
        sys.exit(1)
    
    # Get password
    password = getpass.getpass("Enter password (min 8 characters): ")
    if len(password) < 8:
        print("❌ Password must be at least 8 characters!")
        sys.exit(1)
    
    confirm_password = getpass.getpass("Confirm password: ")
    if password != confirm_password:
        print("❌ Passwords do not match!")
        sys.exit(1)
    
    # Confirm
    print()
    print(f"Email: {email}")
    print(f"Password: {'*' * len(password)}")
    print()
    confirm = input("Create super admin with these credentials? (yes/no): ")
    if confirm.lower() != 'yes':
        print("❌ Operation cancelled")
        sys.exit(0)
    
    print()
    try:
        asyncio.run(create_superadmin_production(email, password))
        print()
        print("🎉 Done! You can now login with super admin credentials.")
    except KeyboardInterrupt:
        print()
        print("❌ Operation cancelled by user")
        sys.exit(1)
    except Exception as e:
        print()
        print(f"❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

