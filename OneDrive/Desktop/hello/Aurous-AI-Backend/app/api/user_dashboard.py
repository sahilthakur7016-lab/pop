from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, desc
from datetime import datetime, timedelta
from typing import List, Optional
from app.database import get_db
from pydantic import BaseModel
from app.models.document import Document, DocumentStatus
from app.models.question import Question
from app.core.security import get_current_active_user
from app.models.user import User, UserRole
import uuid

router = APIRouter(prefix="/api/user/dashboard", tags=["user-dashboard"])


class UserDashboardSummary(BaseModel):
    my_documents_count: int
    my_questions_count: int
    recent_documents: List[dict]
    recent_questions: List[dict]
    documents_by_status: dict


@router.get("/summary", response_model=UserDashboardSummary)
async def get_user_dashboard_summary(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get CLIENT_USER dashboard summary - only their own data."""
    if current_user.role != UserRole.CLIENT_USER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This endpoint is only for CLIENT_USER role"
        )
    
    if not current_user.client_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User must belong to a client"
        )
    
    client_id = current_user.client_id
    
    # My documents count (only documents uploaded by this user)
    my_docs_count_result = await db.execute(
        select(func.count(Document.id)).where(
            and_(
                Document.client_id == client_id,
                Document.uploader_id == current_user.id,
                Document.is_deleted == False
            )
        )
    )
    my_documents_count = my_docs_count_result.scalar() or 0
    
    # My questions count
    my_questions_count_result = await db.execute(
        select(func.count(Question.id)).where(
            and_(
                Question.client_id == client_id,
                Question.user_id == current_user.id
            )
        )
    )
    my_questions_count = my_questions_count_result.scalar() or 0
    
    # Recent documents I uploaded
    recent_docs_result = await db.execute(
        select(Document)
        .where(
            and_(
                Document.client_id == client_id,
                Document.uploader_id == current_user.id,
                Document.is_deleted == False
            )
        )
        .order_by(desc(Document.created_at))
        .limit(5)
    )
    recent_documents = []
    for doc in recent_docs_result.scalars().all():
        recent_documents.append({
            "id": str(doc.id),
            "title": doc.title,
            "status": doc.status.value,
            "created_at": doc.created_at.isoformat(),
            "department": doc.department,
        })
    
    # Recent questions I asked
    recent_questions_result = await db.execute(
        select(Question)
        .where(
            and_(
                Question.client_id == client_id,
                Question.user_id == current_user.id
            )
        )
        .order_by(desc(Question.created_at))
        .limit(5)
    )
    recent_questions = []
    for q in recent_questions_result.scalars().all():
        question_preview = q.question_text[:100] + "..." if len(q.question_text) > 100 else q.question_text
        recent_questions.append({
            "id": str(q.id),
            "question_text": question_preview,
            "created_at": q.created_at.isoformat(),
        })
    
    # Documents by status (my documents)
    status_breakdown_result = await db.execute(
        select(
            Document.status,
            func.count(Document.id).label("count")
        )
        .where(
            and_(
                Document.client_id == client_id,
                Document.uploader_id == current_user.id,
                Document.is_deleted == False
            )
        )
        .group_by(Document.status)
    )
    status_data = status_breakdown_result.all()
    documents_by_status = {"ready": 0, "processing": 0, "error": 0}
    for status, count in status_data:
        if status == DocumentStatus.READY:
            documents_by_status["ready"] = count
        elif status == DocumentStatus.PROCESSING:
            documents_by_status["processing"] = count
        elif status == DocumentStatus.ERROR:
            documents_by_status["error"] = count
    
    return UserDashboardSummary(
        my_documents_count=my_documents_count,
        my_questions_count=my_questions_count,
        recent_documents=recent_documents,
        recent_questions=recent_questions,
        documents_by_status=documents_by_status
    )

