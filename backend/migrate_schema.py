"""Migrate schema: add buy_price/quantity to portfolio_companies,
convert PriceHistory.price from formatted strings to floats."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import engine
from sqlalchemy import text


def migrate():
    with engine.connect() as conn:
        # 1. Add buy_price and quantity to portfolio_companies
        for col in ("buy_price", "quantity"):
            try:
                conn.execute(text(f"ALTER TABLE portfolio_companies ADD COLUMN {col} FLOAT"))
                print(f"Added {col} to portfolio_companies")
            except Exception as e:
                if "duplicate column" in str(e).lower():
                    print(f"{col} already exists")
                else:
                    print(f"{col}: {e}")

        # 2. Recreate price_history with price as REAL
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS price_history_new (
                id TEXT PRIMARY KEY,
                company_id TEXT NOT NULL,
                price REAL NOT NULL,
                change_pct TEXT,
                pnl_pct TEXT,
                recorded_at DATETIME
            )
        """))

        # Copy and parse existing data
        result = conn.execute(text(
            "SELECT id, company_id, price, change_pct, pnl_pct, recorded_at FROM price_history"
        ))
        rows = result.fetchall()

        for row in rows:
            try:
                price_raw = row[2] if row[2] else "0"
                price_float = float(price_raw.replace("₹", "").replace(",", "").strip())
            except (ValueError, AttributeError):
                price_float = 0.0

            conn.execute(text("""
                INSERT OR IGNORE INTO price_history_new
                    (id, company_id, price, change_pct, pnl_pct, recorded_at)
                VALUES (:id, :company_id, :price, :change_pct, :pnl_pct, :recorded_at)
            """), {
                "id": row[0], "company_id": row[1],
                "price": price_float,
                "change_pct": row[3], "pnl_pct": row[4],
                "recorded_at": row[5],
            })

        conn.execute(text("DROP TABLE IF EXISTS price_history"))
        conn.execute(text("ALTER TABLE price_history_new RENAME TO price_history"))
        conn.commit()
        print(f"Migrated {len(rows)} price records to float format")

        # 3. Recreate with FK constraint
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS price_history_new2 (
                id TEXT PRIMARY KEY,
                company_id TEXT NOT NULL REFERENCES companies(id),
                price REAL NOT NULL,
                change_pct TEXT,
                pnl_pct TEXT,
                recorded_at DATETIME
            )
        """))
        conn.execute(text("""
            INSERT OR IGNORE INTO price_history_new2
                (id, company_id, price, change_pct, pnl_pct, recorded_at)
            SELECT id, company_id, price, change_pct, pnl_pct, recorded_at FROM price_history
        """))
        conn.execute(text("DROP TABLE IF EXISTS price_history"))
        conn.execute(text("ALTER TABLE price_history_new2 RENAME TO price_history"))
        conn.commit()
        print("Applied foreign key constraint to price_history")


if __name__ == "__main__":
    migrate()
