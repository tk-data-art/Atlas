from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import List, Optional
from sqlalchemy.orm import Session
from datetime import datetime
from jose import jwt

from app.database import get_db
from app.models import User, Company, Portfolio, PortfolioCompany, CompanyTimelineEvent
from app.middleware.auth import SECRET_KEY, ALGORITHM

security = HTTPBearer()

router = APIRouter(prefix="/companies", tags=["companies"])


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> User:
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


@router.get("")
async def list_companies(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Company).order_by(Company.name).all()


@router.get("/search")
async def search_companies(q: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    pattern = f"%{q}%"
    return db.query(Company).filter(
        (Company.symbol.ilike(pattern)) | (Company.name.ilike(pattern))
    ).limit(10).all()


@router.get("/{id}")
async def get_company(id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    company = db.query(Company).filter(Company.id == id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company


@router.get("/{id}/timeline")
async def get_company_timeline(id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(CompanyTimelineEvent).filter(
        CompanyTimelineEvent.company_id == id
    ).order_by(CompanyTimelineEvent.event_date.desc()).all()


# ── Composite profile endpoint ──
# One round-trip: company + published reasoning + attention + evidence + watchpoints + timeline

@router.get("/profile/{symbol}")
async def get_company_profile(
    symbol: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    from app.models import ReasoningSession, AttentionState, Evidence, Watchpoint

    company = db.query(Company).filter(Company.symbol == symbol.upper()).first()
    if not company:
        raise HTTPException(status_code=404, detail=f"Company '{symbol}' not found")

    session = (
        db.query(ReasoningSession)
        .filter(ReasoningSession.company_id == company.id, ReasoningSession.status == "published")
        .order_by(ReasoningSession.created_at.desc())
        .first()
    )

    attention = (
        db.query(AttentionState).filter(AttentionState.company_id == company.id).first()
    )

    evidence_list = (
        db.query(Evidence)
        .filter(Evidence.company_id == company.id, Evidence.status == "verified")
        .order_by(Evidence.document_date.desc())
        .all()
    )

    watchpoints = (
        db.query(Watchpoint)
        .filter(Watchpoint.company_id == company.id, Watchpoint.is_active == True)
        .order_by(Watchpoint.priority)
        .all()
    )

    # Collect evidence IDs from reasoning session for linkage
    evidence_ids_from_session = session.evidence_ids if session and session.evidence_ids else []

    timeline = (
        db.query(CompanyTimelineEvent)
        .filter(CompanyTimelineEvent.company_id == company.id)
        .order_by(CompanyTimelineEvent.event_date.desc())
        .limit(20)
        .all()
    )

    def iso(dt):
        return dt.isoformat() if dt else None

    def date_str(d):
        return d.isoformat() if d else None

    return {
        "company": {
            "id": company.id,
            "symbol": company.symbol,
            "name": company.name,
            "exchange": company.exchange,
            "sector": company.sector,
            "description": company.description,
            "created_at": iso(company.created_at),
            "updated_at": iso(company.updated_at),
        },
        "reasoning": {
            "session_id": session.id if session else None,
            "model_version": session.model_version if session else None,
            "confidence": session.confidence if session else None,
            "published_at": iso(session.published_at) if session else None,
            "created_at": iso(session.created_at) if session else None,
            "answers": {
                "what_changed": session.what_changed if session else None,
                "why_it_matters": session.why_it_matters if session else None,
                "should_act": session.should_act if session else None,
                "watch_next": session.watch_next if session else None,
                "thesis_intact": session.thesis_intact if session else None,
            } if session else None,
        } if session else None,
        "attention": {
            "state": attention.state if attention else None,
            "rationale": attention.rationale if attention else None,
            "triggered_at": iso(attention.triggered_at) if attention else None,
        } if attention else None,
        "evidence": [
            {
                "id": e.id,
                "company_id": e.company_id,
                "source_type": e.source_type,
                "source_name": e.source_name,
                "source_url": e.source_url,
                "document_type": e.document_type,
                "document_date": date_str(e.document_date),
                "title": e.title,
                "raw_content": e.raw_content,
                "confidence": e.confidence,
                "status": e.status,
                "verified_at": iso(e.verified_at),
                "version": e.version,
                "jurisdiction": e.jurisdiction,
                "tags": e.tags,
                "created_at": iso(e.created_at),
                "updated_at": iso(e.updated_at),
            }
            for e in evidence_list
        ],
        "watchpoints": [
            {
                "id": wp.id,
                "company_id": wp.company_id,
                "description": wp.description,
                "category": wp.category,
                "frequency": wp.frequency,
                "threshold": wp.threshold,
                "priority": wp.priority,
                "is_active": wp.is_active,
                "created_at": iso(wp.created_at),
                "updated_at": iso(wp.updated_at),
                "evidence_ids": session.evidence_ids if session and wp.reasoning_session_id == session.id else (session.evidence_ids if session else []),
            }
            for wp in watchpoints
        ],
        "timeline": [
            {
                "id": t.id,
                "company_id": t.company_id,
                "event_date": date_str(t.event_date),
                "event_type": t.event_type,
                "title": t.title,
                "description": t.description,
                "impact_summary": t.impact_summary,
                "created_at": iso(t.created_at),
            }
            for t in timeline
        ],
        "derivation": {
            "evidence_count": len(evidence_list),
            "evidence_ids": [e.id for e in evidence_list],
            "watchpoint_count": len(watchpoints),
            "watchpoint_categories": list({wp.category for wp in watchpoints}),
            "decision_chain": [
                {
                    "step": "evidence_loaded",
                    "label": f"{len(evidence_list)} evidence items loaded",
                    "detail": f"Verified documents from {len(set(e.source_name for e in evidence_list))} sources",
                },
                {
                    "step": "deliberation",
                    "label": f"ADEL v{session.model_version if session else '?'} deliberated",
                    "detail": f"5 questions answered · confidence {session.confidence if session else '?'}",
                },
                {
                    "step": "attention_state",
                    "label": f"ADE → {attention.state if attention else 'unknown'}",
                    "detail": attention.rationale if attention else "No attention state",
                },
            ] if session else [],
            "confidence_score": session.confidence if session else None,
            "model_version": session.model_version if session else None,
        },
    }
