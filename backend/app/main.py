from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from app.config import settings
from app.database import engine, Base, get_db

from app.routers import auth, portfolios, companies, evidence, watchpoints, reasoning, brief, prices


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="Atlas Backend",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(portfolios.router)
app.include_router(companies.router)
app.include_router(evidence.router)
app.include_router(watchpoints.router)
app.include_router(reasoning.router)
app.include_router(brief.router)
app.include_router(prices.router)


@app.get("/health")
def health():
    return {"status": "ok", "database": "sqlite"}
