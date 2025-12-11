from pydantic import BaseModel
from typing import List, Optional, Dict
from datetime import datetime
import uuid


class TopDocument(BaseModel):
    document_id: uuid.UUID
    document_title: str
    question_count: int


class TimeseriesData(BaseModel):
    date: str
    count: int


class DashboardSummary(BaseModel):
    total_documents: int
    total_active_users: int
    questions_last_30_days: int
    top_10_queried_documents: List[TopDocument]
    questions_timeseries: List[TimeseriesData]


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

