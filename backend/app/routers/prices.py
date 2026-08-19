"""Price ingestion endpoints."""
import logging
from fastapi import APIRouter, HTTPException

from app.services.prices import ingest_prices

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/prices", tags=["prices"])


@router.post("/refresh")
def refresh_prices():
    """Fetch latest prices from yfinance and store in PriceHistory."""
    try:
        results = ingest_prices()
        ok = sum(1 for r in results.values() if r.get("status") == "ok")
        failed = sum(1 for r in results.values() if r.get("status") == "failed")
        return {"ok": ok, "failed": failed, "results": results}
    except Exception as e:
        logger.exception("Price refresh failed")
        raise HTTPException(status_code=500, detail=str(e))
