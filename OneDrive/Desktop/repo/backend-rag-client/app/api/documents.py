from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, and_
from typing import List, Optional
from datetime import datetime, timedelta, timezone
from app.database import get_db
from app.schemas.document import DocumentResponse, DocumentListResponse, DocumentUpload
from app.models.document import Document, DocumentStatus
from app.models.user import User
from app.models.question import QuestionSource
from app.core.security import get_current_active_user
from app.models.user import UserRole
from app.core.s3 import get_s3_manager
from app.core.qdrant import QdrantManager
from app.utils.logging import logger
from app.models.audit_log import AuditLog
from app.workers.document_processor import process_document_task
import uuid

router = APIRouter(prefix="/api/documents", tags=["documents"])


@router.post("", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    title: str = Query(...),
    department: Optional[str] = Query(None),
    tags: Optional[str] = Query(None),
    client_id: Optional[str] = Query(None, description="Client ID (required for super admin)"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Upload a document (PDF or DOCX)."""
    # Check permissions: Super admin or client admin/user
    if current_user.role not in [UserRole.SUPER_ADMIN, UserRole.CLIENT_ADMIN, UserRole.CLIENT_USER]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions"
        )
    
    # Validate file type
    file_extension = file.filename.split('.')[-1].lower() if file.filename else ''
    if file_extension not in ['pdf', 'docx', 'doc', 'pptx', 'ppt']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF, DOCX, and PPTX files are supported"
        )
    
    # Determine client_id
    target_client_id = None
    if current_user.role == UserRole.SUPER_ADMIN:
        # Super admin must provide client_id
        if not client_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="client_id parameter required for super admin"
            )
        try:
            target_client_id = uuid.UUID(client_id)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid client_id format"
            )
    else:
        # Client admin/user use their own client_id
        if not current_user.client_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Client users only"
            )
        target_client_id = current_user.client_id
    
    # Generate document ID first (needed for S3 path)
    document_id = uuid.uuid4()
    
    try:
        # Upload to S3 first (before creating DB record)
        file.file.seek(0)  # Reset file pointer
        s3_manager = get_s3_manager()
        s3_path = s3_manager.upload_file(
            file_obj=file.file,
            client_id=str(target_client_id),
            document_id=str(document_id),
            filename=file.filename
        )
        
        # Create document record with S3 path
        document = Document(
            id=document_id,
            client_id=target_client_id,
            uploader_id=current_user.id,
            title=title,
            file_path=s3_path,  # Set file_path before saving
            department=department,
            tags=tags,
            status=DocumentStatus.PROCESSING
        )
        
        db.add(document)
        await db.commit()
        await db.refresh(document)
        
        # Trigger background processing
        process_document_task.delay(str(document.id))
        
        # Audit log
        audit_log = AuditLog(
            client_id=target_client_id,
            user_id=current_user.id,
            action="UPLOAD_DOCUMENT",
            details={"document_id": str(document.id), "title": title, "filename": file.filename}
        )
        db.add(audit_log)
        await db.commit()
        
        logger.info("Document uploaded", document_id=str(document.id), uploaded_by=str(current_user.id))
        
        return document
    
    except Exception as e:
        # Mark as error
        document.status = DocumentStatus.ERROR
        document.error_message = str(e)
        await db.commit()
        logger.error("Document upload failed", document_id=str(document.id), error=str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to upload document: {str(e)}"
        )


@router.get("", response_model=DocumentListResponse)
async def list_documents(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    title: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
    tags: Optional[str] = Query(None),
    document_status: Optional[DocumentStatus] = Query(None, alias="status"),
    client_id: Optional[str] = Query(None, description="Client ID filter (super admin only)"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """List documents with filters and pagination."""
    # Check permissions
    if current_user.role not in [UserRole.SUPER_ADMIN, UserRole.CLIENT_ADMIN, UserRole.CLIENT_USER]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions"
        )
    
    # Build query (exclude soft-deleted documents)
    if current_user.role == UserRole.SUPER_ADMIN:
        # Super admin can see all documents, optionally filtered by client_id
        query = select(Document).where(Document.is_deleted == False)
        if client_id:
            try:
                filter_client_id = uuid.UUID(client_id)
                query = query.where(Document.client_id == filter_client_id)
            except ValueError:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid client_id format"
                )
    else:
        # Client admin/user can only see their own client's documents
        if not current_user.client_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Client users only"
            )
        query = select(Document).where(
            Document.client_id == current_user.client_id,
            Document.is_deleted == False
        )
    
    # Apply filters
    if title:
        query = query.where(Document.title.ilike(f"%{title}%"))
    if department:
        query = query.where(Document.department == department)
    if tags:
        query = query.where(Document.tags.ilike(f"%{tags}%"))
    if document_status:
        query = query.where(Document.status == document_status)
    
    # Get total count
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    # Apply pagination
    query = query.order_by(Document.created_at.desc())
    query = query.offset((page - 1) * page_size).limit(page_size)
    
    result = await db.execute(query)
    documents = result.scalars().all()
    
    return DocumentListResponse(
        items=documents,
        total=total,
        page=page,
        page_size=page_size
    )


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get document details."""
    # Check permissions
    if current_user.role not in [UserRole.SUPER_ADMIN, UserRole.CLIENT_ADMIN, UserRole.CLIENT_USER]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions"
        )
    
    # Build query
    if current_user.role == UserRole.SUPER_ADMIN:
        # Super admin can access any document
        result = await db.execute(
            select(Document).where(Document.id == document_id)
        )
    else:
        # Client admin/user can only access their own client's documents
        if not current_user.client_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Client users only"
            )
        result = await db.execute(
            select(Document).where(
                and_(
                    Document.id == document_id,
                    Document.client_id == current_user.client_id
                )
            )
        )
    document = result.scalar_one_or_none()
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    return document


