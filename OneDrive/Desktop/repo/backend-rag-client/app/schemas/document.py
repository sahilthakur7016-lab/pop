from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.models.document import DocumentStatus
import uuid


class DocumentUpload(BaseModel):
    title: str
    department: Optional[str] = None
    tags: Optional[str] = None  # Comma-separated or JSON


class DocumentCreate(BaseModel):
    title: str
    department: Optional[str] = None
    tags: Optional[str] = None


class DocumentResponse(BaseModel):
    id: uuid.UUID
    client_id: uuid.UUID
    uploader_id: uuid.UUID
    title: str
    file_path: str
    department: Optional[str]
    tags: Optional[str]
    status: DocumentStatus
    error_message: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True


class DocumentListResponse(BaseModel):
    items: List[DocumentResponse]
    total: int
    page: int
    page_size: int

