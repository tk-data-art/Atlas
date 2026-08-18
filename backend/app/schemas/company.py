from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class CompanyOut(BaseModel):
    id: str
    symbol: str
    name: str
    exchange: str
    sector: Optional[str]
    isin: Optional[str]
    description: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CompanyTimelineEventOut(BaseModel):
    id: str
    company_id: str
    event_date: datetime
    event_type: str
    title: str
    description: Optional[str]
    impact_summary: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
