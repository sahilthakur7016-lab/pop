from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.client import ClientStatus, ClientPlan
import uuid


class ClientCreate(BaseModel):
    name: str
    logo_url: Optional[str] = None
    plan: ClientPlan = ClientPlan.BASIC
    document_limit: Optional[int] = None
    user_limit: Optional[int] = None
    questions_per_month_limit: Optional[int] = None


class ClientUpdate(BaseModel):
    name: Optional[str] = None
    logo_url: Optional[str] = None
    plan: Optional[ClientPlan] = None
    status: Optional[ClientStatus] = None
    document_limit: Optional[int] = None
    user_limit: Optional[int] = None
    questions_per_month_limit: Optional[int] = None


class ClientResponse(BaseModel):
    id: uuid.UUID
    name: str
    logo_url: Optional[str]
    plan: ClientPlan
    status: ClientStatus
    document_limit: Optional[int]
    user_limit: Optional[int]
    questions_per_month_limit: Optional[int]
    created_at: datetime
    
    class Config:
        from_attributes = True

