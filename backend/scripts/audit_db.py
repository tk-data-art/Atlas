#!/usr/bin/env python3
"""ATLAS Backend Audit — dumps all tables for validation."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.db import SessionLocal
from app.models import (
    Company, Portfolio, PortfolioCompany, PriceHistory,
    Evidence, Doctrine, ReasoningSession, AttentionState,
    Watchpoint, User
)

db = SessionLocal()

print("=" * 60)
print("ATLAS BACKEND AUDIT")
print("=" * 60)

# --- COMPANIES ---
companies = db.query(Company).all()
print(f"\n[COMPANIES] {len(companies)} records")
for c in companies:
    print(f"  {c.symbol:12s} | {c.name:30s} | {c.sector or 'N/A':15s} | ISIN: {c.isin or 'MISSING'}")

# Expected: INFY, ITC, AMARAJABAT, RELIANCE, HDFCBANK, TATASTEEL, SBIN, LTIM, BPCL
expected = {"INFY","ITC","AMARAJABAT","RELIANCE","HDFCBANK","TATASTEEL","SBIN","LTIM","BPCL"}
found = {c.symbol for c in companies}
missing = expected - found
extra   = found - expected
print(f"  Expected: {sorted(expected)}")
print(f"  Found:    {sorted(found)}")
print(f"  Missing:  {sorted(missing) if missing else 'NONE'}")
print(f"  Extra:    {sorted(extra) if extra else 'NONE'}")

# --- PORTFOLIOS ---
portfolios = db.query(Portfolio).all()
print(f"\n[PORTFOLIOS] {len(portfolios)} records")
for p in portfolios:
    pc_count = db.query(PortfolioCompany).filter_by(portfolio_id=p.id).count()
    print(f"  {p.id} | {p.name} | user={p.user_id} | {pc_count} holdings")

# --- PORTFOLIO COMPANIES ---
pcs = db.query(PortfolioCompany).all()
print(f"\n[PORTFOLIO_COMPANIES] {len(pcs)} records")
for pc in pcs:
    co = db.query(Company).get(pc.company_id)
    print(f"  portfolio={pc.portfolio_id} | {co.symbol if co else '?'} | added={pc.added_at} | notes={pc.notes}")

# --- PRICE HISTORY ---
prices = db.query(PriceHistory).all()
print(f"\n[PRICE_HISTORY] {len(prices)} records")
for ph in prices:
    co = db.query(Company).get(ph.company_id)
    print(f"  {co.symbol if co else '?':12s} | price={ph.price:12s} | chg={str(ph.change_pct):8s} | pnl={str(ph.pnl_pct):8s} | recorded={ph.recorded_at}")

# --- EVIDENCE ---
evidences = db.query(Evidence).all()
print(f"\n[EVIDENCE] {len(evidences)} records")
for e in evidences:
    co = db.query(Company).get(e.company_id)
    print(f"  {co.symbol if co else '?':12s} | tier={e.tier} | type={e.source_type} | date={e.document_date}")
    print(f"    title: {e.title[:80]}")

# --- DOCTRINE ---
doctrines = db.query(Doctrine).all()
print(f"\n[DOCTRINE] {len(doctrines)} records")
for d in doctrines:
    print(f"  {d.id} | {d.principle[:70]} | scope={d.company_id or 'global'}")

# --- REASONING SESSIONS ---
sessions = db.query(ReasoningSession).all()
print(f"\n[REASONING_SESSIONS] {len(sessions)} records")
for rs in sessions:
    co = db.query(Company).get(rs.company_id)
    print(f"  {co.symbol if co else '?':12s} | status={rs.status:10s} | created={rs.created_at}")

# --- ATTENTION STATES ---
states = db.query(AttentionState).all()
print(f"\n[ATTENTION_STATES] {len(states)} records")
for ast in states:
    co = db.query(Company).get(ast.company_id)
    print(f"  {co.symbol if co else '?':12s} | bearing={ast.bearing:10s} | state={ast.attention_state:12s} | priority={ast.priority}")

# --- WATCHPOINTS ---
wps = db.query(Watchpoint).all()
print(f"\n[WATCHPOINTS] {len(wps)} records")
for wp in wps:
    co = db.query(Company).get(wp.company_id)
    print(f"  {co.symbol if co else '?':12s} | {wp.description[:50]} | active={wp.is_active} | P={wp.priority}")

# --- USERS ---
users = db.query(User).all()
print(f"\n[USERS] {len(users)} records")
for u in users:
    print(f"  {u.id} | {u.email} | active={u.is_active}")

db.close()

# --- VALIDATION ---
print("\n" + "=" * 60)
print("VALIDATION SUMMARY")
print("=" * 60)

checks = []

# Check 1: All 9 companies present
if missing:
    checks.append(("FAIL", f"Missing companies: {sorted(missing)}"))
else:
    checks.append(("PASS", "All 9 portfolio companies in DB"))

# Check 2: Prices present for all companies
price_companies = {ph.company_id for ph in prices}
price_symbols = {db.query(Company).get(cid).symbol for cid in price_companies if db.query(Company).get(cid)}
missing_prices = found - price_symbols
if missing_prices:
    checks.append(("FAIL", f"No prices for: {sorted(missing_prices)}"))
else:
    checks.append(("PASS", "All companies have price records"))

# Check 3: Evidence for all companies
ev_companies = {e.company_id for e in evidences}
ev_symbols = {db.query(Company).get(cid).symbol for cid in ev_companies if db.query(Company).get(cid)}
missing_ev = found - ev_symbols
if missing_ev:
    checks.append(("FAIL", f"No evidence for: {sorted(missing_ev)}"))
else:
    checks.append(("PASS", "All companies have evidence records"))

# Check 4: Reasoning sessions for all companies
rs_companies = {rs.company_id for rs in sessions}
rs_symbols = {db.query(Company).get(cid).symbol for cid in rs_companies if db.query(Company).get(cid)}
missing_rs = found - rs_symbols
if missing_rs:
    checks.append(("FAIL", f"No reasoning sessions for: {sorted(missing_rs)}"))
else:
    checks.append(("PASS", "All companies have reasoning sessions"))

# Check 5: Prices look realistic (not obviously fake)
fake_prices = []
for ph in prices:
    co = db.query(Company).get(ph.company_id)
    if co:
        try:
            p = float(ph.price.replace("₹","").replace(",",""))
            if p < 10 or p > 100000:
                fake_prices.append(f"{co.symbol}={ph.price}")
        except:
            fake_prices.append(f"{co.symbol}={ph.price} (unparseable)")
if fake_prices:
    checks.append(("FAIL", f"Suspicious prices: {fake_prices}"))
else:
    checks.append(("PASS", "All prices in realistic range"))

# Check 6: recorded_at is recent
from datetime import datetime, timezone
now = datetime.now(timezone.utc)
recent = []
for ph in prices:
    if ph.recorded_at:
        age_days = (now - ph.recorded_at).days
        if age_days > 7:
            co = db.query(Company).get(ph.company_id)
            recent.append(f"{co.symbol if co else '?'} ({age_days}d old)")
if recent:
    checks.append(("FAIL", f"Stale prices: {recent}"))
else:
    checks.append(("PASS", "All prices are recent"))

# Check 7: PortfolioCompany has buy_price (for P&L)
from sqlalchemy import inspect
has_buy_price = any(
    col.name == "buy_price"
    for col in inspect(PortfolioCompany).columns
)
if has_buy_price:
    checks.append(("PASS", "buy_price column exists on PortfolioCompany"))
else:
    checks.append(("FAIL", "buy_price column MISSING on PortfolioCompany"))

# Check 8: PortfolioCompany has quantity
has_qty = any(
    col.name == "quantity"
    for col in inspect(PortfolioCompany).columns
)
if has_qty:
    checks.append(("PASS", "quantity column exists on PortfolioCompany"))
else:
    checks.append(("FAIL", "quantity column MISSING on PortfolioCompany"))

for status, msg in checks:
    icon = "✓" if status == "PASS" else "✗"
    print(f"  [{status}] {icon} {msg}")

passed = sum(1 for s, _ in checks if s == "PASS")
failed = sum(1 for s, _ in checks if s == "FAIL")
print(f"\n  Result: {passed} passed, {failed} failed out of {len(checks)} checks")
