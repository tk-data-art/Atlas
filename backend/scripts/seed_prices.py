"""Seed demo price data for all 5 companies in the DB."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from datetime import datetime, timedelta
from app.database import SessionLocal
from app.models import PriceHistory, Company

def main():
    db = SessionLocal()
    try:
        if db.query(PriceHistory).first():
            print("Price data already exists — skipping seed.")
            return

        now = datetime.utcnow()
        rows = [
            ("e62077ef-f3f1-4e22-bd81-d6a7a12c7edd", "₹2,847.30", "+1.2%", "+4.3%"),
            ("a8716833-3ac4-4493-82ea-d8cae0184153", "₹1,645.20", "+0.6%", "+12.4%"),
            ("65cfff48-836f-4a8b-9c65-1b18f8813273", "₹1,523.75", "+1.1%", "+8.7%"),
            ("9ff8f632-e2fa-479e-91c3-4a3f2b7675e5", "₹4,210.00", "+0.3%", "+5.2%"),
            ("company-itc-1",                         "₹456.20",   "+0.5%", "+6.3%"),
        ]
        for cid, price, change, pnl in rows:
            rec = PriceHistory(
                company_id=cid,
                price=price,
                change_pct=change,
                pnl_pct=pnl,
                recorded_at=now,
            )
            db.add(rec)
        db.commit()
        print(f"Seeded {len(rows)} price records.")
    finally:
        db.close()

if __name__ == "__main__":
    main()
