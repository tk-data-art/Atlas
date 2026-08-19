"""
Standalone seed script — uses only Python stdlib (sqlite3).
Inserts demo data directly into atlas.db matching the actual SQLAlchemy model schema.

Usage:
  cd atlas/backend
  python3 app/seed.py
"""

import sqlite3
import uuid
import json
from datetime import datetime, timedelta

DB_PATH = "atlas.db"


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


DEMO_EMAIL = "demo@atlas.local"
DEMO_NAME = "Demo User"
# bcrypt hash of "demo-password"
DEMO_PASSWORD_HASH = "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LeZe8V5r8q5e3qKqO"

COMPANIES = [
    ("INFY", "Infosys Limited", "IT Services"),
    ("ITC", "ITC Limited", "FMCG / Tobacco"),
    ("TCS", "Tata Consultancy Services", "IT Services"),
    ("RELIANCE", "Reliance Industries", "Conglomerate"),
    ("HDFCBANK", "HDFC Bank", "Banking"),
]

EVIDENCE = [
    ("INFY", "earnings_report", "INFY-Q1FY27-Results", "INFY Q1 FY27 Revenue Beat",
     "Infosys reported Q1 FY27 revenue of $4.7B (+8% YoY). Digital revenue grew 11% YoY. Client additions strong in BFSI vertical.",
     "high", json.dumps(["earnings", "revenue", "beat"]), json.dumps({"quarter": "Q1FY27", "beat_pct": 3.3})),
    ("ITC", "earnings_report", "ITC-Q1FY27-Results", "ITC Q1 FY27 Cigarette Volume Pressure",
     "Cigarette volumes declined 2% YoY. FMCG other segment grew 14% YoY. Net profit margin compressed 180bps.",
     "high", json.dumps(["earnings", "margin", "cigarettes"]), json.dumps({"quarter": "Q1FY27", "margin_compression_bps": 180})),
    ("TCS", "regulatory_filing", "TCS-ShareBuyback-2026", "TCS Announces ₹18,000 Cr Share Buyback",
     "TCS board approved ₹18,000 crore share buyback at ₹4,700/share (5.2% premium).",
     "high", json.dumps(["capital_return", "buyback"]), json.dumps({"buyback_value_cr": 18000, "premium_pct": 5.2})),
    ("RELIANCE", "earnings_report", "RELIANCE-Q1FY27-Results", "Reliance Jio Subscriber Growth Accelerates",
     "Jio added 13.7M subscribers in Q1. ARPU improved to ₹223. Retail EBITDA grew 28% YoY.",
     "high", json.dumps(["earnings", "subscribers", "jio"]), json.dumps({"quarter": "Q1FY27", "subscriber_additions_m": 13.7})),
    ("HDFCBANK", "regulatory_filing", "HDFCBANK-Merger-Integration-Update", "HDFC Bank Merger Integration Ahead of Schedule",
     "85% of HDFC Ltd home loan portfolio integrated. CASA ratio improved 180bps YoY to 44%.",
     "high", json.dumps(["merger", "integration"]), json.dumps({"integration_pct": 85, "casa_ratio_pct": 44})),
]

TIMELINE = [
    ("INFY", "earnings", "INFY Q1 FY27 results: Revenue beat, margins expand",
     "Infosys delivered strong Q1 with revenue beating estimates. Management raised FY27 guidance to 8-10%.",
     "Positive earnings surprise with raised guidance.", 2),
    ("ITC", "earnings", "ITC Q1 FY27 margin compression flagged",
     "Cigarette volume decline and pricing pressure led to margin compression.",
     "Earnings miss on margins. Rationale for review state.", 1),
    ("TCS", "regulatory", "TCS buyback announced — capital return signal",
     "Board approved ₹18,000Cr buyback. Signalling strong FCF generation.",
     "Governance positive. No thesis change.", 3),
    ("RELIANCE", "management_change", "RELIANCE: Jio financial services demerger progress",
     "Progress on Jio Financial Services demerger, expected by Q3 FY27.",
     "Monitor for completion. Does not change core thesis.", 4),
    ("HDFCBANK", "earnings", "HDFCBANK Q1 FY27: Deposit growth strong, NPA stable",
     "18% deposit growth with CASA ratio improvement. Gross NPAs stable at 1.26%.",
     "Solid quarter with no red flags.", 2),
    ("TCS", "corporate_action", "TCS: Restructuring of European operations",
     "TCS announced restructuring of European operations with potential asset sales and $500M cash infusion.",
     "Material restructuring. Reassess thesis.", 1),
]

