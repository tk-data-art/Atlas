import re
from datetime import datetime
from app.config import settings
from app.database import SessionLocal
from app.models import Evidence, Doctrine, ReasoningSession

ADEL_PROMPT = """You are ADEL — Atlas Deliberation Engine. Your role is to reason over verified evidence and investment doctrine to answer five questions for an investor.

COMPANY: {company_name} ({symbol})
SECTOR: {sector}
EXCHANGE: {exchange}

EVIDENCE:
{evidence_block}

DOCTRINE:
{doctrine_block}

INSTRUCTIONS:
Answer each of the five questions below. Keep answers concise (3-6 sentences each). Use only the evidence provided. If evidence is insufficient, say so. Do not predict stock prices. Do not recommend buy/sell. Focus on clarity and reasoning.

Respond in exactly this JSON structure:
{{
  "what_changed": "<answer>",
  "why_it_matters": "<answer>",
  "should_act": "<answer>",
  "watch_next": "<answer>",
  "thesis_intact": "<answer>",
  "confidence": "<High|Medium|Low>",
  "rationale": "<one sentence on why this confidence level>"
}}

FIVE QUESTIONS:

1. WHAT CHANGED?
   Identify the meaningful changes in this company's business, financials, or environment based ONLY on the evidence provided. State facts. No opinion yet.

2. WHY DOES IT MATTER?
   Explain the significance of these changes. What is the real impact on the business? Connect the facts to business outcomes. One-time vs. structural?

3. SHOULD I ACT?
   Does this information require the investor's attention or action? Be direct. If no action is needed, say so. If action is warranted, specify what kind.

4. WHAT SHOULD I WATCH NEXT?
   Identify the next relevant signal, metric, event, or risk that will confirm or refute the current reading. Be specific about timing.

5. IS MY LONG-TERM THESIS STILL INTACT?
   Has the fundamental reason for owning this investment strengthened, weakened, or remained intact? State clearly: Yes, No, or Under Review. Explain why.
"""


_client = None

def _get_client():
    global _client
    if _client is not None:
        return _client
    if not settings.GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY not configured")
    from google import genai
    _client = genai.Client(api_key=settings.GEMINI_API_KEY)
    return _client


def load_evidence(company_id: str) -> list[Evidence]:
    db = SessionLocal()
    try:
        return db.query(Evidence).filter(
            Evidence.company_id == company_id,
            Evidence.status == "verified"
        ).order_by(Evidence.document_date.desc()).limit(20).all()
    finally:
        db.close()


def load_doctrine() -> list[Doctrine]:
    db = SessionLocal()
    try:
        return db.query(Doctrine).filter(Doctrine.is_active == True).order_by(Doctrine.category).all()
    finally:
        db.close()


def format_evidence(evidence_list: list[Evidence]) -> str:
    if not evidence_list:
        return "No verified evidence available."
    lines = []
    for i, e in enumerate(evidence_list, 1):
        tier = "Tier 3"
        if e.metadata and isinstance(e.metadata, dict):
            tier = e.metadata.get("tier", "Tier 3")
        date = e.document_date or "unknown"
        source = e.source_name or "Unknown"
        title = e.title or ""
        content = e.raw_content or ""
        lines.append(f"[{i}] [{tier}] {source} ({date}) — {title}\n{content[:800]}")
    return "\n\n".join(lines)


def format_doctrine(doctrine_list: list[Doctrine]) -> str:
    if not doctrine_list:
        return "No doctrine loaded."
    lines = []
    for d in doctrine_list:
        lines.append(f"[{d.category}] {d.title} (v{d.version})\n{d.content[:500]}")
    return "\n\n".join(lines)


def parse_response(text: str) -> dict:
    try:
        match = re.search(r'\{.*\}', text, re.DOTALL)
        if match:
            return __import__('json').loads(match.group())
    except Exception:
        pass
    return {
        "what_changed": text[:500],
        "why_it_matters": "Could not parse structured response.",
        "should_act": "Review manually.",
        "watch_next": "Pending.",
        "thesis_intact": "Unknown — manual review required.",
        "confidence": "Low",
        "rationale": "Response could not be parsed into structured format.",
    }


def deliberate(company_id: str, company_symbol: str, company_name: str,
               sector: str = "", exchange: str = "NSE") -> dict:
    evidence_list = load_evidence(company_id)
    doctrine_list = load_doctrine()

    evidence_block = format_evidence(evidence_list)
    doctrine_block = format_doctrine(doctrine_list)

    prompt = ADEL_PROMPT.format(
        company_name=company_name,
        symbol=company_symbol,
        sector=sector or "Unknown",
        exchange=exchange,
        evidence_block=evidence_block,
        doctrine_block=doctrine_block,
    )

    response = _get_client().models.generate_content(
        model="gemini-3.1-flash-lite",
        contents=prompt,
    )

    response_text = response.text
    parsed = parse_response(response_text)

    evidence_ids = [e.id for e in evidence_list]
    doctrine_versions = [f"{d.category}:{d.version}" for d in doctrine_list]

    db = SessionLocal()
    try:
        session = ReasoningSession(
            company_id=company_id,
            evidence_ids=evidence_ids,
            doctrine_versions=doctrine_versions,
            what_changed=parsed.get("what_changed", ""),
            why_it_matters=parsed.get("why_it_matters", ""),
            should_act=parsed.get("should_act", ""),
            watch_next=parsed.get("watch_next", ""),
            thesis_intact=parsed.get("thesis_intact", ""),
            confidence=parsed.get("confidence", "Low"),
            model_version="gemini-2.5-flash-lite-v1",
            status="published",
            published_at=datetime.utcnow(),
        )
        db.add(session)
        db.commit()
        db.refresh(session)
    finally:
        db.close()

    return {
        "session": {
            "id": session.id,
            "company_id": session.company_id,
            "what_changed": session.what_changed,
            "why_it_matters": session.why_it_matters,
            "should_act": session.should_act,
            "watch_next": session.watch_next,
            "thesis_intact": session.thesis_intact,
            "confidence": session.confidence,
            "model_version": session.model_version,
            "evidence_ids": evidence_ids,
            "doctrine_versions": doctrine_versions,
            "published_at": session.published_at.isoformat() if session.published_at else None,
            "created_at": session.created_at.isoformat() if session.created_at else None,
        },
        "raw_response": response_text,
        "evidence_count": len(evidence_list),
        "doctrine_count": len(doctrine_list),
    }
