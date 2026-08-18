from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import List, Optional
from sqlalchemy.orm import Session
from jose import jwt

from app.database import get_db
from app.models import User, Watchpoint, AttentionState, AttentionStateHistory, ReasoningSession
from app.middleware.auth import SECRET_KEY, ALGORITHM

security = HTTPBearer()

router = APIRouter(prefix="/watchpoints", tags=["watchpoints"])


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


# --- Watchpoints ---

@router.get("")
async def list_watchpoints(
    company_id: Optional[str] = None,
    is_active: Optional[bool] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Watchpoint)
    if company_id:
        query = query.filter(Watchpoint.company_id == company_id)
    if is_active is not None:
        query = query.filter(Watchpoint.is_active == is_active)
    return query.order_by(Watchpoint.priority).all()


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_watchpoint(body: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    watchpoint = Watchpoint(**body)
    db.add(watchpoint)
    db.commit()
    db.refresh(watchpoint)
    return watchpoint


@router.get("/{id}")
async def get_watchpoint(id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    watchpoint = db.query(Watchpoint).filter(Watchpoint.id == id).first()
    if not watchpoint:
        raise HTTPException(status_code=404, detail="Watchpoint not found")
    return watchpoint


@router.put("/{id}")
async def update_watchpoint(id: str, body: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    watchpoint = db.query(Watchpoint).filter(Watchpoint.id == id).first()
    if not watchpoint:
        raise HTTPException(status_code=404, detail="Watchpoint not found")

    for key, value in body.items():
        if key in ("description", "category", "frequency", "threshold", "priority", "is_active"):
            setattr(watchpoint, key, value)

    db.commit()
    db.refresh(watchpoint)
    return watchpoint


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_watchpoint(id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    watchpoint = db.query(Watchpoint).filter(Watchpoint.id == id).first()
    if not watchpoint:
        raise HTTPException(status_code=404, detail="Watchpoint not found")
    db.delete(watchpoint)
    db.commit()
    return None


# --- Attention States ---

@router.get("/attention/{company_id}")
async def get_attention_state(company_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    state = db.query(AttentionState).filter(AttentionState.company_id == company_id).first()
    return state


@router.post("/attention", status_code=status.HTTP_201_CREATED)
async def create_attention_state(body: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    company_id = body["company_id"]
    existing = db.query(AttentionState).filter(AttentionState.company_id == company_id).first()

    new_state = body["state"]

    if existing and existing.state != new_state:
        history = AttentionStateHistory(
            company_id=company_id,
            from_state=existing.state,
            to_state=new_state,
            reasoning_session_id=body.get("reasoning_session_id"),
        )
        db.add(history)

    if existing:
        for key in ("state", "rationale", "reasoning_session_id"):
            if key in body:
                setattr(existing, key, body[key])
        db.commit()
        db.refresh(existing)
        return existing
    else:
        attention = AttentionState(
            company_id=company_id,
            reasoning_session_id=body.get("reasoning_session_id"),
            state=new_state,
            rationale=body.get("rationale", ""),
        )
        db.add(attention)
        db.commit()
        db.refresh(attention)
        return attention


@router.get("/attention/history/{company_id}")
async def get_attention_history(company_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(AttentionStateHistory).filter(
        AttentionStateHistory.company_id == company_id
    ).order_by(AttentionStateHistory.triggered_at.desc()).all()