@router.post("/{document_id}/retry", response_model=DocumentResponse)
async def retry_document_processing(
    document_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retry processing a document that failed (ERROR status)."""
    # Check permissions
    if current_user.role not in [UserRole.SUPER_ADMIN, UserRole.CLIENT_ADMIN, UserRole.CLIENT_USER]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions"
        )
    
    # Get document
    if current_user.role == UserRole.SUPER_ADMIN:
        result = await db.execute(
            select(Document).where(Document.id == document_id)
        )
    else:
        if not current_user.client_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Client users only"
            )
        result = await db.execute(
            select(Document).where(
                and_(
                    Document.id == document_id,
                    Document.client_id == current_user.client_id
                )
            )
        )
    document = result.scalar_one_or_none()
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    # Allow retry for ERROR or stuck PROCESSING documents
    if document.status == DocumentStatus.READY:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Document is already processed and ready. No need to retry."
        )
    
    # Reset status to PROCESSING and clear error message
    document.status = DocumentStatus.PROCESSING
    document.error_message = None
    await db.commit()
    await db.refresh(document)
    
    # Trigger background processing again
    process_document_task.delay(str(document.id))
    
    # Audit log
    audit_log = AuditLog(
        client_id=document.client_id,
        user_id=current_user.id,
        action="RETRY_DOCUMENT_PROCESSING",
        details={"document_id": str(document.id), "title": document.title}
    )
    db.add(audit_log)
    await db.commit()
    
    logger.info("Document retry initiated", document_id=str(document.id), user_id=str(current_user.id))
    
    return document


@router.post("/batch", response_model=List[DocumentResponse], status_code=status.HTTP_201_CREATED)
async def upload_documents_batch(
    files: List[UploadFile] = File(...),
    client_id: Optional[str] = Query(None, description="Client ID (required for super admin)"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Upload multiple documents at once."""
    # Check permissions
    if current_user.role not in [UserRole.SUPER_ADMIN, UserRole.CLIENT_ADMIN, UserRole.CLIENT_USER]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions"
        )
    
    # Determine client_id
    target_client_id = None
    if current_user.role == UserRole.SUPER_ADMIN:
        if not client_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="client_id parameter required for super admin"
            )
        try:
            target_client_id = uuid.UUID(client_id)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid client_id format"
            )
    else:
        if not current_user.client_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Client users only"
            )
        target_client_id = current_user.client_id
    
    if len(files) > 10:  # Limit batch size
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Maximum 10 files allowed per batch"
        )
    
    uploaded_documents = []
    errors = []
    
    for file in files:
        try:
            # Validate file type
            file_extension = file.filename.split('.')[-1].lower() if file.filename else ''
            if file_extension not in ['pdf', 'docx', 'doc', 'pptx', 'ppt']:
                errors.append(f"{file.filename}: Unsupported file type")
                continue
            
            # Use filename as title if not provided
            title = file.filename.rsplit('.', 1)[0] if file.filename else f"Document {len(uploaded_documents) + 1}"
            
            # Generate document ID
            document_id = uuid.uuid4()
            
            # Upload to S3
            file.file.seek(0)
            s3_manager = get_s3_manager()
            s3_path = s3_manager.upload_file(
                file_obj=file.file,
                client_id=str(target_client_id),
                document_id=str(document_id),
                filename=file.filename
            )
            
            # Create document record
            document = Document(
                id=document_id,
                client_id=target_client_id,
                uploader_id=current_user.id,
                title=title,
                file_path=s3_path,
                status=DocumentStatus.PROCESSING
            )
            
            db.add(document)
            await db.commit()
            await db.refresh(document)
            
            # Trigger background processing
            process_document_task.delay(str(document.id))
            
            uploaded_documents.append(document)
            
        except Exception as e:
            errors.append(f"{file.filename}: {str(e)}")
            logger.error(f"Failed to upload {file.filename}: {str(e)}")
    
    if errors:
        logger.warning(f"Batch upload completed with errors: {errors}")
    
    # Audit log
    audit_log = AuditLog(
        client_id=target_client_id,
        user_id=current_user.id,
        action="BATCH_UPLOAD_DOCUMENTS",
        details={"count": len(uploaded_documents), "errors": errors}
    )
    db.add(audit_log)
    await db.commit()
    
    return uploaded_documents


