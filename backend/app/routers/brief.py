from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from jose import jwt

from app.database import get_db
from app.models import User
from app.middleware.auth import SECRET_KEY, ALGORITHM
from app.services.brief import build_brief
from app.schemas.brief import BriefResponse

security = HTTPBearer()
router = APIRouter(prefix="/brief", tags=["brief"])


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


@router.get("/today", response_model=dict)
async def get_today_brief(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    data = build_brief(current_user.id, db)
    return data
