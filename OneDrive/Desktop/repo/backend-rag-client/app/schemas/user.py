from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
from app.models.user import UserRole
import uuid


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    role: UserRole
    client_id: Optional[uuid.UUID] = None


class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    role: Optional[UserRole] = None
    client_id: Optional[uuid.UUID] = None
    is_active: Optional[bool] = None


class UserResponse(BaseModel):
    id: uuid.UUID
    email: str
    role: UserRole
    client_id: Optional[uuid.UUID]
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

