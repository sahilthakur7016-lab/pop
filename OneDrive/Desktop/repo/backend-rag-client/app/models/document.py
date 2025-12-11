from sqlalchemy import Column, String, Text, DateTime, Boolean, ForeignKey, Enum as SQLEnum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum
from app.database import Base


class DocumentStatus(str, enum.Enum):
    PROCESSING = "PROCESSING"
    READY = "READY"
    ERROR = "ERROR"


class Document(Base):
    __tablename__ = "documents"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    client_id = Column(UUID(as_uuid=True), ForeignKey("clients.id"), nullable=False, index=True)
    uploader_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    title = Column(String(512), nullable=False)
    file_path = Column(String(1024), nullable=False)  # S3 path
    department = Column(String(255), nullable=True)
    tags = Column(Text, nullable=True)  # JSON array or comma-separated
    status = Column(SQLEnum(DocumentStatus), nullable=False, default=DocumentStatus.PROCESSING)
    error_message = Column(Text, nullable=True)
    is_deleted = Column(Boolean, default=False, nullable=False, index=True)  # Soft delete flag
    deleted_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    client = relationship("Client", backref="documents")
    uploader = relationship("User", backref="uploaded_documents")

