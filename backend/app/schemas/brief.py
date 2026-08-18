from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Any, List


class BriefKPI(BaseModel):
    label: str
    value: str
    change: Optional[str] = None
    state: str  # "normal" | "warning" | "action"


class ChangeItem(BaseModel):
    company_symbol: str
    company_name: str
    headline: str
    detail: str
    event_type: str
    event_date: str
    attention_state: Optional[str] = None
    action_required: bool


class WatchTimelineItem(BaseModel):
    id: str
    company_symbol: str
    company_name: str
    description: str
    category: str
    frequency: Optional[str] = None
    priority: int
    is_active: bool
    triggered_at: Optional[str] = None


class PositionSnapshot(BaseModel):
    company_id: str
    company_symbol: str
    company_name: str
    sector: Optional[str]
    attention_state: Optional[str]
    attention_rationale: Optional[str]
    latest_confidence: Optional[str]
    latest_session_date: Optional[str]
    watchpoints_active: int
    evidence_verified: int
    thesis_intact_summary: Optional[str] = None


class BriefResponse(BaseModel):
    date: str
    generated_at: datetime
    verdict: str
    verdict_detail: str
    kpis: List[BriefKPI]
    changes: List[ChangeItem]
    watch_timeline: List[WatchTimelineItem]
    at_a_glance: List[PositionSnapshot]

    class Config:
        from_attributes = True
