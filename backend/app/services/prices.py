"""Live price ingestion service using yfinance for NSE stocks."""
from __future__ import annotations

import logging
import uuid
from datetime import datetime
from typing import Optional

import yfinance as yf

from app.database import SessionLocal
from app.models import Company, PriceHistory

logger = logging.getLogger(__name__)

NSE_SUFFIX = ".NS"


def fetch_price(symbol: str) -> Optional[dict]:
    ticker = yf.Ticker(f"{symbol}{NSE_SUFFIX}")
    info = ticker.info or {}
    price = info.get("currentPrice") or info.get("regularMarketPrice")
    prev = info.get("previousClose") or info.get("regularMarketPreviousClose")
    if price is None:
        return None
    change_pct = None
    if prev and prev > 0:
        change_pct = f"{((price - prev) / prev) * 100:+.1f}%"
    return {"price": round(price, 2), "change_pct": change_pct}


def ingest_prices(company_ids: list[str] | None = None) -> dict:
    db = SessionLocal()
    try:
        if company_ids:
            companies = db.query(Company).filter(Company.id.in_(company_ids)).all()
        else:
            companies = db.query(Company).all()

        results = {}
        for company in companies:
            try:
                data = fetch_price(company.symbol)
                if data is None:
                    logger.warning("No price data for %s (%s)", company.symbol, company.id)
                    results[company.id] = {"status": "failed", "reason": "no data"}
                    continue

                rec = PriceHistory(
                    company_id=company.id,
                    price=data["price"],
                    change_pct=data["change_pct"],
                    pnl_pct=None,
                    recorded_at=datetime.utcnow(),
                )
                db.add(rec)
                db.commit()
                results[company.id] = {"status": "ok", "symbol": company.symbol, **data}
            except Exception as exc:
                db.rollback()
                logger.error("Price fetch failed for %s: %s", company.symbol, exc)
                results[company.id] = {"status": "failed", "reason": str(exc)}
        return results
    finally:
        db.close()