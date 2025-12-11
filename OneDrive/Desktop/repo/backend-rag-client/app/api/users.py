from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from typing import List
from app.database import get_db
from app.schemas.user import UserCreate, UserResponse, UserUpdate
from app.models.user import User, UserRole
from app.core.security import (
    get_current_active_user,
    require_super_admin,
    require_client_admin,
    get_password_hash
)
from app.utils.logging import logger
from app.models.audit_log import AuditLog
import uuid

router = APIRouter(prefix="/api/users", tags=["users"])


@router.post("", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user(
    user_data: UserCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create a new user. Requires SUPER_ADMIN or CLIENT_ADMIN role."""
    # Check permissions
    if current_user.role == UserRole.SUPER_ADMIN:
        # Super admin can create any user
        pass
    elif current_user.role == UserRole.CLIENT_ADMIN:
        # Client admin can only create users for their own client
        if user_data.client_id != current_user.client_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot create users for other clients"
            )
        # Force client_id to match current user's client
        user_data.client_id = current_user.client_id
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions"
        )
    
    # Check if email already exists
    result = await db.execute(select(User).where(User.email == user_data.email))
    existing_user = result.scalar_one_or_none()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create user
    new_user = User(
        email=user_data.email,
        password_hash=get_password_hash(user_data.password),
        role=user_data.role,
        client_id=user_data.client_id
    )
    
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    
    # Audit log
    audit_log = AuditLog(
        client_id=current_user.client_id,
        user_id=current_user.id,
        action="CREATE_USER",
        details={"user_id": str(new_user.id), "email": new_user.email, "role": new_user.role.value}
    )
    db.add(audit_log)
    await db.commit()
    
    logger.info("User created", user_id=str(new_user.id), created_by=str(current_user.id))
    
    return new_user


@router.get("", response_model=List[UserResponse])
async def list_users(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """List users. Returns all users for SUPER_ADMIN, or users in same client for CLIENT_ADMIN."""
    if current_user.role == UserRole.SUPER_ADMIN:
        result = await db.execute(select(User))
        users = result.scalars().all()
    elif current_user.role == UserRole.CLIENT_ADMIN:
        result = await db.execute(
            select(User).where(User.client_id == current_user.client_id)
        )
        users = result.scalars().all()
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions"
        )
    
    return users


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_active_user)
):
    """Get current user information."""
    return current_user


@router.patch("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: uuid.UUID,
    user_data: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update a user. SUPER_ADMIN can update any user, CLIENT_ADMIN can update users in their client."""
    # Get user to update
    result = await db.execute(select(User).where(User.id == user_id))
    user_to_update = result.scalar_one_or_none()
    
    if not user_to_update:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Check permissions
    if current_user.role == UserRole.SUPER_ADMIN:
        # Super admin can update any user
        # Allow updating client_id for users without one
        if user_data.client_id is not None:
            # Validate client exists if client_id is being set
            from app.models.client import Client
            client_check = await db.execute(select(Client).where(Client.id == user_data.client_id))
            if not client_check.scalar_one_or_none():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid client_id"
                )
    elif current_user.role == UserRole.CLIENT_ADMIN:
        # Client admin can only update users in their client
        if user_to_update.client_id != current_user.client_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot update users from other clients"
            )
        # Prevent changing role to SUPER_ADMIN
        if user_data.role and user_data.role == UserRole.SUPER_ADMIN:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot assign SUPER_ADMIN role"
            )
        # Prevent client admin from changing client_id
        if user_data.client_id is not None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot change client_id"
            )
    else:
        # Users can only update themselves
        if user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Can only update your own profile"
            )
        # Regular users can only update email and password, not role or client_id
        if user_data.role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot change role"
            )
        if user_data.client_id is not None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot change client_id"
            )
    
    # Check if email is being changed and if it's already taken
    if user_data.email and user_data.email != user_to_update.email:
        email_check = await db.execute(select(User).where(User.email == user_data.email))
        existing_user = email_check.scalar_one_or_none()
        if existing_user and existing_user.id != user_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
    
    # Update fields
    update_data = user_data.model_dump(exclude_unset=True)
    if "password" in update_data:
        update_data["password_hash"] = get_password_hash(update_data.pop("password"))
    
    for field, value in update_data.items():
        if hasattr(user_to_update, field):
            setattr(user_to_update, field, value)
    
    await db.commit()
    await db.refresh(user_to_update)
    
    # Audit log
    audit_log = AuditLog(
        client_id=current_user.client_id,
        user_id=current_user.id,
        action="UPDATE_USER",
        details={"user_id": str(user_id), "updates": list(update_data.keys())}
    )
    db.add(audit_log)
    await db.commit()
    
    logger.info(f"User updated: {user_id} by {current_user.id}")
    
    return user_to_update


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: uuid.UUID,
    hard_delete: bool = False,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Delete or deactivate a user. SUPER_ADMIN can delete any user, CLIENT_ADMIN can delete users in their client."""
    # Get user to delete
    result = await db.execute(select(User).where(User.id == user_id))
    user_to_delete = result.scalar_one_or_none()
    
    if not user_to_delete:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Prevent self-deletion
    if user_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete your own account"
        )
    
    # Check permissions
    if current_user.role == UserRole.SUPER_ADMIN:
        # Super admin can delete any user
        pass
    elif current_user.role == UserRole.CLIENT_ADMIN:
        # Client admin can only delete users in their client
        if user_to_delete.client_id != current_user.client_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot delete users from other clients"
            )
        # Prevent deleting SUPER_ADMIN
        if user_to_delete.role == UserRole.SUPER_ADMIN:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot delete SUPER_ADMIN users"
            )
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions"
        )
    
    # Prevent deleting SUPER_ADMIN (even by super admin, for safety)
    if user_to_delete.role == UserRole.SUPER_ADMIN and current_user.role != UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot delete SUPER_ADMIN users"
        )
    
    if hard_delete:
        # Hard delete - permanently remove
        await db.delete(user_to_delete)
    else:
        # Soft delete - deactivate
        user_to_delete.is_active = False
    
    await db.commit()
    
    # Audit log
    audit_log = AuditLog(
        client_id=current_user.client_id,
        user_id=current_user.id,
        action="DELETE_USER" if hard_delete else "DEACTIVATE_USER",
        details={"user_id": str(user_id), "email": user_to_delete.email}
    )
    db.add(audit_log)
    await db.commit()
    
    logger.info(f"User {'deleted' if hard_delete else 'deactivated'}: {user_id} by {current_user.id}")

