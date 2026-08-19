from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import List, Optional
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from jose import jwt
from sqlalchemy import func

from app.database import get_db
from app.models import User, Portfolio, PortfolioCompany, Company, AttentionState, ReasoningSession, Watchpoint, Evidence, CompanyTimelineEvent, PriceHistory
from app.middleware.auth import SECRET_KEY, ALGORITHM

security = HTTPBearer()

router = APIRouter(prefix="/portfolios", tags=["portfolios"])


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
async def list_portfolios(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Portfolio).filter(Portfolio.user_id == current_user.id).order_by(Portfolio.created_at.desc()).all()


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_portfolio(body: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    portfolio = Portfolio(
        user_id=current_user.id,
        name=body["name"],
        description=body.get("description"),
    )
    db.add(portfolio)
    db.commit()
    db.refresh(portfolio)
    return portfolio


@router.get("/{id}")
async def get_portfolio(id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    portfolio = db.query(Portfolio).filter(Portfolio.id == id, Portfolio.user_id == current_user.id).first()
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")
    return portfolio


@router.put("/{id}")
async def update_portfolio(id: str, body: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    portfolio = db.query(Portfolio).filter(Portfolio.id == id, Portfolio.user_id == current_user.id).first()
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")

    for key in ("name", "description"):
        if key in body:
            setattr(portfolio, key, body[key])

    db.commit()
    db.refresh(portfolio)
    return portfolio


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_portfolio(id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    portfolio = db.query(Portfolio).filter(Portfolio.id == id, Portfolio.user_id == current_user.id).first()
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")
    db.delete(portfolio)
    db.commit()
    return None


@router.get("/{id}/companies")
async def list_portfolio_companies(id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    portfolio = db.query(Portfolio).filter(Portfolio.id == id, Portfolio.user_id == current_user.id).first()
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")

    return db.query(PortfolioCompany).filter(PortfolioCompany.portfolio_id == id).all()


@router.post("/{id}/companies", status_code=status.HTTP_201_CREATED)
async def add_company_to_portfolio(id: str, body: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    portfolio = db.query(Portfolio).filter(Portfolio.id == id, Portfolio.user_id == current_user.id).first()
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")

    link = PortfolioCompany(portfolio_id=id, company_id=body["company_id"])
    db.add(link)
    db.commit()
    db.refresh(link)
    return link


@router.delete("/{id}/companies/{company_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_company_from_portfolio(id: str, company_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    portfolio = db.query(Portfolio).filter(Portfolio.id == id, Portfolio.user_id == current_user.id).first()
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")

    link = db.query(PortfolioCompany).filter(
        PortfolioCompany.portfolio_id == id,
        PortfolioCompany.company_id == company_id,
    ).first()
    if link:
        db.delete(link)
        db.commit()
    return None


# ── Portfolio detail with enriched position data ──

@router.get("/{id}/detail")
async def get_portfolio_detail(id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    portfolio = db.query(Portfolio).filter(Portfolio.id == id, Portfolio.user_id == current_user.id).first()
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")

    links = db.query(PortfolioCompany).filter(PortfolioCompany.portfolio_id == id).all()
    company_ids = [link.company_id for link in links]

    # Enrich with company data
    company_map = {c.id: c for c in db.query(Company).filter(Company.id.in_(company_ids)).all()}

    # Attention states
    attn_states = db.query(AttentionState).filter(AttentionState.company_id.in_(company_ids)).all()
    attn_map = {s.company_id: s for s in attn_states}

    # Latest reasoning sessions
    sessions = db.query(ReasoningSession).filter(
        ReasoningSession.company_id.in_(company_ids),
        ReasoningSession.status == "published",
    ).all()
    latest_session = {}
    for s in sessions:
        cid = s.company_id
        if cid not in latest_session or (s.created_at and (latest_session[cid].created_at or None) and s.created_at > latest_session[cid].created_at):
            latest_session[cid] = s

    # Active watchpoints count
    wp_counts = {}
    for cid in company_ids:
        wp_counts[cid] = db.query(Watchpoint).filter(
            Watchpoint.company_id == cid,
            Watchpoint.is_active == True,
        ).count()

    # Verified evidence count
    ev_counts = {}
    for cid in company_ids:
        ev_counts[cid] = db.query(Evidence).filter(
            Evidence.company_id == cid,
            Evidence.status == "verified",
        ).count()

    # Latest price data per company
    price_map = {}
    price_as_of = None
    for cid in company_ids:
        latest_price = db.query(PriceHistory).filter(
            PriceHistory.company_id == cid
        ).order_by(PriceHistory.recorded_at.desc()).first()
        if latest_price:
            price_map[cid] = {
                "price": latest_price.price,
                "change_pct": latest_price.change_pct,
                "pnl_pct": latest_price.pnl_pct,
                "recorded_at": latest_price.recorded_at.isoformat() if latest_price.recorded_at else None,
            }
            ts = latest_price.recorded_at
            if ts and (price_as_of is None or ts > price_as_of):
                price_as_of = ts

    # Build positions
    positions = []
    total_market_value = 0.0
    total_cost_basis = 0.0

    for link in links:
        cid = link.company_id
        company = company_map.get(cid)
        if not company:
            continue

        attn = attn_map.get(cid)
        session = latest_session.get(cid)
        price = price_map.get(cid)

        # Derive bearing from attention state
        state = attn.state if attn else "clear"
        bearing_map = {
            "clear": "Ignore",
            "monitor": "Monitor",
            "review": "Review",
            "reassess": "Reassess",
            "ignore": "Ignore",
        }

        # Thesis signal from latest session
        thesis_signal = session.what_changed[:80] + "…" if session and session.what_changed else "No assessment yet"

        # Compute unrealized P&L from buy_price vs current price
        computed_pnl_pct = None
        market_value = None
        cost_basis = None
        if price and price["price"] and link.buy_price and link.quantity:
            current = float(price["price"])
            qty = float(link.quantity)
            bp = float(link.buy_price)
            cost_basis = round(bp * qty, 2)
            market_value = round(current * qty, 2)
            if bp > 0:
                computed_pnl_pct = f"{((current - bp) / bp) * 100:+.1f}%"
            total_market_value += market_value
            total_cost_basis += cost_basis
        elif price and price["price"] and link.quantity:
            market_value = round(float(price["price"]) * float(link.quantity), 2)
            total_market_value += market_value

        positions.append({
            "company_id": cid,
            "company_symbol": company.symbol,
            "company_name": company.name,
            "sector": company.sector,
            "attention_state": state,
            "attention_rationale": attn.rationale if attn else None,
            "latest_confidence": session.confidence if session else None,
            "latest_session_date": session.created_at.isoformat() if session and session.created_at else None,
            "watchpoints_active": wp_counts.get(cid, 0),
            "evidence_verified": ev_counts.get(cid, 0),
            "thesis_intact_summary": session.thesis_intact if session else None,
            "bearing": bearing_map.get(state, "Monitor"),
            "thesis_signal": thesis_signal,
            "added_at": link.added_at.isoformat() if link.added_at else None,
            "price": price["price"] if price else None,
            "change_pct": price["change_pct"] if price else None,
            "pnl_pct": computed_pnl_pct or (price["pnl_pct"] if price else None),
            "buy_price": link.buy_price,
            "quantity": link.quantity,
            "market_value": market_value,
            "cost_basis": cost_basis,
            "price_as_of": price["recorded_at"] if price else None,
        })

    # Sort by bearing priority (template order: review > reassess > monitor > ignore)
    bearing_order = {"review": 0, "reassess": 1, "monitor": 2, "ignore": 3, "clear": 3}
    positions.sort(key=lambda p: bearing_order.get(p["bearing"], 2))

    # Attention counts for portfolio band
    attn_counts = {"intact": 0, "ignore": 0, "monitor": 0, "review": 0, "reassess": 0}
    for p in positions:
        s = p["attention_state"]
        if s in attn_counts:
            attn_counts[s] += 1
        else:
            attn_counts["ignore"] += 1

    # Portfolio thesis (derived from states)
    needs_review = sum(1 for p in positions if p["attention_state"] in ("review", "reassess"))
    total = len(positions)
    if needs_review == 0:
        thesis_state = "intact"
    elif needs_review <= total / 3:
        thesis_state = "monitor"
    else:
        thesis_state = "review"

    # Portfolio totals
    portfolio_pnl_pct = None
    if total_cost_basis > 0:
        portfolio_pnl_pct = f"{((total_market_value - total_cost_basis) / total_cost_basis) * 100:+.1f}%"

    # Decision trail KPIs
    change_count = sum(1 for p in positions if p["attention_state"] in ("review", "reassess"))
    risk_count = sum(1 for p in positions if p["attention_state"] == "reassess")

    return {
        "portfolio": {
            "id": portfolio.id,
            "name": portfolio.name,
            "description": portfolio.description,
            "created_at": portfolio.created_at.isoformat(),
        },
        "positions": positions,
        "portfolio_thesis": thesis_state,
        "attention_counts": attn_counts,
        "attention_total": total,
        "attention_need_review": needs_review,
        "portfolio_value": {
            "total_market_value": round(total_market_value, 2),
            "total_cost_basis": round(total_cost_basis, 2),
            "pnl_pct": portfolio_pnl_pct,
            "price_as_of": price_as_of.isoformat() if price_as_of else None,
        },
        "decision_trail": {
            "changed": f"{change_count} position{'s' if change_count != 1 else ''}",
            "risks": f"{risk_count} thesis risk{'s' if risk_count != 1 else ''}",
            "next": "Defined triggers",
        },
    }
