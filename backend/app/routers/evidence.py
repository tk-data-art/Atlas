from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import List, Optional
from sqlalchemy.orm import Session
from datetime import date
from jose import jwt

from app.database import get_db
from app.models import User, Evidence
from app.middleware.auth import SECRET_KEY, ALGORITHM

security = HTTPBearer()

router = APIRouter(prefix="/evidence", tags=["evidence"])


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
async def list_evidence(
    company_id: Optional[str] = None,
    status: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Evidence)
    if company_id:
        query = query.filter(Evidence.company_id == company_id)
    if status:
        query = query.filter(Evidence.status == status)
    return query.order_by(Evidence.document_date.desc()).all()


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_evidence(body: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    evidence = Evidence(
        company_id=body["company_id"],
        source_type=body["source_type"],
        source_name=body["source_name"],
        source_url=body.get("source_url"),
        document_type=body["document_type"],
        document_date=body["document_date"],
        title=body["title"],
        raw_content=body.get("raw_content"),
        confidence=body.get("confidence", "medium"),
        jurisdiction=body.get("jurisdiction", "India"),
        tags=body.get("tags", []),
        status="pending",
        version=1,
    )
    db.add(evidence)
    db.commit()
    db.refresh(evidence)
    return evidence


@router.get("/{id}")
async def get_evidence(id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    evidence = db.query(Evidence).filter(Evidence.id == id).first()
    if not evidence:
        raise HTTPException(status_code=404, detail="Evidence not found")
    return evidence


@router.put("/{id}")
async def update_evidence(id: str, body: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    evidence = db.query(Evidence).filter(Evidence.id == id).first()
    if not evidence:
        raise HTTPException(status_code=404, detail="Evidence not found")

    for key, value in body.items():
        if key in ("company_id", "source_type", "source_name", "source_url", "document_type",
                    "document_date", "title", "raw_content", "confidence", "jurisdiction", "tags"):
            setattr(evidence, key, value)

    if body.get("status") == "verified":
        evidence.verified_at = datetime.utcnow()
        evidence.status = "verified"

    db.commit()
    db.refresh(evidence)
    return evidence


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_evidence(id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    evidence = db.query(Evidence).filter(Evidence.id == id).first()
    if not evidence:
        raise HTTPException(status_code=404, detail="Evidence not found")
    db.delete(evidence)
    db.commit()
    return None


@router.get("/{id}/versions")
async def get_evidence_versions(id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Evidence).filter(Evidence.parent_evidence_id == id).order_by(Evidence.version).all()
