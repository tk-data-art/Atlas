"""Seed ITC Q1 FY27 data into SQLite database"""
import sys
import os
from datetime import date
import bcrypt

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import engine, Base, SessionLocal
from app.models import User, Company, Evidence, Doctrine


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        hashed = bcrypt.hashpw(b"demo123", bcrypt.gensalt()).decode()

        user = User(
            id="user-demo-1",
            email="demo@atlas.in",
            name="Demo User",
            hashed_password=hashed,
        )
        db.merge(user)

        # Create ITC company
        company = Company(
            id="company-itc-1",
            symbol="ITC",
            name="ITC Limited",
            exchange="NSE",
            sector="FMCG / Diversified",
            isin="INE154A01020",
            description="India's largest diversified conglomerate — cigarettes, FMCG, hotels, paperboards, agri-business",
        )
        db.merge(company)
        db.flush()

        # Evidence 1: Q1 FY27 Earnings
        evidence1 = Evidence(
            company_id=company.id,
            source_type="bse_filing",
            source_name="BSE Corporate Filings",
            document_type="quarterly_results",
            document_date=date(2026, 8, 12),
            title="ITC Q1 FY27 — Standalone and Consolidated Financial Results",
            raw_content="""ITC Limited reported Q1 FY27 standalone revenue from operations at ₹21,226 crore, up 7.1% YoY. Standalone PAT at ₹5,089 crore, up 1.7% YoY. EBITDA margin at 38.2%, contracting 88 bps YoY.

Cigarette segment revenue grew 6.3% YoY to ₹7,853 crore, with segment PBIT at ₹4,012 crore (margin 51.1%), broadly stable.

FMCG-others segment revenue grew 4.2% YoY to ₹4,512 crore, but segment PBIT remained marginally negative at -₹42 crore, compared to -₹28 crore in Q1 FY26. Margin pressure continues.

Hotels segment revenue surged 14.8% YoY to ₹951 crore with PBIT of ₹198 crore, strong recovery from Q1 FY26.

Paperboards segment revenue ₹2,142 crore (+3.8% YoY), PBIT at ₹421 crore.

Agri-business revenue ₹4,128 crore (-2.1% YoY) due to lower leaf tobacco exports.

Total expenses grew 8.4% YoY, outpacing revenue growth — driving margin compression.

Key risk: sustained cigarette volume growth dependent on pricing power and tax stability.""",
            confidence="High",
            status="verified",
            jurisdiction="India",
            tags=["Q1FY27", "earnings", "BSE filing", "standalone"],
            extra_metadata={"tier": "Tier 1", "quarter": "Q1 FY27", "fiscal_year": "FY27", "currency": "INR"},
        )
        db.merge(evidence1)

        # Evidence 2: Management commentary
        evidence2 = Evidence(
            company_id=company.id,
            source_type="earnings_call_transcript",
            source_name="ITC Investor Relations",
            document_type="management_commentary",
            document_date=date(2026, 8, 14),
            title="ITC Q1 FY27 — Earnings Call Transcript Highlights",
            raw_content="""Management attributed FMCG-others margin pressure to (a) elevated A&P spend behind new launches, (b) commodity cost pressures in personal care and packaged foods, (c) muted rural demand. Guides to A&P moderation in H2 FY27.

Cigarettes: management stated pricing has been rational, no immediate need for price hikes. Volume growth described as "modest but steady."

Hotels: expects sustained momentum; commissioning of new properties in H2 FY27 will add capacity.

Confectionery, dairy, snacks: continue to be drag on FMCG-others margins. Strategic review under way.""",
            confidence="High",
            status="verified",
            jurisdiction="India",
            tags=["management commentary", "Q1FY27", "earnings call"],
            extra_metadata={"tier": "Tier 2", "quarter": "Q1 FY27", "source_type": "transcript"},
        )
        db.merge(evidence2)

        # Evidence 3: GST/tax environment
        evidence3 = Evidence(
            company_id=company.id,
            source_type="sebi_filing",
            source_name="SEBI / BSE Filings",
            document_type="regulatory_disclosure",
            document_date=date(2026, 7, 22),
            title="Union Budget FY27 — GST Council leaves cigarette taxation unchanged",
            raw_content="""No change in National Calamity Contingency Duty (NCCD) on cigarettes in FY27 Union Budget. GST Council deferred review of cigarette GST rate (currently 28% + compensation cess up to ₹4,170 per 1,000 sticks).

Implication: stable pricing power for ITC in the near term. Key medium-term risk remains the next GST Council review.""",
            confidence="High",
            status="verified",
            jurisdiction="India",
            tags=["GST", "taxation", "regulatory", "cigarette"],
            extra_metadata={"tier": "Tier 1", "policy": "Union Budget FY27"},
        )
        db.merge(evidence3)

        # Doctrine
        doctrines = [
            Doctrine(
                category="margin_analysis",
                title="Interpreting Operating Margin Trends",
                content="Operating margin is a primary indicator of pricing power and cost discipline. A margin contraction of more than 50 bps YoY in a single quarter warrants attention. Persistent margin compression (>3 consecutive quarters) suggests structural pressure. Compare segment-level margins to assess whether pressure is broad-based or concentrated.",
                version="1.0",
                is_active=True,
            ),
            Doctrine(
                category="segment_analysis",
                title="Segment PBIT as the Cleanest Profitability View",
                content="For diversified Indian conglomerates, segment PBIT is more informative than consolidated margins because it isolates each business's economic reality. Negative segment PBIT in consumer-facing businesses is acceptable only during the first 5-7 years of a new category. Persistent negative PBIT beyond that window signals strategic failure.",
                version="1.0",
                is_active=True,
            ),
            Doctrine(
                category="thesis_evaluation",
                title="The Long-Term Investment Thesis Test",
                content="For long-term investors, the thesis must answer: (1) What is the durable competitive advantage? (2) Is management allocating capital well? (3) Are the structural growth drivers intact? Quarterly earnings can be noise — they matter only when they alter one of these three questions.",
                version="1.0",
                is_active=True,
            ),
            Doctrine(
                category="evidence_evaluation",
                title="Source Hierarchy for Indian Equities",
                content="BSE/NSE filings and company IR pages are Tier 1 — primary, regulatory, verifiable. Management transcripts and investor presentations are Tier 2 — direct management view. Financial news from Reuters, Bloomberg, Mint, ET, BS is Tier 3 — context only. Analyst reports and social media are Tier 4-5 — opinion and sentiment, not evidence.",
                version="1.0",
                is_active=True,
            ),
        ]
        for d in doctrines:
            db.merge(d)

        db.commit()
        print("✓ Seeded: 1 user, 1 company (ITC), 3 evidence records, 4 doctrine articles")

    finally:
        db.close()


if __name__ == "__main__":
    seed()
