from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, desc
from sqlalchemy.orm import selectinload
from datetime import datetime, timedelta
from typing import List
from app.database import get_db
from app.schemas.admin import (
    DashboardSummary, TopDocument, TimeseriesData, ClientStats, ClientStatsList,
    RecentActivity, DocumentStatusBreakdown
)
from app.models.document import DocumentStatus
from app.models.document import Document
from app.models.question import Question, QuestionSource
from app.models.user import User
from app.models.client import Client
from app.core.security import require_client_admin, require_super_admin, get_current_active_user
from app.models.user import UserRole
import uuid

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/dashboard/summary", response_model=DashboardSummary)
async def get_dashboard_summary(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_client_admin)
):
    """Get client admin dashboard summary."""
    if not current_user.client_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Client users only"
        )
    
    client_id = current_user.client_id
    
    # Total documents
    doc_count_result = await db.execute(
        select(func.count(Document.id)).where(Document.client_id == client_id)
    )
    total_documents = doc_count_result.scalar() or 0
    
    # Total active users
    user_count_result = await db.execute(
        select(func.count(User.id)).where(
            and_(
                User.client_id == client_id,
                User.is_active == True
            )
        )
    )
    total_active_users = user_count_result.scalar() or 0
    
    # Questions last 30 days
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    questions_count_result = await db.execute(
        select(func.count(Question.id)).where(
            and_(
                Question.client_id == client_id,
                Question.created_at >= thirty_days_ago
            )
        )
    )
    questions_last_30_days = questions_count_result.scalar() or 0
    
    # Top 10 queried documents
    top_docs_result = await db.execute(
        select(
            QuestionSource.document_id,
            func.count(QuestionSource.id).label("question_count")
        )
        .where(
            QuestionSource.question_id.in_(
                select(Question.id).where(Question.client_id == client_id)
            )
        )
        .group_by(QuestionSource.document_id)
        .order_by(desc("question_count"))
        .limit(10)
    )
    top_docs_data = top_docs_result.all()
    
    top_documents = []
    for doc_id, count in top_docs_data:
        doc_result = await db.execute(
            select(Document).where(Document.id == doc_id)
        )
        doc = doc_result.scalar_one_or_none()
        if doc:
            top_documents.append(TopDocument(
                document_id=doc_id,
                document_title=doc.title,
                question_count=count
            ))
    
    # Timeseries: questions per day (last 30 days)
    timeseries_result = await db.execute(
        select(
            func.date(Question.created_at).label("date"),
            func.count(Question.id).label("count")
        )
        .where(
            and_(
                Question.client_id == client_id,
                Question.created_at >= thirty_days_ago
            )
        )
        .group_by(func.date(Question.created_at))
        .order_by("date")
    )
    timeseries_data = timeseries_result.all()
    
    timeseries = [
        TimeseriesData(date=str(row.date), count=row.count)
        for row in timeseries_data
    ]
    
    # Processing documents count
    processing_count_result = await db.execute(
        select(func.count(Document.id)).where(
            and_(
                Document.client_id == client_id,
                Document.status == DocumentStatus.PROCESSING,
                Document.is_deleted == False
            )
        )
    )
    processing_documents = processing_count_result.scalar() or 0
    
    # Document status breakdown
    status_breakdown_result = await db.execute(
        select(
            Document.status,
            func.count(Document.id).label("count")
        )
        .where(
            and_(
                Document.client_id == client_id,
                Document.is_deleted == False
            )
        )
        .group_by(Document.status)
    )
    status_data = status_breakdown_result.all()
    status_breakdown = DocumentStatusBreakdown(ready=0, processing=0, error=0)
    for status, count in status_data:
        if status == DocumentStatus.READY:
            status_breakdown.ready = count
        elif status == DocumentStatus.PROCESSING:
            status_breakdown.processing = count
        elif status == DocumentStatus.ERROR:
            status_breakdown.error = count
    
    # Recent activities (last 10)
    recent_activities = []
    
    # Recent document uploads
    recent_docs_result = await db.execute(
        select(Document, User.email)
        .join(User, Document.uploader_id == User.id)
        .where(
            and_(
                Document.client_id == client_id,
                Document.is_deleted == False
            )
        )
        .order_by(desc(Document.created_at))
        .limit(5)
    )
    for doc, uploader_email in recent_docs_result.all():
        recent_activities.append(RecentActivity(
            type="document_upload",
            title=f"Document uploaded: {doc.title}",
            description=f"Uploaded by {uploader_email}",
            timestamp=doc.created_at,
            user_name=uploader_email
        ))
    
    # Recent questions
    recent_questions_result = await db.execute(
        select(Question, User.email)
        .join(User, Question.user_id == User.id)
        .where(Question.client_id == client_id)
        .order_by(desc(Question.created_at))
        .limit(5)
    )
    for question, user_email in recent_questions_result.all():
        question_preview = question.question_text[:50] + "..." if len(question.question_text) > 50 else question.question_text
        recent_activities.append(RecentActivity(
            type="question",
            title=f"Question asked: {question_preview}",
            description=f"Asked by {user_email}",
            timestamp=question.created_at,
            user_name=user_email
        ))
    
    # Sort by timestamp and take last 10
    recent_activities.sort(key=lambda x: x.timestamp, reverse=True)
    recent_activities = recent_activities[:10]
    
    # Document upload trends (last 30 days)
    upload_trends_result = await db.execute(
        select(
            func.date(Document.created_at).label("date"),
            func.count(Document.id).label("count")
        )
        .where(
            and_(
                Document.client_id == client_id,
                Document.created_at >= thirty_days_ago,
                Document.is_deleted == False
            )
        )
        .group_by(func.date(Document.created_at))
        .order_by("date")
    )
    upload_trends_data = upload_trends_result.all()
    document_upload_trends = [
        TimeseriesData(date=str(row.date), count=row.count)
        for row in upload_trends_data
    ]
    
    return DashboardSummary(
        total_documents=total_documents,
        total_active_users=total_active_users,
        questions_last_30_days=questions_last_30_days,
        top_10_queried_documents=top_documents,
        questions_timeseries=timeseries,
        processing_documents=processing_documents,
        document_status_breakdown=status_breakdown,
        recent_activities=recent_activities,
        document_upload_trends=document_upload_trends
    )


