# ATLAS — Investment Intelligence Platform

> Beyond returns. Built for better decisions.

## Stack

- **Frontend:** Next.js 14 + TypeScript + Tailwind CSS
- **Backend:** Python / FastAPI
- **Database:** PostgreSQL via Supabase
- **Auth:** Supabase Auth (email/password + Google OAuth)
- **AI:** Anthropic (Claude API) — ADEL reasoning engine

## Structure

```
atlas/
  frontend/   — Next.js 14 app
  backend/    — FastAPI app
  shared/     — Types/schemas shared between FE/BE
```

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- Supabase project (free tier)

### Frontend

```bash
cd frontend
cp .env.example .env.local   # fill in Supabase credentials
npm install
npm run dev
```

Opens at http://localhost:3000

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env          # fill in credentials
uvicorn app.main:app --reload --port 8000
```

Opens at http://localhost:8000
