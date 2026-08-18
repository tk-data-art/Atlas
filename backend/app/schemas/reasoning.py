from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List, Any


class ReasoningSessionCreate(BaseModel):
    company_id: str
    evidence_ids: List[str]
    doctrine_versions: List[str]
    what_changed: str
    why_it_matters: str
    should_act: str
    watch_next: str
    thesis_intact: str
    confidence: str
    model_version: str = "1.0.0"
    status: str = "draft"


class ReasoningSessionUpdate(BaseModel):
    what_changed: Optional[str] = None
    why_it_matters: Optional[str] = None
    should_act: Optional[str] = None
    watch_next: Optional[str] = None
    thesis_intact: Optional[str] = None
    confidence: Optional[str] = None
    status: Optional[str] = None


class ReasoningSessionOut(BaseModel):
    id: str
    company_id: str
    triggered_by: Optional[str]
    evidence_ids: List[str]
    doctrine_versions: List[str]
    what_changed: str
    why_it_matters: str
    should_act: str
    watch_next: str
    thesis_intact: str
    confidence: str
    model_version: str
    status: str
    published_at: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class DoctrineOut(BaseModel):
    id: str
    category: str
    title: str
    content: str
    version: str
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
