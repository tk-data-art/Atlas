from datetime import datetime, date
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional

from app.models import (
    User, Portfolio, PortfolioCompany, Company,
    AttentionState, AttentionStateHistory, ReasoningSession,
    CompanyTimelineEvent, Watchpoint, Evidence
)


def _get_default_portfolio(db: Session, user_id: str) -> Optional[Portfolio]:
    return db.query(Portfolio).filter(Portfolio.user_id == user_id).order_by(Portfolio.created_at.desc()).first()


def _get_portfolio_companies(db: Session, portfolio_id: str) -> list[PortfolioCompany]:
    return db.query(PortfolioCompany).filter(PortfolioCompany.portfolio_id == portfolio_id).all()


def _get_company_map(db: Session, company_ids: list[str]) -> dict[str, Company]:
    companies = db.query(Company).filter(Company.id.in_(company_ids)).all()
    return {c.id: c for c in companies}


def _get_latest_session_map(db: Session, company_ids: list[str]) -> dict[str, ReasoningSession]:
    sessions = db.query(ReasoningSession).filter(
        ReasoningSession.company_id.in_(company_ids),
        ReasoningSession.status == "published"
    ).all()
    latest = {}
    for s in sessions:
        if s.company_id not in latest or (s.created_at and (latest[s.company_id].created_at or datetime.min) < s.created_at):
            latest[s.company_id] = s
    return latest


def _get_attention_map(db: Session, company_ids: list[str]) -> dict[str, AttentionState]:
    states = db.query(AttentionState).filter(AttentionState.company_id.in_(company_ids)).all()
    return {s.company_id: s for s in states}


def _get_attention_history_map(db: Session, company_ids: list[str]) -> dict[str, AttentionStateHistory]:
    histories = db.query(AttentionStateHistory).filter(
        AttentionStateHistory.company_id.in_(company_ids)
    ).order_by(AttentionStateHistory.triggered_at.desc()).all()
    latest = {}
    for h in histories:
        if h.company_id not in latest:
            latest[h.company_id] = h
    return latest


def _get_active_watchpoints(db: Session, company_ids: list[str]) -> dict[str, list[Watchpoint]]:
    watchpoints = db.query(Watchpoint).filter(
        Watchpoint.company_id.in_(company_ids),
        Watchpoint.is_active == True
    ).order_by(Watchpoint.priority).all()
    grouped = {}
    for w in watchpoints:
        grouped.setdefault(w.company_id, []).append(w)
    return grouped


def _get_verified_evidence_count(db: Session, company_ids: list[str]) -> dict[str, int]:
    counts = db.query(
        Evidence.company_id, func.count(Evidence.id)
    ).filter(
        Evidence.company_id.in_(company_ids),
        Evidence.status == "verified"
    ).group_by(Evidence.company_id).all()
    return {row[0]: row[1] for row in counts}


def _get_recent_timeline(db: Session, company_ids: list[str], limit: int = 10) -> list[CompanyTimelineEvent]:
    return db.query(CompanyTimelineEvent).filter(
        CompanyTimelineEvent.company_id.in_(company_ids)
    ).order_by(CompanyTimelineEvent.event_date.desc()).limit(limit).all()


def _derive_verdict(
    attention_map: dict[str, AttentionState],
    recent_changes: list[CompanyTimelineEvent],
    active_watchpoints: dict[str, list[Watchpoint]]
) -> tuple[str, str]:
    needs_reassess = [cid for cid, s in attention_map.items() if s.state == "reassess"]
    needs_review = [cid for cid, s in attention_map.items() if s.state == "review"]
    action_watchpoints = sum(
        1 for wps in active_watchpoints.values()
        for w in wps if w.priority <= 2
    )
    critical_changes = [c for c in recent_changes if c.event_type in ("earnings", "regulatory", "management_change", "material_event")]

    if needs_reassess or action_watchpoints >= 3 or len(critical_changes) >= 2:
        return (
            "Review Required",
            f"{len(needs_reassess)} company(ies) need reassessment, {action_watchpoints} high-priority watchpoints active, "
            f"{len(critical_changes)} critical events in recent timeline. Review before market open."
        )
    if needs_review or action_watchpoints >= 1:
        return (
            "Attention Needed",
            f"{len(needs_review)} company(ies) in review state, {action_watchpoints} high-priority watchpoint(s). "
            "Monitor closely today."
        )
    return (
        "All Clear",
        "No companies require immediate attention. Standard monitoring protocol applies."
    )


