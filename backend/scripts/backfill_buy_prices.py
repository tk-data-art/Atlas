"""Backfill buy_price/quantity for existing portfolio_companies rows."""
import sys, os
# Add the parent directory (backend/) to sys.path
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

from sqlalchemy import text
from app.database import engine


def main():
    buy_data = {
        "INFY": (2800, 50),
        "ITC": (460, 200),
        "TCS": (4500, 30),
        "RELIANCE": (3800, 40),
        "HDFCBANK": (1800, 60),
    }

    with engine.connect() as conn:
        rows = conn.execute(text("""
            SELECT pc.id, c.symbol
            FROM portfolio_companies pc
            JOIN companies c ON c.id = pc.company_id
            WHERE pc.buy_price IS NULL
        """)).fetchall()

        for row in rows:
            sym = row[1]
            if sym in buy_data:
                bp, qty = buy_data[sym]
                conn.execute(text("""
                    UPDATE portfolio_companies
                    SET buy_price = :bp, quantity = :qty
                    WHERE id = :id
                """), {"bp": bp, "qty": qty, "id": row[0]})
                print(f"Set {sym}: buy={bp} qty={qty}")

        conn.commit()
        print(f"Updated {len(rows)} portfolio_companies rows")


if __name__ == "__main__":
    main()