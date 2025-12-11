from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import uuid


class QuestionRequest(BaseModel):
    question: str


class SourceResponse(BaseModel):
    document_id: uuid.UUID
    document_title: Optional[str] = None
    snippet: str
    score: Optional[float] = None


class QuestionResponse(BaseModel):
    answer: str
    sources: List[SourceResponse]


class QuestionHistoryItem(BaseModel):
    id: str
    question_text: str
    answer_text: str
    sources_count: int
    created_at: datetime
    
    class Config:
        from_attributes = True


class QuestionHistoryResponse(BaseModel):
    items: List[QuestionHistoryItem]
    total: int
    page: int
    page_size: int