def build_brief(user_id: str, db: Session) -> dict:
    portfolio = _get_default_portfolio(db, user_id)
    if not portfolio:
        return {
            "date": date.today().isoformat(),
            "generated_at": datetime.utcnow(),
            "verdict": "No Portfolio",
            "verdict_detail": "Create a portfolio to see your morning brief.",
            "kpis": [],
            "changes": [],
            "watch_timeline": [],
            "at_a_glance": []
        }

    pcs = _get_portfolio_companies(db, portfolio.id)
    company_ids = [pc.company_id for pc in pcs]
    if not company_ids:
        return {
            "date": date.today().isoformat(),
            "generated_at": datetime.utcnow(),
            "verdict": "Empty Portfolio",
            "verdict_detail": "Add companies to your portfolio to see intelligence.",
            "kpis": [{"label": "Companies", "value": "0", "change": None, "state": "normal"}],
            "changes": [],
            "watch_timeline": [],
            "at_a_glance": []
        }

    companies = _get_company_map(db, company_ids)
    attention_map = _get_attention_map(db, company_ids)
    attention_history_map = _get_attention_history_map(db, company_ids)
    sessions_map = _get_latest_session_map(db, company_ids)
    watchpoints_map = _get_active_watchpoints(db, company_ids)
    evidence_counts = _get_verified_evidence_count(db, company_ids)
    recent_timeline = _get_recent_timeline(db, company_ids, limit=10)

    # Derive verdict
    verdict, verdict_detail = _derive_verdict(attention_map, recent_timeline, watchpoints_map)

    # KPIs
    needs_attention = sum(1 for s in attention_map.values() if s.state in ("review", "reassess"))
    active_watchpoint_count = sum(len(wps) for wps in watchpoints_map.values())
    total_evidence = sum(evidence_counts.values())

    kpis = [
        {"label": "Companies", "value": str(len(company_ids)), "change": None, "state": "normal"},
        {"label": "Need Attention", "value": str(needs_attention), "change": f"of {len(company_ids)}", "state": "warning" if needs_attention > 0 else "normal"},
        {"label": "Active Watchpoints", "value": str(active_watchpoint_count), "change": None, "state": "warning" if active_watchpoint_count > 0 else "normal"},
        {"label": "Verified Evidence", "value": str(total_evidence), "change": None, "state": "normal"},
    ]

    # What Changed
    ACTIONABLE_TYPES = {"earnings", "regulatory", "management_change", "material_event", "merger_acquisition", "policy"}
    changes = []
    for event in recent_timeline:
        company = companies.get(event.company_id)
        if not company:
            continue
        attention = attention_map.get(event.company_id)
        changes.append({
            "company_symbol": company.symbol,
            "company_name": company.name,
            "headline": event.title,
            "detail": event.impact_summary or event.description or "",
            "event_type": event.event_type,
            "event_date": event.event_date.isoformat() if event.event_date else "",
            "attention_state": attention.state if attention else None,
            "action_required": event.event_type in ACTIONABLE_TYPES
        })

    # Watch Timeline
    watch_timeline = []
    for cid in company_ids:
        company = companies.get(cid)
        if not company:
            continue
        for wp in watchpoints_map.get(cid, []):
            history = attention_history_map.get(cid)
            watch_timeline.append({
                "id": wp.id,
                "company_symbol": company.symbol,
                "company_name": company.name,
                "description": wp.description,
                "category": wp.category,
                "frequency": wp.frequency,
                "priority": wp.priority,
                "is_active": wp.is_active,
                "triggered_at": history.triggered_at.isoformat() if history and history.triggered_at else None
            })
    watch_timeline.sort(key=lambda x: x["priority"])

    # At-a-Glance positions
    at_a_glance = []
    for pc in pcs:
        company = companies.get(pc.company_id)
        if not company:
            continue
        attention = attention_map.get(pc.company_id)
        session = sessions_map.get(pc.company_id)
        at_a_glance.append({
            "company_id": company.id,
            "company_symbol": company.symbol,
            "company_name": company.name,
            "sector": company.sector,
            "attention_state": attention.state if attention else None,
            "attention_rationale": attention.rationale if attention else None,
            "latest_confidence": session.confidence if session else None,
            "latest_session_date": session.created_at.isoformat() if session and session.created_at else None,
            "watchpoints_active": len(watchpoints_map.get(pc.company_id, [])),
            "evidence_verified": evidence_counts.get(pc.company_id, 0),
            "thesis_intact_summary": session.thesis_intact[:120] + "..." if session and session.thesis_intact and len(session.thesis_intact) > 120 else (session.thesis_intact if session else None)
        })

    return {
        "date": date.today().isoformat(),
        "generated_at": datetime.utcnow(),
        "verdict": verdict,
        "verdict_detail": verdict_detail,
        "kpis": kpis,
        "changes": changes,
        "watch_timeline": watch_timeline,
        "at_a_glance": at_a_glance
    }
