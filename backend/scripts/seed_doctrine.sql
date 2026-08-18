-- Seed doctrine data for Atlas
-- Run after migrations + RLS policies

INSERT INTO doctrine (category, title, content, version) VALUES
('accounting', 'Free Cash Flow',
 'Free cash flow (FCF) is the cash a company generates after accounting for cash outflows to support operations and capital expenditures. '
 'FCF = Operating Cash Flow − Capital Expenditures. '
 'Sustained positive FCF indicates the business can fund growth internally without relying on debt or equity dilution.',
 '1.0.0'),

('accounting', 'Leverage Interpretation',
 'Leverage measures the degree to which a company uses borrowed money. '
 'Debt-to-equity ratio above 2x warrants scrutiny — not because it is automatically bad, but because it narrows the margin for error. '
 'A low-debt balance sheet in a capital-intensive industry is often a sign of conservative management rather than weakness.',
 '1.0.0'),

('valuation', 'P/E Ratio Context',
 'A P/E ratio is meaningless without context. Compare against the company''s own historical range, its sector peers, and the cost of equity. '
 'A high P/E may indicate growth expectations or overvaluation. A low P/E may signal a bargain or a deteriorating business. '
 'Always check: Is the earnings base sustainable?',
 '1.0.0'),

('valuation', 'Return on Equity',
 'ROE measures how efficiently a company generates profits from shareholder capital. '
 'Consistently high ROE (above 15%) over 5+ years often signals a durable competitive advantage. '
 'However, extremely high ROE driven primarily by debt is a red flag — leverage inflates ROE artificially.',
 '1.0.0'),

('sector-fmcg', 'FMCG Margin Dynamics',
 'FMCG margins are sensitive to input costs, distribution reach, and brand pricing power. '
 'A 100-200 bps margin decline in a single quarter due to GST destocking or input inflation is often transient. '
 'The key question is whether the company can pass on cost increases to consumers without volume loss.',
 '1.0.0'),

('sector-it', 'IT Services Deal Pipeline',
 'IT services growth is driven by deal TCV (Total Contract Value), deal duration, and utilization rates. '
 'Large deal wins (>$100M TCV) provide revenue visibility but also create client concentration risk. '
 'Margin expansion in IT services typically comes from pyramid optimization, delivery efficiency, and BPM mix improvement — not volume alone.',
 '1.0.0'),

('sector-power', 'Power Sector Capital Intensity',
 'Power generation and transmission are capital-intensive sectors. '
 'Key metrics: PLF (Plant Load Factor), tariff escalation, PPAs (Power Purchase Agreements), and regulatory approvals. '
 'A project delay due to land acquisition or environmental clearance is common and should be assessed against the original project timeline, not just cost overruns.',
 '1.0.0'),

('general', 'Management Guidance Interpretation',
 'Management guidance should be treated as informed opinion, not fact. '
 'Assess whether past guidance was accurate. Conservative management that consistently exceeds expectations is often more trustworthy than aggressive management that misses. '
 'Pay attention to what management does NOT say — omitted guidance is often more revealing than explicit guidance.',
 '1.0.0'),

('general', 'Information Half-Life',
 'Different information has different relevance windows. '
 'Intraday price movements: hours. Earnings results: weeks to months. '
 'Management commentary on strategy: quarters to years. '
 'Competitive moat analysis: years. '
 'Applying the wrong weight to information based on its half-life is a common investor error.',
 '1.0.0'),

('general', 'Evidence vs Opinion',
 'Evidence describes what happened. Opinion explains why it matters. '
 'Atlas distinguishes between verified evidence (official filings, regulatory data) and contextual opinion (analyst commentary, news framing). '
 'Conclusions should always trace back to evidence, and the evidence trail should be auditable.',
 '1.0.0');
