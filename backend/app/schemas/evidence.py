from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List, Any


class EvidenceCreate(BaseModel):
    company_id: str
    source_type: str
    source_name: str
    source_url: Optional[str] = None
    document_type: str
    document_date: str
    title: str
    raw_content: Optional[str] = None
    confidence: str = "medium"
    jurisdiction: str = "India"
    tags: Optional[List[str]] = None


class EvidenceUpdate(BaseModel):
    title: Optional[str] = None
    raw_content: Optional[str] = None
    confidence: Optional[str] = None
    status: Optional[str] = None
    tags: Optional[List[str]] = None


class EvidenceOut(BaseModel):
    id: str
    company_id: str
    source_type: str
    source_name: str
    source_url: Optional[str]
    document_type: str
    document_date: str
    title: str
    raw_content: Optional[str]
    confidence: str
    status: str
    verified_at: Optional[str]
    version: int
    parent_evidence_id: Optional[str]
    jurisdiction: str
    expires_at: Optional[str]
    tags: Optional[List[str]]
    metadata: Optional[Any]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class EvidenceVersionOut(BaseModel):
    id: str
    parent_evidence_id: str
    version: int
    title: str
    confidence: str
    status: str
    updated_at: datetime
    change_note: Optional[str]

    class Config:
        from_attributes = True
