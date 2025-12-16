from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List
from app.database import get_db
from app.schemas.client import ClientCreate, ClientResponse, ClientUpdate
from app.models.client import Client, ClientStatus
from app.models.user import User, UserRole
from app.core.security import require_super_admin, get_current_active_user
from app.utils.logging import logger
from app.models.audit_log import AuditLog
import uuid

router = APIRouter(prefix="/api/clients", tags=["clients"])


@router.post("", response_model=ClientResponse, status_code=status.HTTP_201_CREATED)
async def create_client(
    client_data: ClientCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_super_admin)
):
    """Create a new client. SUPER_ADMIN only."""
    new_client = Client(
        name=client_data.name,
        logo_url=client_data.logo_url,
        plan=client_data.plan,
        document_limit=str(client_data.document_limit) if client_data.document_limit is not None else None,
        user_limit=str(client_data.user_limit) if client_data.user_limit is not None else None,
        questions_per_month_limit=str(client_data.questions_per_month_limit) if client_data.questions_per_month_limit is not None else None
    )
    
    db.add(new_client)
    await db.commit()
    await db.refresh(new_client)
    
    # Audit log
    audit_log = AuditLog(
        user_id=current_user.id,
        action="CREATE_CLIENT",
        details={"client_id": str(new_client.id), "name": new_client.name}
    )
    db.add(audit_log)
    await db.commit()
    
    logger.info("Client created", client_id=str(new_client.id), created_by=str(current_user.id))
    
    return new_client


@router.get("", response_model=List[ClientResponse])
async def list_clients(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_super_admin)
):
    """List all clients. SUPER_ADMIN only."""
    result = await db.execute(select(Client))
    clients = result.scalars().all()
    return clients


@router.get("/{client_id}", response_model=ClientResponse)
async def get_client(
    client_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_super_admin)
):
    """Get client details. SUPER_ADMIN only."""
    result = await db.execute(select(Client).where(Client.id == client_id))
    client = result.scalar_one_or_none()
    if not client:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Client not found")
    return client


@router.patch("/{client_id}", response_model=ClientResponse)
async def update_client(
    client_id: uuid.UUID,
    client_data: ClientUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_super_admin)
):
    """Update client. SUPER_ADMIN only."""
    result = await db.execute(select(Client).where(Client.id == client_id))
    client = result.scalar_one_or_none()
    if not client:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Client not found")
    
    # Update fields
    update_data = client_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if field in {"document_limit", "user_limit", "questions_per_month_limit"} and value is not None:
            setattr(client, field, str(value))
        else:
            setattr(client, field, value)
    
    await db.commit()
    await db.refresh(client)
    
    # Audit log
    audit_log = AuditLog(
        user_id=current_user.id,
        action="UPDATE_CLIENT",
        details={"client_id": str(client_id), "updates": update_data}
    )
    db.add(audit_log)
    await db.commit()
    
    logger.info("Client updated", client_id=str(client_id), updated_by=str(current_user.id))
    
    return client


@router.post("/{client_id}/suspend", response_model=ClientResponse)
async def suspend_client(
    client_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_super_admin)
):
    """Suspend a client. SUPER_ADMIN only."""
    result = await db.execute(select(Client).where(Client.id == client_id))
    client = result.scalar_one_or_none()
    if not client:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Client not found")
    
    client.status = ClientStatus.SUSPENDED
    await db.commit()
    await db.refresh(client)
    
    # Audit log
    audit_log = AuditLog(
        user_id=current_user.id,
        action="SUSPEND_CLIENT",
        details={"client_id": str(client_id)}
    )
    db.add(audit_log)
    await db.commit()
    
    logger.info("Client suspended", client_id=str(client_id), suspended_by=str(current_user.id))
    
    return client


@router.post("/{client_id}/activate", response_model=ClientResponse)
async def activate_client(
    client_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_super_admin)
):
    """Activate a client. SUPER_ADMIN only."""
    result = await db.execute(select(Client).where(Client.id == client_id))
    client = result.scalar_one_or_none()
    if not client:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Client not found")
    
    client.status = ClientStatus.ACTIVE
    await db.commit()
    await db.refresh(client)
    
    # Audit log
    audit_log = AuditLog(
        user_id=current_user.id,
        action="ACTIVATE_CLIENT",
        details={"client_id": str(client_id)}
    )
    db.add(audit_log)
    await db.commit()
    
    logger.info("Client activated", client_id=str(client_id), activated_by=str(current_user.id))
    
    return client


@router.delete("/{client_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_client(
    client_id: uuid.UUID,
    hard_delete: bool = Query(False, description="If true, permanently delete. If false, soft delete."),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_super_admin)
):
    """Delete a client. SUPER_ADMIN only. By default soft delete (suspend), use hard_delete=true for permanent deletion."""
    result = await db.execute(select(Client).where(Client.id == client_id))
    client = result.scalar_one_or_none()
    
    if not client:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found"
        )
    
    if hard_delete:
        # Hard delete - permanently remove
        # Note: In production, you might want to check for associated users/documents first
        # and either prevent deletion or cascade delete
        await db.delete(client)
        action = "DELETE_CLIENT"
        logger.info("Client permanently deleted", client_id=str(client_id), deleted_by=str(current_user.id))
    else:
        # Soft delete - just suspend
        client.status = ClientStatus.SUSPENDED
        action = "SUSPEND_CLIENT"
        logger.info("Client soft-deleted (suspended)", client_id=str(client_id), deleted_by=str(current_user.id))
    
    await db.commit()
    
    # Audit log
    audit_log = AuditLog(
        user_id=current_user.id,
        action=action,
        details={"client_id": str(client_id), "name": client.name, "hard_delete": hard_delete}
    )
    db.add(audit_log)
    await db.commit()
