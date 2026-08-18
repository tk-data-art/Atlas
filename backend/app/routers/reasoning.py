from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import JSONResponse
from typing import Optional
from sqlalchemy.orm import Session
from jose import jwt

from app.database import get_db
from app.models import User, Company, Evidence, ReasoningSession, Doctrine
from app.middleware.auth import SECRET_KEY, ALGORITHM
from app.services.adel import deliberate

security = HTTPBearer()

router = APIRouter(prefix="/reasoning", tags=["reasoning"])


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


@router.get("/sessions")
async def list_sessions(
    company_id: Optional[str] = None,
    status: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(ReasoningSession)
    if company_id:
        query = query.filter(ReasoningSession.company_id == company_id)
    if status:
        query = query.filter(ReasoningSession.status == status)
    return query.order_by(ReasoningSession.created_at.desc()).all()


@router.get("/sessions/{id}")
async def get_session(id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    session = db.query(ReasoningSession).filter(ReasoningSession.id == id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session


@router.get("/doctrine")
async def list_doctrine(
    category: Optional[str] = None,
    is_active: Optional[bool] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Doctrine)
    if category:
        query = query.filter(Doctrine.category == category)
    if is_active is not None:
        query = query.filter(Doctrine.is_active == is_active)
    return query.order_by(Doctrine.category).all()


@router.get("/doctrine/categories")
async def get_doctrine_categories(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    categories = db.query(Doctrine.category).distinct().all()
    return {"categories": sorted([c[0] for c in categories])}


@router.get("/doctrine/{id}")
async def get_doctrine(id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doctrine = db.query(Doctrine).filter(Doctrine.id == id).first()
    if not doctrine:
        raise HTTPException(status_code=404, detail="Doctrine not found")
    return doctrine


# --- ADEL Deliberation Endpoint ---

@router.post("/deliberate/{symbol}")
async def trigger_deliberation(
    symbol: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    company = db.query(Company).filter(Company.symbol == symbol.upper()).first()
    if not company:
        raise HTTPException(status_code=404, detail=f"Company '{symbol}' not found")

    evidence_count = db.query(Evidence).filter(
        Evidence.company_id == company.id,
        Evidence.status == "verified"
    ).count()

    if evidence_count == 0:
        raise HTTPException(
            status_code=422,
            detail=f"No verified evidence for {symbol}. Add and verify evidence before deliberation.",
        )

    try:
        result = deliberate(
            company_id=company.id,
            company_symbol=company.symbol,
            company_name=company.name,
            sector=company.sector or "",
            exchange=company.exchange or "NSE",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"ADEL deliberation failed: {str(e)}")

    return JSONResponse(content={
        "company": {
            "id": company.id,
            "symbol": company.symbol,
            "name": company.name,
            "sector": company.sector,
            "exchange": company.exchange,
        },
        "session": result["session"],
        "answers": {
            "what_changed": result["session"]["what_changed"],
            "why_it_matters": result["session"]["why_it_matters"],
            "should_act": result["session"]["should_act"],
            "watch_next": result["session"]["watch_next"],
            "thesis_intact": result["session"]["thesis_intact"],
        },
        "confidence": result["session"]["confidence"],
        "evidence_count": result["evidence_count"],
        "doctrine_count": result["doctrine_count"],
    })


@router.get("/latest/{symbol}")
async def get_latest_reasoning(
    symbol: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    company = db.query(Company).filter(Company.symbol == symbol.upper()).first()
    if not company:
        raise HTTPException(status_code=404, detail=f"Company '{symbol}' not found")

    session = db.query(ReasoningSession).filter(
        ReasoningSession.company_id == company.id,
        ReasoningSession.status == "published",
    ).order_by(ReasoningSession.created_at.desc()).first()

    if not session:
        return {"session": None, "answers": None}

    return {
        "session": {
            "id": session.id,
            "company_id": session.company_id,
            "model_version": session.model_version,
            "confidence": session.confidence,
            "created_at": session.created_at.isoformat() if session.created_at else None,
        },
        "answers": {
            "what_changed": session.what_changed,
            "why_it_matters": session.why_it_matters,
            "should_act": session.should_act,
            "watch_next": session.watch_next,
            "thesis_intact": session.thesis_intact,
        },
        "confidence": session.confidence,
    }