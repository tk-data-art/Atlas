from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class PortfolioCreate(BaseModel):
    name: str
    description: Optional[str] = None


class PortfolioUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None


class PortfolioOut(BaseModel):
    id: str
    user_id: str
    name: str
    description: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class PortfolioCompanyOut(BaseModel):
    id: str
    portfolio_id: str
    company_id: str
    added_at: datetime
    notes: Optional[str]

    class Config:
        from_attributes = True