@router.get("/superadmin/dashboard", response_model=DashboardSummary)
async def get_superadmin_dashboard(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_super_admin)
):
    """Get super admin dashboard with global platform stats."""
    # Total documents across all clients
    doc_count_result = await db.execute(
        select(func.count(Document.id))
    )
    total_documents = doc_count_result.scalar() or 0
    
    # Total active users across all clients
    user_count_result = await db.execute(
        select(func.count(User.id)).where(User.is_active == True)
    )
    total_active_users = user_count_result.scalar() or 0
    
    # Questions last 30 days across all clients
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    questions_count_result = await db.execute(
        select(func.count(Question.id)).where(
            Question.created_at >= thirty_days_ago
        )
    )
    questions_last_30_days = questions_count_result.scalar() or 0
    
    # Top 10 queried documents across all clients
    top_docs_result = await db.execute(
        select(
            QuestionSource.document_id,
            func.count(QuestionSource.id).label("question_count")
        )
        .group_by(QuestionSource.document_id)
        .order_by(desc("question_count"))
        .limit(10)
    )
    top_docs_data = top_docs_result.all()
    
    top_documents = []
    for doc_id, count in top_docs_data:
        doc_result = await db.execute(
            select(Document).where(Document.id == doc_id)
        )
        doc = doc_result.scalar_one_or_none()
        if doc:
            top_documents.append(TopDocument(
                document_id=doc_id,
                document_title=doc.title,
                question_count=count
            ))
    
    # Timeseries: questions per day (last 30 days) across all clients
    timeseries_result = await db.execute(
        select(
            func.date(Question.created_at).label("date"),
            func.count(Question.id).label("count")
        )
        .where(Question.created_at >= thirty_days_ago)
        .group_by(func.date(Question.created_at))
        .order_by("date")
    )
    timeseries_data = timeseries_result.all()
    
    timeseries = [
        TimeseriesData(date=str(row.date), count=row.count)
        for row in timeseries_data
    ]
    
    # Processing documents count
    processing_count_result = await db.execute(
        select(func.count(Document.id)).where(
            Document.status == DocumentStatus.PROCESSING
        )
    )
    processing_documents = processing_count_result.scalar() or 0
    
    # Document status breakdown
    status_breakdown_result = await db.execute(
        select(
            Document.status,
            func.count(Document.id).label("count")
        )
        .where(Document.is_deleted == False)
        .group_by(Document.status)
    )
    status_data = status_breakdown_result.all()
    status_breakdown = DocumentStatusBreakdown(ready=0, processing=0, error=0)
    for status, count in status_data:
        if status == DocumentStatus.READY:
            status_breakdown.ready = count
        elif status == DocumentStatus.PROCESSING:
            status_breakdown.processing = count
        elif status == DocumentStatus.ERROR:
            status_breakdown.error = count
    
    # Recent activities (last 10)
    recent_activities = []
    
    # Recent document uploads
    recent_docs_result = await db.execute(
        select(Document, User.email)
        .join(User, Document.uploader_id == User.id)
        .where(Document.is_deleted == False)
        .order_by(desc(Document.created_at))
        .limit(5)
    )
    for doc, uploader_email in recent_docs_result.all():
        recent_activities.append(RecentActivity(
            type="document_upload",
            title=f"Document uploaded: {doc.title}",
            description=f"Uploaded by {uploader_email}",
            timestamp=doc.created_at,
            user_name=uploader_email
        ))
    
    # Recent questions
    recent_questions_result = await db.execute(
        select(Question, User.email)
        .join(User, Question.user_id == User.id)
        .order_by(desc(Question.created_at))
        .limit(5)
    )
    for question, user_email in recent_questions_result.all():
        question_preview = question.question_text[:50] + "..." if len(question.question_text) > 50 else question.question_text
        recent_activities.append(RecentActivity(
            type="question",
            title=f"Question asked: {question_preview}",
            description=f"Asked by {user_email}",
            timestamp=question.created_at,
            user_name=user_email
        ))
    
    # Sort by timestamp and take last 10
    recent_activities.sort(key=lambda x: x.timestamp, reverse=True)
    recent_activities = recent_activities[:10]
    
    # Document upload trends (last 30 days)
    upload_trends_result = await db.execute(
        select(
            func.date(Document.created_at).label("date"),
            func.count(Document.id).label("count")
        )
        .where(
            and_(
                Document.created_at >= thirty_days_ago,
                Document.is_deleted == False
            )
        )
        .group_by(func.date(Document.created_at))
        .order_by("date")
    )
    upload_trends_data = upload_trends_result.all()
    document_upload_trends = [
        TimeseriesData(date=str(row.date), count=row.count)
        for row in upload_trends_data
    ]
    
    return DashboardSummary(
        total_documents=total_documents,
        total_active_users=total_active_users,
        questions_last_30_days=questions_last_30_days,
        top_10_queried_documents=top_documents,
        questions_timeseries=timeseries,
        processing_documents=processing_documents,
        document_status_breakdown=status_breakdown,
        recent_activities=recent_activities,
        document_upload_trends=document_upload_trends
    )


@router.get("/superadmin/clients", response_model=ClientStatsList)
async def get_superadmin_clients(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_super_admin)
):
    """Get super admin dashboard with all clients and stats."""
    # Get all clients
    clients_result = await db.execute(select(Client))
    clients = clients_result.scalars().all()
    
    client_stats = []
    for client in clients:
        # Documents count
        doc_count_result = await db.execute(
            select(func.count(Document.id)).where(Document.client_id == client.id)
        )
        documents_count = doc_count_result.scalar() or 0
        
        # Questions count
        questions_count_result = await db.execute(
            select(func.count(Question.id)).where(Question.client_id == client.id)
        )
        questions_count = questions_count_result.scalar() or 0
        
        # Active users
        users_count_result = await db.execute(
            select(func.count(User.id)).where(
                and_(
                    User.client_id == client.id,
                    User.is_active == True
                )
            )
        )
        active_users = users_count_result.scalar() or 0
        
        client_stats.append(ClientStats(
            client_id=client.id,
            client_name=client.name,
            documents_count=documents_count,
            questions_count=questions_count,
            active_users=active_users,
            status=client.status.value,
            created_at=client.created_at
        ))
    
    return ClientStatsList(
        clients=client_stats,
        total=len(client_stats)
    )

