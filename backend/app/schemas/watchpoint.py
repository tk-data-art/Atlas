from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Any, List


class WatchpointCreate(BaseModel):
    company_id: str
    description: str
    category: str
    frequency: Optional[str] = None
    threshold: Optional[Any] = None
    priority: int = 3
    is_active: bool = True


class WatchpointUpdate(BaseModel):
    description: Optional[str] = None
    category: Optional[str] = None
    frequency: Optional[str] = None
    threshold: Optional[Any] = None
    priority: Optional[int] = None
    is_active: Optional[bool] = None


class WatchpointOut(BaseModel):
    id: str
    company_id: str
    reasoning_session_id: Optional[str]
    description: str
    category: str
    frequency: Optional[str]
    threshold: Optional[Any]
    priority: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class AttentionStateCreate(BaseModel):
    company_id: str
    reasoning_session_id: str
    state: str
    rationale: str


class AttentionStateUpdate(BaseModel):
    state: str
    rationale: str


class AttentionStateOut(BaseModel):
    id: str
    company_id: str
    reasoning_session_id: str
    state: str
    rationale: str
    triggered_at: datetime

    class Config:
        from_attributes = True


class AttentionStateHistoryOut(BaseModel):
    id: str
    company_id: str
    from_state: Optional[str]
    to_state: str
    reasoning_session_id: str
    triggered_at: datetime

    class Config:
        from_attributes = True
