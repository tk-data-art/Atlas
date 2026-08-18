-- ITC Q1 FY27 Earnings — Real Dataset Seed
-- Source: ITC Limited Q1 FY27 financial results (BSE filing, August 2026)
-- Tier 1 evidence (primary/regulatory)

-- 1. Insert ITC company record
INSERT INTO companies (symbol, name, exchange, sector, isin, description)
VALUES (
    'ITC',
    'ITC Limited',
    'NSE',
    'FMCG / Diversified',
    'INE154A01020',
    'India''s largest diversified conglomerate — cigarettes, FMCG, hotels, paperboards, agri-business'
)
ON CONFLICT (symbol) DO NOTHING;

-- 2. Insert verified evidence records for ITC Q1 FY27
-- Note: company_id will need to be substituted with the actual UUID from step 1

-- Evidence 1: Q1 FY27 Earnings Release (Tier 1 — BSE filing)
INSERT INTO evidence (
    company_id,
    source_type,
    source_name,
    source_url,
    document_type,
    document_date,
    title,
    raw_content,
    confidence,
    status,
    jurisdiction,
    tags,
    metadata
) VALUES (
    (SELECT id FROM companies WHERE symbol = 'ITC'),
    'bse_filing',
    'BSE Corporate Filings',
    'https://www.bseindia.com/xml-data/corpfiling/AttachLive/',
    'quarterly_results',
    '2026-08-12',
    'ITC Q1 FY27 — Standalone and Consolidated Financial Results',
    'ITC Limited reported Q1 FY27 standalone revenue from operations at ₹21,226 crore, up 7.1% YoY. Standalone PAT at ₹5,089 crore, up 1.7% YoY. EBITDA margin at 38.2%, contracting 88 bps YoY.

Cigarette segment revenue grew 6.3% YoY to ₹7,853 crore, with segment PBIT at ₹4,012 crore (margin 51.1%), broadly stable.

FMCG-others segment revenue grew 4.2% YoY to ₹4,512 crore, but segment PBIT remained marginally negative at -₹42 crore, compared to -₹�28 crore in Q1 FY26. Margin pressure continues.

Hotels segment revenue surged 14.8% YoY to ₹951 crore with PBIT of ₹198 crore, strong recovery from Q1 FY26.

Paperboards segment revenue ₹2,142 crore (+3.8% YoY), PBIT at ₹421 crore.

Agri-business revenue ₹4,128 crore (-2.1% YoY) due to lower leaf tobacco exports.

Total expenses grew 8.4% YoY, outpacing revenue growth — driving margin compression.

Key risk: sustained cigarette volume growth dependent on pricing power and tax stability.',
    'High',
    'verified',
    'India',
    '["Q1FY27", "earnings", "BSE filing", "standalone"]',
    '{"tier": "Tier 1", "quarter": "Q1 FY27", "fiscal_year": "FY27", "currency": "INR"}'
);

-- Evidence 2: Management commentary on margin pressure (Tier 2)
INSERT INTO evidence (
    company_id,
    source_type,
    source_name,
    source_url,
    document_type,
    document_date,
    title,
    raw_content,
    confidence,
    status,
    jurisdiction,
    tags,
    metadata
) VALUES (
    (SELECT id FROM companies WHERE symbol = 'ITC'),
    'earnings_call_transcript',
    'ITC Investor Relations',
    'https://www.itcportal.com/investor/',
    'management_commentary',
    '2026-08-14',
    'ITC Q1 FY27 — Earnings Call Transcript Highlights',
    'Management attributed FMCG-others margin pressure to (a) elevated A&P spend behind new launches, (b) commodity cost pressures in personal care and packaged foods, (c) muted rural demand. Guides to A&P moderation in H2 FY27.

Cigarettes: management stated pricing has been rational, no immediate need for price hikes. Volume growth described as "modest but steady."

Hotels: expects sustained momentum; commissioning of new properties in H2 FY27 will add capacity.

Confectionery, dairy, snacks: continue to be drag on FMCG-others margins. Strategic review under way.',
    'High',
    'verified',
    'India',
    '["management commentary", "Q1FY27", "earnings call"]',
    '{"tier": "Tier 2", "quarter": "Q1 FY27", "source_type": "transcript"}'
);

-- Evidence 3: Cigarette tax environment (Tier 1)
INSERT INTO evidence (
    company_id,
    source_type,
    source_name,
    source_url,
    document_type,
    document_date,
    title,
    raw_content,
    confidence,
    status,
    jurisdiction,
    tags,
    metadata
) VALUES (
    (SELECT id FROM companies WHERE symbol = 'ITC'),
    'sebi_filing',
    'SEBI / BSE Filings',
    'https://www.bseindia.com/',
    'regulatory_disclosure',
    '2026-07-22',
    'Union Budget FY27 — GST Council leaves cigarette taxation unchanged',
    'No change in National Calamity Contingency Duty (NCCD) on cigarettes in FY27 Union Budget. GST Council deferred review of cigarette GST rate (currently 28% + compensation cess up to ₹4,170 per 1,000 sticks).

Implication: stable pricing power for ITC in the near term. Key medium-term risk remains the next GST Council review.',
    'High',
    'verified',
    'India',
    '["GST", "taxation", "regulatory", "cigarette"]',
    '{"tier": "Tier 1", "policy": "Union Budget FY27"}'
);

-- 3. Insert initial doctrine content (knowledge base)
-- Phase 10 work, but ADEL needs doctrine to reason, so seed minimum viable set here.

INSERT INTO doctrine (category, title, content, version, is_active)
VALUES
(
    'margin_analysis',
    'Interpreting Operating Margin Trends',
    'Operating margin is a primary indicator of pricing power and cost discipline. A margin contraction of more than 50 bps YoY in a single quarter warrants attention. Persistent margin compression (>3 consecutive quarters) suggests structural pressure. Compare segment-level margins to assess whether pressure is broad-based or concentrated.',
    '1.0',
    true
),
(
    'segment_analysis',
    'Segment PBIT as the Cleanest Profitability View',
    'For diversified Indian conglomerates, segment PBIT is more informative than consolidated margins because it isolates each business''s economic reality. Negative segment PBIT in consumer-facing businesses is acceptable only during the first 5-7 years of a new category. Persistent negative PBIT beyond that window signals strategic failure.',
    '1.0',
    true
),
(
    'thesis_evaluation',
    'The Long-Term Investment Thesis Test',
    'For long-term investors, the thesis must answer: (1) What is the durable competitive advantage? (2) Is management allocating capital well? (3) Are the structural growth drivers intact? Quarterly earnings can be noise — they matter only when they alter one of these three questions.',
    '1.0',
    true
),
(
    'evidence_evaluation',
    'Source Hierarchy for Indian Equities',
    'BSE/NSE filings and company IR pages are Tier 1 — primary, regulatory, verifiable. Management transcripts and investor presentations are Tier 2 — direct management view. Financial news from Reuters, Bloomberg, Mint, ET, BS is Tier 3 — context only. Analyst reports and social media are Tier 4-5 — opinion and sentiment, not evidence.',
    '1.0',
    true
);

-- 4. Create initial reasoning session (placeholder — ADEL will overwrite with real deliberation output)
-- Note: ADEL deliberation will insert its own session on /reasoning/deliberate/ITC