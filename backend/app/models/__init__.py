import uuid
from sqlalchemy import Column, String, DateTime, ForeignKey, Date, Integer, Boolean, Text, JSON, Float
from sqlalchemy.sql import func
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, nullable=False, index=True)
    name = Column(String, nullable=True)
    role = Column(String, nullable=False, default="investor")
    hashed_password = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class Company(Base):
    __tablename__ = "companies"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    symbol = Column(String, unique=True, nullable=False, index=True)
    name = Column(String, nullable=False)
    exchange = Column(String, nullable=False)
    sector = Column(String, nullable=True)
    isin = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class Portfolio(Base):
    __tablename__ = "portfolios"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class PortfolioCompany(Base):
    __tablename__ = "portfolio_companies"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    portfolio_id = Column(String, ForeignKey("portfolios.id"), nullable=False)
    company_id = Column(String, ForeignKey("companies.id"), nullable=False)
    added_at = Column(DateTime(timezone=True), server_default=func.now())
    notes = Column(Text, nullable=True)
    buy_price = Column(Float, nullable=True)
    quantity = Column(Float, nullable=True)


class PriceHistory(Base):
    __tablename__ = "price_history"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String, ForeignKey("companies.id"), nullable=False)
    price = Column(Float, nullable=False)
    change_pct = Column(String, nullable=True)
    pnl_pct = Column(String, nullable=True)
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())


class CompanyTimelineEvent(Base):
    __tablename__ = "company_timeline_events"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String, ForeignKey("companies.id"), nullable=False)
    event_date = Column(Date, nullable=False)
    event_type = Column(String, nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    impact_summary = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Evidence(Base):
    __tablename__ = "evidence"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String, ForeignKey("companies.id"), nullable=False)
    source_type = Column(String, nullable=False)
    source_name = Column(String, nullable=False)
    source_url = Column(String, nullable=True)
    document_type = Column(String, nullable=False)
    document_date = Column(Date, nullable=False)
    title = Column(String, nullable=False)
    raw_content = Column(Text, nullable=True)
    raw_storage_path = Column(String, nullable=True)
    confidence = Column(String, nullable=False, default="medium")
    status = Column(String, nullable=False, default="pending")
    verified_at = Column(DateTime(timezone=True), nullable=True)
    verified_by = Column(String, ForeignKey("users.id"), nullable=True)
    version = Column(Integer, nullable=False, default=1)
    parent_evidence_id = Column(String, ForeignKey("evidence.id"), nullable=True)
    jurisdiction = Column(String, nullable=False, default="India")
    expires_at = Column(DateTime(timezone=True), nullable=True)
    tags = Column(JSON, nullable=True)
    extra_metadata = Column("metadata", JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class Doctrine(Base):
    __tablename__ = "doctrine"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    category = Column(String, nullable=False)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    version = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class ReasoningSession(Base):
    __tablename__ = "reasoning_sessions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String, ForeignKey("companies.id"), nullable=False)
    triggered_by = Column(String, ForeignKey("users.id"), nullable=True)
    evidence_ids = Column(JSON, nullable=False, default=[])
    doctrine_versions = Column(JSON, nullable=False, default=[])
    what_changed = Column(Text, nullable=False)
    why_it_matters = Column(Text, nullable=False)
    should_act = Column(Text, nullable=False)
    watch_next = Column(Text, nullable=False)
    thesis_intact = Column(Text, nullable=False)
    confidence = Column(String, nullable=False)
    model_version = Column(String, nullable=False)
    status = Column(String, nullable=False, default="draft")
    published_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Watchpoint(Base):
    __tablename__ = "watchpoints"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String, ForeignKey("companies.id"), nullable=False)
    reasoning_session_id = Column(String, ForeignKey("reasoning_sessions.id"), nullable=True)
    description = Column(Text, nullable=False)
    category = Column(String, nullable=False)
    frequency = Column(String, nullable=True)
    threshold = Column(JSON, nullable=True)
    priority = Column(Integer, nullable=False, default=3)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class AttentionState(Base):
    __tablename__ = "attention_states"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String, ForeignKey("companies.id"), nullable=False, unique=True)
    reasoning_session_id = Column(String, ForeignKey("reasoning_sessions.id"), nullable=False)
    state = Column(String, nullable=False)
    rationale = Column(Text, nullable=False)
    triggered_at = Column(DateTime(timezone=True), server_default=func.now())


class AttentionStateHistory(Base):
    __tablename__ = "attention_state_history"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String, ForeignKey("companies.id"), nullable=False)
    from_state = Column(String, nullable=True)
    to_state = Column(String, nullable=False)
    reasoning_session_id = Column(String, ForeignKey("reasoning_sessions.id"), nullable=False)
    triggered_at = Column(DateTime(timezone=True), server_default=func.now())