@router.post("/{document_id}/restore", response_model=DocumentResponse)
async def restore_document(
    document_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Restore a soft-deleted document."""
    # Check permissions
    if current_user.role not in [UserRole.SUPER_ADMIN, UserRole.CLIENT_ADMIN, UserRole.CLIENT_USER]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions"
        )
    
    # Get document
    if current_user.role == UserRole.SUPER_ADMIN:
        result = await db.execute(
            select(Document).where(
                and_(
                    Document.id == document_id,
                    Document.is_deleted == True
                )
            )
        )
    else:
        if not current_user.client_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Client users only"
            )
        result = await db.execute(
            select(Document).where(
                and_(
                    Document.id == document_id,
                    Document.client_id == current_user.client_id,
                    Document.is_deleted == True
                )
            )
        )
    document = result.scalar_one_or_none()
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Deleted document not found"
        )
    
    # Restore document
    document.is_deleted = False
    document.deleted_at = None
    await db.commit()
    await db.refresh(document)
    
    # Audit log
    audit_log = AuditLog(
        client_id=document.client_id,
        user_id=current_user.id,
        action="RESTORE_DOCUMENT",
        details={"document_id": str(document.id), "title": document.title}
    )
    db.add(audit_log)
    await db.commit()
    
    logger.info(f"Document restored: {document.id}")
    
    return document


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(
    document_id: uuid.UUID,
    hard_delete: bool = Query(False, description="If true, permanently delete. If false, soft delete."),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Delete a document. By default soft delete, use hard_delete=true for permanent deletion."""
    # Check permissions
    if current_user.role not in [UserRole.SUPER_ADMIN, UserRole.CLIENT_ADMIN, UserRole.CLIENT_USER]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions"
        )
    
    # Get document
    if current_user.role == UserRole.SUPER_ADMIN:
        result = await db.execute(
            select(Document).where(Document.id == document_id)
        )
    else:
        if not current_user.client_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Client users only"
            )
        result = await db.execute(
            select(Document).where(
                and_(
                    Document.id == document_id,
                    Document.client_id == current_user.client_id
                )
            )
        )
    document = result.scalar_one_or_none()
    
    if not document or document.is_deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    try:
        if hard_delete:
            # Hard delete - permanently remove
            # Delete from S3
            try:
                s3_manager = get_s3_manager()
                s3_manager.delete_file(document.file_path)
                logger.info(f"Deleted file from S3: {document.file_path}")
            except Exception as s3_error:
                logger.warning(f"Failed to delete S3 file: {str(s3_error)}")
            
            # Delete chunks from Qdrant
            try:
                qdrant_mgr = QdrantManager()
                qdrant_mgr.delete_document_chunks(
                    client_id=str(document.client_id),
                    document_id=str(document.id)
                )
                logger.info(f"Deleted chunks from Qdrant for document: {document.id}")
            except Exception as qdrant_error:
                logger.warning(f"Failed to delete Qdrant chunks: {str(qdrant_error)}")
            
            # Delete related question_sources first
            try:
                result = await db.execute(
                    select(QuestionSource).where(QuestionSource.document_id == document.id)
                )
                question_sources = result.scalars().all()
                for qs in question_sources:
                    await db.delete(qs)
                logger.info(f"Deleted {len(question_sources)} question sources for document: {document.id}")
            except Exception as qs_error:
                logger.warning(f"Failed to delete question sources: {str(qs_error)}")
            
            # Delete from database
            await db.delete(document)
        else:
            # Soft delete - just mark as deleted
            document.is_deleted = True
            document.deleted_at = datetime.now(timezone.utc)
        
        await db.commit()
        
        # Audit log
        audit_log = AuditLog(
            client_id=document.client_id,
            user_id=current_user.id,
            action="DELETE_DOCUMENT",
            details={"document_id": str(document.id), "title": document.title}
        )
        db.add(audit_log)
        await db.commit()
        
        logger.info("Document deleted", document_id=str(document.id), deleted_by=str(current_user.id))
        
    except Exception as e:
        logger.error(f"Error deleting document {document_id}: {str(e)}")
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete document: {str(e)}"
        )