WATCHPOINTS = [
    ("ITC", "Monitor cigarette volume recovery in Q2 earnings (Aug 2026)", "financial", "quarterly",
     json.dumps({"metric": "cigarette_volume_yoy", "operator": ">=", "value": -1}), 1),
    ("INFY", "Watch INFY client addition rate in BFSI vertical", "financial", "quarterly",
     json.dumps({"metric": "bfsi_client_additions", "operator": ">=", "value": 10}), 2),
    ("TCS", "Track TCS buyback completion and impact on EPS", "capital_markets", "monthly",
     json.dumps({"metric": "buyback_completion_pct", "operator": ">=", "value": 100}), 2),
    ("HDFCBANK", "Monitor HDFC Bank CASA ratio post-merger", "financial", "quarterly",
     json.dumps({"metric": "casa_ratio_pct", "operator": ">=", "value": 40}), 3),
    ("INFY", "Watch INFY margin sustainability amid wage inflation", "financial", "quarterly",
     json.dumps({"metric": "ebit_margin_pct", "operator": ">=", "value": 20}), 3),
    ("TCS", "Monitor TCS European asset sale progress", "corporate_action", "monthly",
     json.dumps({"metric": "divestiture_announced", "operator": "==", "value": True}), 1),
]

ATTENTION = [
    ("ITC", "review", "Q1 margin compression flagged. Cigarette volumes declining. Monitor Q2 closely for recovery signals."),
    ("INFY", "monitor", "Strong digital demand and client additions. Buyback signals confidence. No thesis change needed."),
    ("HDFCBANK", "monitor", "Deposit growth strong, merger integration ahead of schedule. Standard monitoring."),
    ("TCS", "reassess", "European restructuring announced with execution risk. Cash infusion possible but not guaranteed. Reassess core thesis."),
    ("RELIANCE", "monitor", "Jio subscriber growth accelerating. Retail and digital executing well. Oil-to-chemical margins cyclical."),
]

THESES = {
    "INFY": "Digital transformation demand remains strong. Infosys well-positioned with global delivery model. Margin expansion supported by deal pipeline. Key risk: wage inflation in US markets.",
    "ITC": "FMCG diversification creating new growth vectors, but cigarettes remain core cash cow. Margin pressure from raw material costs and regulatory headwinds. Watch Q2 cigarette volumes.",
    "TCS": "Market leader with consistent execution. Buyback programme signals strong FCF generation. Digital services tailwind continues. Margin discipline exceptional at 26%+ EBIT.",
    "RELIANCE": "Triad of digital (Jio), retail, and energy. Jio subscriber growth accelerating. Retail EBITDA margin improving. O2C segment cyclical but provides stability.",
    "HDFCBANK": "Post-merger integration ahead of schedule. CASA ratio improvement drives NIM expansion. Asset quality stable. Retail credit growth healthy.",
}

WATCH_NEXT = {
    "INFY": "Q2 FY27 earnings — watch BFSI client additions and margin sustainability.",
    "ITC": "Q2 FY27 earnings — cigarette volume recovery. FMCG margin expansion.",
    "TCS": "Q3 FY27 earnings — buyback completion impact on EPS. Deal pipeline growth.",
    "RELIANCE": "Jio subscriber growth and ARPU trend. O2C margin recovery.",
    "HDFCBANK": "Post-merger CASA ratio trend. Credit growth in merged portfolio.",
}


