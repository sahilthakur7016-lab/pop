from pydantic import BaseModel
from typing import List, Optional, Dict
from datetime import datetime
import uuid
from app.models.document import DocumentStatus


class TopDocument(BaseModel):
    document_id: uuid.UUID
    document_title: str
    question_count: int


class TimeseriesData(BaseModel):
    date: str
    count: int


class RecentActivity(BaseModel):
    type: str  # "document_upload", "question", "user_login"
    title: str
    description: str
    timestamp: datetime
    user_name: Optional[str] = None

class DocumentStatusBreakdown(BaseModel):
    ready: int
    processing: int
    error: int

class DashboardSummary(BaseModel):
    total_documents: int
    total_active_users: int
    questions_last_30_days: int
    top_10_queried_documents: List[TopDocument]
    questions_timeseries: List[TimeseriesData]
    processing_documents: int = 0
    document_status_breakdown: Optional[DocumentStatusBreakdown] = None
    recent_activities: Optional[List[RecentActivity]] = None
    document_upload_trends: Optional[List[TimeseriesData]] = None


class ClientStats(BaseModel):
    client_id: uuid.UUID
    client_name: str
    documents_count: int
    questions_count: int
    active_users: int
    status: str
    created_at: datetime


class ClientStatsList(BaseModel):
    clients: List[ClientStats]
    total: int

