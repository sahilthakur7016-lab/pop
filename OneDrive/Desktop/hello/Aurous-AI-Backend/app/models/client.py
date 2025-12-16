from sqlalchemy import Column, String, DateTime, Enum as SQLEnum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
import enum
from app.database import Base


class ClientStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    SUSPENDED = "SUSPENDED"
    INACTIVE = "INACTIVE"


class ClientPlan(str, enum.Enum):
    FREE = "FREE"
    BASIC = "BASIC"
    PREMIUM = "PREMIUM"
    ENTERPRISE = "ENTERPRISE"


class Client(Base):
    __tablename__ = "clients"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    logo_url = Column(String(512), nullable=True)
    plan = Column(SQLEnum(ClientPlan), nullable=False, default=ClientPlan.FREE)
    status = Column(SQLEnum(ClientStatus), nullable=False, default=ClientStatus.ACTIVE)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Limits (stored as JSON in a text field or separate columns)
    document_limit = Column(String(50), nullable=True)  # e.g., "1000" or "unlimited"
    user_limit = Column(String(50), nullable=True)
    questions_per_month_limit = Column(String(50), nullable=True)