def main():
    conn = get_conn()
    try:
        print("Seeding Atlas demo data...\n")
        now = datetime.utcnow()
        now_iso = now.isoformat()

        # 1. User
        row = conn.execute("SELECT id FROM users WHERE email = ?", (DEMO_EMAIL,)).fetchone()
        if row:
            user_id = row["id"]
            print(f"1. Demo user exists: {user_id}")
        else:
            user_id = str(uuid.uuid4())
            conn.execute(
                "INSERT INTO users (id, email, name, role, hashed_password, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (user_id, DEMO_EMAIL, DEMO_NAME, "investor", DEMO_PASSWORD_HASH, now_iso, now_iso),
            )
            conn.commit()
            print(f"1. Created demo user: {user_id}")

        # 2. Companies
        symbol_to_id = {}
        for sym, name, sector in COMPANIES:
            row = conn.execute("SELECT id FROM companies WHERE symbol = ?", (sym,)).fetchone()
            if row:
                symbol_to_id[sym] = row["id"]
                print(f"2. Company exists: {sym}")
            else:
                cid = str(uuid.uuid4())
                conn.execute(
                    "INSERT INTO companies (id, name, symbol, exchange, sector, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                    (cid, name, sym, "NSE", sector, now_iso, now_iso),
                )
                conn.commit()
                symbol_to_id[sym] = cid
                print(f"2. Created company: {sym} ({cid})")

        company_ids = list(symbol_to_id.values())

        # 3. Portfolio
        row = conn.execute("SELECT id FROM portfolios WHERE user_id = ?", (user_id,)).fetchone()
        if row:
            portfolio_id = row["id"]
            print(f"3. Portfolio exists: {portfolio_id}")
        else:
            portfolio_id = str(uuid.uuid4())
            conn.execute(
                "INSERT INTO portfolios (id, user_id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
                (portfolio_id, user_id, "My Indian Equities", "Long-term portfolio of Indian equities", now_iso, now_iso),
            )

            buy_prices_qty = {
                "INFY": (2800, 50),
                "ITC": (460, 200),
                "TCS": (4500, 30),
                "RELIANCE": (3800, 40),
                "HDFCBANK": (1800, 60),
            }

            for i, cid in enumerate(company_ids):
                sym = COMPANIES[i][0]
                bp, qty = buy_prices_qty.get(sym, (None, None))
                conn.execute(
                    "INSERT INTO portfolio_companies (id, portfolio_id, company_id, buy_price, quantity) VALUES (?, ?, ?, ?, ?)",
                    (str(uuid.uuid4()), portfolio_id, cid, bp, qty),
                )
            conn.commit()
            print(f"3. Created portfolio: {portfolio_id}")

        # 3b. Backfill buy_price/quantity on any missing rows
        buy_prices_qty = {
            "INFY": (2800, 50),
            "ITC": (460, 200),
            "TCS": (4500, 30),
            "RELIANCE": (3800, 40),
            "HDFCBANK": (1800, 60),
        }
        sym_to_id = {s[0]: symbol_to_id[s[0]] for s in COMPANIES}
        for sym, (bp, qty) in buy_prices_qty.items():
            cid = sym_to_id.get(sym)
            if not cid:
                continue
            row = conn.execute(
                "SELECT id, buy_price FROM portfolio_companies WHERE company_id = ?", (cid,)
            ).fetchone()
            if row and row["buy_price"] is None:
                conn.execute(
                    "UPDATE portfolio_companies SET buy_price = ?, quantity = ? WHERE id = ?",
                    (bp, qty, row["id"]),
                )
        conn.commit()
        print("3b. Backfilled buy_price/quantity where missing")

        # 4. Evidence
        for sym, src_type, src_ref, title, content, confidence, tags, meta in EVIDENCE:
            cid = symbol_to_id.get(sym)
            if not cid:
                continue
            existing = conn.execute("SELECT id FROM evidence WHERE source_name = ?", (src_ref,)).fetchone()
            if existing:
                continue
            eid = str(uuid.uuid4())
            doc_date = (now - timedelta(days=2)).date().isoformat()
            verified_at = now_iso
            conn.execute(
                """INSERT INTO evidence (id, company_id, source_type, source_name, document_type, document_date,
                   title, raw_content, confidence, status, verified_at, verified_by, version, jurisdiction,
                   tags, metadata, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (eid, cid, src_type, src_ref, src_type, doc_date, title, content, confidence,
                 "verified", verified_at, user_id, 1, "India", tags, meta, now_iso, now_iso),
            )
        conn.commit()
        print(f"4. Seeded evidence ({len(EVIDENCE)} items)")

        # 5. Reasoning Sessions
        session_map = {}
        for sym, cid in symbol_to_id.items():
            row = conn.execute(
                "SELECT id FROM reasoning_sessions WHERE company_id = ? AND status = 'published'",
                (cid,),
            ).fetchone()
            if row:
                session_map[sym] = row["id"]
                continue

            sid = str(uuid.uuid4())
            sess_time = now - timedelta(days=2)
            conn.execute(
                """INSERT INTO reasoning_sessions (id, company_id, triggered_by, evidence_ids, doctrine_versions,
                   what_changed, why_it_matters, should_act, watch_next, thesis_intact, confidence, model_version,
                   status, published_at, created_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    sid, cid, user_id, json.dumps([]), json.dumps([]),
                    "Q1 FY27 earnings reported. Revenue beat for INFY and HDFCBANK. ITC margin compression flagged. TCS buyback announced.",
                    "Quarterly results update thesis strength. Margin pressure in ITC vs. margin expansion in peers.",
                    "No action required this week. Monitor ITC closely.",
                    WATCH_NEXT.get(sym, "Monitor quarterly earnings"),
                    THESES.get(sym, ""),
                    "0.78", "gemini-2.5-flash-lite-v1",
                    "published", sess_time.isoformat(), sess_time.isoformat(),
                ),
            )
            conn.commit()
            session_map[sym] = sid
        print(f"5. Seeded reasoning sessions ({len(session_map)} published)")

        # 6. Watchpoints
        for sym, desc, cat, freq, threshold, priority in WATCHPOINTS:
            cid = symbol_to_id.get(sym)
            sid = session_map.get(sym)
            if not cid:
                continue
            wid = str(uuid.uuid4())
            conn.execute(
                """INSERT INTO watchpoints (id, company_id, reasoning_session_id, description, category,
                   frequency, threshold, priority, is_active, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (wid, cid, sid, desc, cat, freq, threshold, priority, 1, now_iso, now_iso),
            )
        conn.commit()
        print(f"6. Seeded watchpoints ({len(WATCHPOINTS)} items)")

        # 7. Attention States + History
        for sym, state, rationale in ATTENTION:
            cid = symbol_to_id.get(sym)
            sid = session_map.get(sym)
            if not cid or not sid:
                continue
            existing = conn.execute("SELECT id FROM attention_states WHERE company_id = ?", (cid,)).fetchone()
            if existing:
                aid = existing["id"]
                conn.execute(
                    "UPDATE attention_states SET state = ?, rationale = ?, reasoning_session_id = ? WHERE id = ?",
                    (state, rationale, sid, aid),
                )
            else:
                aid = str(uuid.uuid4())
                conn.execute(
                    """INSERT INTO attention_states (id, company_id, reasoning_session_id, state, rationale, triggered_at)
                       VALUES (?, ?, ?, ?, ?, ?)""",
                    (aid, cid, sid, state, rationale, now_iso),
                )
                hid = str(uuid.uuid4())
                conn.execute(
                    """INSERT INTO attention_state_history (id, company_id, reasoning_session_id, from_state, to_state, triggered_at)
                       VALUES (?, ?, ?, ?, ?, ?)""",
                    (hid, cid, sid, "monitor", state, (now - timedelta(days=1)).isoformat()),
                )
        conn.commit()
        print(f"7. Seeded attention states ({len(ATTENTION)} items)")

        # 8. Timeline Events
        for sym, ev_type, title, desc, impact, days_ago in TIMELINE:
            cid = symbol_to_id.get(sym)
            if not cid:
                continue
            eid = str(uuid.uuid4())
            ev_date = (now - timedelta(days=days_ago)).date().isoformat()
            conn.execute(
                """INSERT INTO company_timeline_events (id, company_id, event_date, event_type, title, description,
                   impact_summary, created_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (eid, cid, ev_date, ev_type, title, desc, impact, now_iso),
            )
        conn.commit()
        print(f"8. Seeded timeline events ({len(TIMELINE)} items)")

        print("\n✅ Seed complete!")
        print(f"\nLogin: {DEMO_EMAIL} / demo-password")
        print("Or call POST /auth/login to get a JWT token.")

    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        raise
    finally:
        conn.close()


if __name__ == "__main__":
    main()
