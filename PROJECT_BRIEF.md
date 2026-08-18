# ATLAS — Project Brief

> **Beyond returns. Built for better decisions.**
> Investment intelligence platform for Indian equities.

---

## 1. Purpose

ATLAS helps individual investors understand *why* their holdings move, not just *that* they moved.

Instead of a price ticker, ATLAS gives you:
- Structured analysis of what changed in each holding and why it matters
- Attention states (Clear / Monitor / Review / Reassess) so you know where to focus
- Watchpoints — specific metrics to track with trigger conditions
- A portfolio-level thesis that rolls up individual company signals

The goal is **analytical clarity, not price tips.**

---

## 2. How It Works

```
User enters portfolio (companies + quantities + buy prices)
         │
         ▼
Backend resolves symbols → Company master data
         │
         ▼
Evidence pipeline ingests: quarterly filings, earnings calls, news, regulatory disclosures
         │
         ▼
ADEL (Anchored Deliberation Engine) reads evidence + doctrine → produces structured reasoning
         │
         ▼
Attention states derived from reasoning → Watchpoints generated
         │
         ▼
Frontend renders: portfolio dashboard, per-company analysis, attention breakdown, watchpoints
```

---

## 3. Components

### Frontend (`frontend/`)
- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling:** Tailwind CSS + CSS custom properties (design tokens)
- **Charts:** Recharts
- **Animations:** Framer Motion
- **Fonts:** Inter (body) + JetBrains Mono (data)
- **Pages:**
  - `/dashboard` — landing with thesis health + attention breakdown
  - `/dashboard/portfolio` — active positions table with prices, changes, P&L
  - `/dashboard/portfolio/[id]` — individual portfolio detail (currently mock data)
  - `/dashboard/company/[symbol]` — company profile + reasoning + attention history
  - `/dashboard/brief` — morning brief with portfolio narrative
  - `/dashboard/watchlist` — watchpoints across holdings
  - `/dashboard/thesis` — portfolio thesis movement
  - `/dashboard/trace` — attention event timeline
  - `/dashboard/macro` — macro context
  - `/dashboard/reports` — generated reports
  - `/dashboard/companies` — company list
- **Shared components:** `AttentionChart`, `DarkModeToggle`, `FadeIn`, `Skeleton`

### Backend (`backend/`)
- **Framework:** FastAPI (Python)
- **Database:** SQLite via SQLAlchemy (dev) / PostgreSQL via Supabase (prod)
- **Auth:** Supabase Auth (email/password + Google OAuth)
- **AI:** Anthropic Claude (Gemini 2.5 Flash Lite via ADEL engine)

### Database Schema

| Table | Purpose |
|-------|---------|
| `companies` | Master data: symbol, name, ISIN, sector, exchange, description |
| `portfolios` | User portfolios (multi-tenant via `user_id`) |
| `portfolio_companies` | Holdings: which companies in which portfolio |
| `price_history` | Price snapshots: price, change_pct, pnl_pct, recorded_at |
| `evidence` | Financial evidence: filings, transcripts, news with tier/confidence |
| `doctrine` | Investment principles that guide ADEL reasoning |
| `reasoning_sessions` | ADEL output: what_changed, why_it_matters, should_act, watch_next, thesis_intact |
| `attention_states` | Derived signal: Clear / Monitor / Review / Reassess |
| `watchpoints` | Specific metrics to track with trigger conditions |
| `users` | User accounts (Supabase-managed) |

### ADEL Engine
- Reads verified evidence + doctrine for a company
- Calls Claude to produce 5 structured answers
- Stores result as a `ReasoningSession`
- Derives `AttentionState` from the reasoning output
- Supports re-deliberation when new evidence arrives

### Evidence Tiers
- **Tier 1:** BSE/NSE filings, company IR pages (primary, regulatory, verifiable)
- **Tier 2:** Management transcripts, investor presentations (direct management view)
- **Tier 3:** Financial news (Reuters, Bloomberg, Mint, ET) — context only
- **Tier 4-5:** Analyst reports, social media — opinion, not evidence

---

## 4. Current State (as of 2026-08-18)

### What's Working
- Full-stack app: auth, portfolios, 10 frontend routes, 12+ API endpoints
- ADEL engine functional (tested with ITC — 2 real Gemini sessions)
- Evidence tiering + doctrine system operational
- Portfolio page consumes real API data (not mock)
- Design system: dark mode, animations, skeletons, charts

### What's Not Working
| Issue | Severity | Detail |
|-------|----------|--------|
| Only 5 of 9 companies in DB | High | AMARAJABAT, SBIN, LTIM, BPCL missing |
| Prices are hardcoded | High | Seeded once, no live feed, no cron |
| No buy_price / quantity | High | Can't compute P&L or portfolio total value |
| 4 companies have zero evidence | High | ADEL can't deliberate on them |
| Frontend mock data out of sync | Medium | `companies.ts` shows 9, DB has 5 |
| Portfolio [id] page is mock | Medium | Zero API calls |
| No "as of" timestamp | Medium | Users can't tell if prices are fresh |
| Prices stored as strings | Medium | Can't do arithmetic without parsing |

See `AUDIT_REPORT.md` for the full 16-check validation.

---

## 5. Task List

### Easy (low complexity, high value)
- [ ] **E1:** Add `buy_price` and `quantity` to `PortfolioCompany` model
- [ ] **E2:** Run ADEL engine against ITC to prove end-to-end (10 min)
- [ ] **E3:** Populate remaining 4 companies in DB (AMARAJABAT, SBIN, LTIM, BPCL)

### Medium (new code, well-scoped)
- [ ] **M1:** Price ingestion service (yfinance, store as numeric columns)
- [ ] **M2:** Seed evidence for remaining 8 companies (research-heavy)
- [ ] **M3:** Frontend cleanup — remove mock data, wire to API

### Hard (architecture work)
- [ ] **H1:** Evidence auto-ingestion pipeline (multi-source, dedup, tiering)
- [ ] **H2:** Multi-company evidence scope for ADEL (cross-company narratives)
- [ ] **H3:** Portfolio-level narrative generation

### Recommended Order
E1 → E2 → E3 → M1 → M2 → M3 → H1 → H2 → H3

---

## 6. Branches

| Branch | Purpose |
|--------|---------|
| `main` | Production baseline |
| `design-improvements` | Dark mode, animations, skeletons, charts |
| `audit/validation-report` | Audit report + validation script |

---

*Last updated: 2026-08-18*
