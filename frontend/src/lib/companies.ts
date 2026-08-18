export interface Company {
  key: string;
  symbol: string;
  name: string;
  sector: string;
  exchange: string;
  assessed: string;
  attention: "Clear" | "Warming" | "Heating" | "Hot";
  attentionColor: string;
  reason: string;
  openingStatement: string;
  judgment: string;
  watchLevel: string;
  portfolioIds: string[];
  snapshot: { label: string; value: string; change: string; positive: boolean | null }[];
  bearings: { title: string; body: string; evidence?: string }[];
  signal: string[];
  evidence: { num: string; tier: string; text: string; age: string }[];
  weekChange: string;
}

export const COMPANIES: Company[] = [
  {
    key: "itc",
    symbol: "ITC",
    name: "ITC Ltd.",
    sector: "FMCG · Cigarettes · Hotels · Paper",
    exchange: "NSE",
    assessed: "Aug 11, 2026",
    attention: "Warming",
    attentionColor: "#D97706",
    reason: "Margin compression flagged in Q1 FY27 results. FMCG growth offsetting tobacco decline temporarily.",
    openingStatement: "ITC Ltd — FMCG margin compression in Q1, but the thesis remains intact if margins recover within two quarters.",
    judgment: "Q1 FY27 margins compressed on tobacco volume decline, but FMCG growth and hotel recovery keep the overall thesis intact.",
    watchLevel: "Watch",
    portfolioIds: ["1"],
    snapshot: [
      { label: "Revenue", value: "₹18,432 Cr", change: "+4.2%", positive: true },
      { label: "Net Profit", value: "₹4,123 Cr", change: "−2.8%", positive: false },
      { label: "EBITDA Margin", value: "28.4%", change: "−180 bps", positive: false },
      { label: "P/E", value: "22.4x", change: "", positive: null },
    ],
    bearings: [
      { title: "What Changed", body: "Q1 FY27 standalone revenue <strong>₹18,432 Cr</strong> (+4.2% YoY), but EBITDA margin compressed 180bps to 28.4%. Tobacco volume declined 6.2% due to GST-related channel destocking. FMCG segment grew 12.1%, hotels recovered to 78% pre-COVID occupancy.", evidence: "[NSE Filing · Tier 1 · Aug 8]" },
      { title: "Why It Matters", body: "The margin compression is driven by a <strong>one-time destocking event</strong> in cigarettes, not a structural decline. FMCG is accelerating and hotels are recovering — both offset tobacco headwinds.", evidence: "[Management Call · Tier 2 · Aug 8]" },
      { title: "Should I Act", body: "<strong>Hold.</strong> No immediate action. Set re-evaluation trigger at ₹420 (15% below current).", evidence: "[Atlas Assessment · Tier 1 · Aug 11]" },
      { title: "What to Watch", body: "1. Q2 cigarette volume recovery (Nov 2026)<br/>2. Hotel ARR trajectory through festive season<br/>3. FMCG margin expansion through Q3<br/>4. Regulatory changes to tobacco taxation", evidence: "" },
      { title: "Thesis Intact", body: "<strong>Yes.</strong> FMCG diversification provides structural buffer. Hotel recovery ahead of plan. Full thesis review only if tobacco volumes decline for 2 consecutive quarters.", evidence: "" },
    ],
    signal: [
      "Q2 cigarette volume recovery — <strong>next NSE filing Nov 2026</strong>",
      "Hotel ARR trend — Q1 jump may normalize in Q2",
      "FMCG margin through festive demand cycle",
      "Regulatory risk: tobacco taxation revision",
    ],
    evidence: [
      { num: "01", tier: "Official", text: "Q1 FY27 standalone revenue ₹18,432 Cr (+4.2%). EBITDA margin 28.4% (−180 bps).", age: "3d ago" },
      { num: "02", tier: "Management", text: 'Chairman flagged "temporary destocking" in cigarettes. FMCG growth at 12.1%.', age: "2d ago" },
      { num: "03", tier: "News", text: "GST council meeting minutes show no immediate tobacco tax change.", age: "1d ago" },
      { num: "04", tier: "Analyst", text: "CLSA maintained OP with target ₹480. Motilal cut to ₹430 citing margin risk.", age: "12h ago" },
      { num: "05", tier: "Sentiment", text: "Institutional ownership +1.2ppt. FII flows +₹340 Cr this month.", age: "LIVE" },
    ],
    weekChange: "Attention: Warming · Margin compression flagged",
  },
  {
    key: "tatasteel",
    symbol: "TATASTEEL",
    name: "Tata Steel Ltd.",
    sector: "Metals · Steel",
    exchange: "NSE",
    assessed: "Aug 9, 2026",
    attention: "Heating",
    attentionColor: "#C2410C",
    reason: "Steel prices below cost floor. Global index down 12% this quarter. Structural margin pressure.",
    openingStatement: "Tata Steel Ltd — Steel prices have fallen below the cost floor, and the margin pressure now appears structural rather than cyclical.",
    judgment: "Steel prices have fallen below cost floor. Global index down 12% this quarter. Margin pressure appears structural, not cyclical. Thesis reassessment required.",
    watchLevel: "Alert",
    portfolioIds: ["1"],
    snapshot: [
      { label: "Revenue", value: "₹48,210 Cr", change: "−3.4%", positive: false },
      { label: "EBITDA Margin", value: "12.1%", change: "−480 bps", positive: false },
      { label: "Debt / Equity", value: "0.82x", change: "", positive: null },
      { label: "P/E", value: "8.6x", change: "", positive: null },
    ],
    bearings: [
      { title: "What Changed", body: "Global steel prices <strong>−12%</strong> this quarter. EBITDA margin compressed 480bps to 12.1%.", evidence: "[NSE Filing · Tier 1 · Aug 7]" },
      { title: "Why It Matters", body: "The margin compression is <strong>structural, not cyclical</strong>. China demand weak. Cost floor estimated at $520/tonne — current spot at $485.", evidence: "[Industry Report · Tier 3 · Aug 8]" },
      { title: "Should I Act", body: "<strong>Reassess thesis.</strong> Reduce position by 30% if price does not recover above ₹180 within 2 quarters.", evidence: "[Atlas Assessment · Tier 1 · Aug 9]" },
      { title: "What to Watch", body: "1. Global steel price index weekly<br/>2. China PMI and infrastructure stimulus<br/>3. Tata Steel Europe restructuring<br/>4. Indian import duty changes on steel", evidence: "" },
      { title: "Thesis Intact", body: "<strong>No — under review.</strong> Hold existing position but do not add until global prices stabilize above $550/tonne.", evidence: "" },
    ],
    signal: [
      "Global steel price index — <strong>watch weekly</strong> for stabilization above $550",
      "China PMI — indicator of demand recovery",
      "Tata Steel Europe restructuring — cost reduction timeline",
      "Indian import duty policy — government support signal",
    ],
    evidence: [
      { num: "01", tier: "Official", text: "Q1 FY27 revenue ₹48,210 Cr (−3.4% YoY). EBITDA margin 12.1% (−480 bps).", age: "5d ago" },
      { num: "02", tier: "News", text: "Global steel prices at 2-year low. China steel exports up 18% this quarter.", age: "4d ago" },
      { num: "03", tier: "Analyst", text: "Morgan Stanley downgraded to UW. Target cut ₹160 → ₹130.", age: "2d ago" },
      { num: "04", tier: "Management", text: 'MD flagged "challenging environment" in earnings call.', age: "3d ago" },
      { num: "05", tier: "Sentiment", text: "Social mentions +34% (negative). FII outflows −₹210 Cr this month.", age: "LIVE" },
    ],
    weekChange: "Attention: Heating · Steel prices below cost floor",
  },
  {
    key: "hdfcbank",
    symbol: "HDFCBANK",
    name: "HDFC Bank Ltd.",
    sector: "Banking",
    exchange: "NSE",
    assessed: "Aug 10, 2026",
    attention: "Clear",
    attentionColor: "#5F8B7F",
    reason: "Merger integration progressing. CASA ratio improved 180bps.",
    openingStatement: "HDFC Bank Ltd — Merger integration is progressing ahead of schedule, and early metrics are better than expected.",
    judgment: "HDFC Bank merger integration is progressing on track. CASA ratio improved 180bps. No material concerns. Continue monitoring next quarterly filing.",
    watchLevel: "Normal",
    portfolioIds: ["1"],
    snapshot: [
      { label: "CASA Ratio", value: "44.2%", change: "+180 bps", positive: true },
      { label: "GNPA", value: "1.15%", change: "−10 bps", positive: true },
      { label: "Net Interest Margin", value: "4.35%", change: "+5 bps", positive: true },
      { label: "P/E", value: "18.2x", change: "", positive: null },
    ],
    bearings: [
      { title: "What Changed", body: "Q1 FY27 merger integration <strong>progressing on track</strong>. CASA ratio improved 180bps to 44.2%. GNPA improved 10bps to 1.15%.", evidence: "[NSE Filing · Tier 1 · Aug 9]" },
      { title: "Why It Matters", body: "The merger was the key risk. Early integration metrics are <strong>better than expected</strong>. CASA improvement is direct synergy from HDFC Ltd. customer base migration.", evidence: "[Management Call · Tier 2 · Aug 9]" },
      { title: "Should I Act", body: "<strong>No action.</strong> Continue holding. Set review trigger if CASA ratio drops below 40% or GNPA rises above 1.5%.", evidence: "[Atlas Assessment · Tier 1 · Aug 10]" },
      { title: "What to Watch", body: "1. Q2 merger integration — cross-sell ratios<br/>2. Credit growth trajectory<br/>3. NIM sustainability in rising rate environment", evidence: "" },
      { title: "Thesis Intact", body: "<strong>Yes.</strong> Merger thesis holding. Integration ahead of schedule. No action required.", evidence: "" },
    ],
    signal: [
      "Q2 merger integration metrics — cross-sell ratios key indicator",
      "Credit growth trajectory — housing vs. other segments",
      "NIM sustainability in rising rate environment",
      "Regulatory guidance on bank consolidation timeline",
    ],
    evidence: [
      { num: "01", tier: "Official", text: "Q1 FY27 CASA 44.2% (+180bps). GNPA 1.15% (−10bps). NIM 4.35%.", age: "1d ago" },
      { num: "02", tier: "Management", text: 'MD: "Integration 6 months ahead of schedule." Deposit growth 14.2%.', age: "1d ago" },
      { num: "03", tier: "News", text: "RBI keeps repo rate unchanged at 6.5%. Positive for NIM outlook.", age: "2d ago" },
      { num: "04", tier: "Analyst", text: "Morgan Stanley LW with target ₹1,800. Consensus target ₹1,650.", age: "3d ago" },
      { num: "05", tier: "Sentiment", text: "Institutional ownership stable at 58.2%. No material FII flow change.", age: "1d ago" },
    ],
    weekChange: "Attention: Clear · Merger integration on track",
  },
  {
    key: "sbin",
    symbol: "SBIN",
    name: "State Bank of India",
    sector: "Banking · PSU",
    exchange: "NSE",
    assessed: "Aug 7, 2026",
    attention: "Clear",
    attentionColor: "#5F8B7F",
    reason: "PSU bank momentum continuing. NIM expansion. Asset quality improving.",
    openingStatement: "State Bank of India — Strong operating performance continues, with NIM expansion and asset quality at an eight-year low.",
    judgment: "SBI continues to show strong operating performance. NIM expanded 15bps to 3.1%. GNPA at 2.1% — lowest in 8 years. Digital banking growth accelerating.",
    watchLevel: "Normal",
    portfolioIds: ["1"],
    snapshot: [
      { label: "Revenue", value: "₹1.65L Cr", change: "+11.2%", positive: true },
      { label: "GNPA", value: "2.1%", change: "−25 bps", positive: true },
      { label: "NIM", value: "3.1%", change: "+15 bps", positive: true },
      { label: "P/E", value: "8.4x", change: "", positive: null },
    ],
    bearings: [
      { title: "What Changed", body: "Q1 FY27 revenue <strong>₹1.65L Cr</strong> (+11.2% YoY). GNPA at 2.1%, lowest in 8 years. NIM expanded 15bps to 3.1%. Digital transactions up 28%.", evidence: "[NSE Filing · Tier 1 · Aug 6]" },
      { title: "Why It Matters", body: "SBI is the <strong>bellwether for PSU banking</strong>. Its asset quality improvement signals sector-wide recovery. Digital growth reduces operating costs.", evidence: "[Management Call · Tier 2 · Aug 6]" },
      { title: "Should I Act", body: "<strong>Hold.</strong> PSU bank rally has legs. Continue monitoring.", evidence: "[Atlas Assessment · Tier 1 · Aug 7]" },
      { title: "What to Watch", body: "1. NIM sustainability if rates are cut<br/>2. Government recapitalization announcements<br/>3. Digital banking growth rates", evidence: "" },
      { title: "Thesis Intact", body: "<strong>Yes.</strong> PSU banking thesis holding. Monitor for rate cycle changes.", evidence: "" },
    ],
    signal: [
      "RBI rate decision — NIM sensitivity",
      "Government recapitalization plans",
      "Digital banking growth trajectory",
    ],
    evidence: [
      { num: "01", tier: "Official", text: "Q1 FY27 revenue ₹1.65L Cr (+11.2%). GNPA 2.1%. NIM 3.1%.", age: "4d ago" },
      { num: "02", tier: "Management", text: 'Chairman: "Digital transactions up 28%. NIM expansion sustainable."', age: "4d ago" },
      { num: "03", tier: "News", text: "Government may announce ₹50,000 Cr recapitalization in Budget.", age: "5d ago" },
      { num: "04", tier: "Analyst", text: "CLSA Buy with target ₹950. Consensus target ₹880.", age: "5d ago" },
      { num: "05", tier: "Sentiment", text: "FII holdings +1.5ppt this quarter. DII flows +₹620 Cr.", age: "4d ago" },
    ],
    weekChange: "Attention: Clear · PSU bank momentum",
  },
  {
    key: "ltim",
    symbol: "LTIM",
    name: "LTIMindtree Ltd.",
    sector: "IT · Technology",
    exchange: "NSE",
    assessed: "Aug 6, 2026",
    attention: "Clear",
    attentionColor: "#5F8B7F",
    reason: "Merger integration progressing well. Deal pipeline improving.",
    openingStatement: "LTIMindtree Ltd — Merger integration is ahead of schedule, and cross-sell opportunities are already emerging from the combined client base.",
    judgment: "LTI and Mindtree merger integration is progressing ahead of schedule. Cross-sell opportunities emerging. Deal pipeline improving. No concerns.",
    watchLevel: "Normal",
    portfolioIds: ["1"],
    snapshot: [
      { label: "Revenue", value: "₹8,932 Cr", change: "+9.8%", positive: true },
      { label: "EBIT Margin", value: "15.2%", change: "+60 bps", positive: true },
      { label: "Deal Pipeline", value: "$3.2B", change: "+$500M", positive: true },
      { label: "P/E", value: "22.1x", change: "", positive: null },
    ],
    bearings: [
      { title: "What Changed", body: "Q1 FY27 revenue <strong>₹8,932 Cr</strong> (+9.8% YoY, LTI standalone). EBIT margin expanded 60bps to 15.2%. Deal pipeline at $3.2B (+$500M QoQ).", evidence: "[NSE Filing · Tier 1 · Aug 5]" },
      { title: "Why It Matters", body: "Merger synergies <strong>ahead of schedule</strong>. Cross-sell from Mindtree's client base to LTI's capabilities working. Large deal pipeline rebuilding.", evidence: "[Management Call · Tier 2 · Aug 5]" },
      { title: "Should I Act", body: "<strong>Hold.</strong> Integration on track. No action needed.", evidence: "[Atlas Assessment · Tier 1 · Aug 6]" },
      { title: "What to Watch", body: "1. Merger cost synergy realization<br/>2. Large deal conversion rate<br/>3. Mindtree revenue retention", evidence: "" },
      { title: "Thesis Intact", body: "<strong>Yes.</strong> Merger thesis intact. Integration ahead of schedule.", evidence: "" },
    ],
    signal: [
      "Merger cost synergy realization",
      "Large deal TCV conversion",
      "Mindtree revenue retention rate",
    ],
    evidence: [
      { num: "01", tier: "Official", text: "Q1 FY27 revenue ₹8,932 Cr (+9.8%). EBIT margin 15.2%.", age: "5d ago" },
      { num: "02", tier: "Management", text: 'CEO: "Merger integration 6 months ahead of schedule."', age: "5d ago" },
      { num: "03", tier: "News", text: "Won $500M+ deal from US healthcare client.", age: "3d ago" },
      { num: "04", tier: "Analyst", text: "Morgan Stanley OW with target ₹7,200.", age: "4d ago" },
      { num: "05", tier: "Sentiment", text: "FII flows +₹180 Cr since merger completion.", age: "5d ago" },
    ],
    weekChange: "Attention: Clear · Integration ahead of schedule",
  },
  {
    key: "bpcl",
    symbol: "BPCL",
    name: "Bharat Petroleum Corp. Ltd.",
    sector: "Energy · Refining",
    exchange: "NSE",
    assessed: "Aug 7, 2026",
    attention: "Clear",
    attentionColor: "#5F8B7F",
    reason: "Refining margins stable. Petchem segment recovering.",
    openingStatement: "Bharat Petroleum — GRM expansion signals a turning downstream cycle, with petchem recovery adding support.",
    judgment: "Refining margins stable at $8/barrel. Petchem segment recovering. Downstream cycle supportive. No immediate concerns.",
    watchLevel: "Normal",
    portfolioIds: ["1"],
    snapshot: [
      { label: "Revenue", value: "₹1.12L Cr", change: "−2.1%", positive: false },
      { label: "GRM", value: "$8.1/bbl", change: "+$0.6", positive: true },
      { label: "Market Share", value: "14.8%", change: "+0.3pp", positive: true },
      { label: "P/E", value: "6.2x", change: "", positive: null },
    ],
    bearings: [
      { title: "What Changed", body: "Q1 FY27 revenue <strong>₹1.12L Cr</strong> (−2.1% YoY) but GRM expanded $0.6 to $8.1/bbl. Petchem segment recovering. Marketing margin stable.", evidence: "[NSE Filing · Tier 1 · Aug 6]" },
      { title: "Why It Matters", body: "Refining cycle <strong>turning</strong>. GRM expansion indicates better product pricing. Petchem recovery supports downstream earnings.", evidence: "[Management Call · Tier 2 · Aug 6]" },
      { title: "Should I Act", body: "<strong>Hold.</strong> Downstream cycle supportive. Monitor crude prices.", evidence: "[Atlas Assessment · Tier 1 · Aug 7]" },
      { title: "What to Watch", body: "1. Crude price trajectory<br/>2. GRM sustainability<br/>3. Petchem demand recovery<br/>4. Government divestment plans", evidence: "" },
      { title: "Thesis Intact", body: "<strong>Yes.</strong> Downstream thesis intact. GRM expansion supportive.", evidence: "" },
    ],
    signal: [
      "Crude price trajectory",
      "GRM sustainability — watch for compression",
      "Government disinvestment timeline",
      "Petchem demand recovery",
    ],
    evidence: [
      { num: "01", tier: "Official", text: "Q1 FY27 GRM $8.1/bbl (+$0.6). Revenue ₹1.12L Cr.", age: "4d ago" },
      { num: "02", tier: "Management", text: 'CMD: "Downstream cycle turning. Petchem recovery ahead."', age: "4d ago" },
      { num: "03", tier: "News", text: "Crude at $78/bbl — supportive of margins.", age: "3d ago" },
      { num: "04", tier: "Analyst", text: "I-Sec Buy with target ₹430. P/E expansion possible.", age: "5d ago" },
      { num: "05", tier: "Sentiment", text: "DII flows +₹210 Cr. Government disinvestment news impact.", age: "4d ago" },
    ],
    weekChange: "Attention: Clear · GRM expansion supportive",
  },
  {
    key: "reliance",
    symbol: "RELIANCE",
    name: "Reliance Industries Ltd.",
    sector: "Conglomerate",
    exchange: "NSE",
    assessed: "Aug 8, 2026",
    attention: "Clear",
    attentionColor: "#5F8B7F",
    reason: "Retail and digital segments showing steady growth. O2C margins stable.",
    openingStatement: "Reliance Industries — All conditions intact across Jio, Retail, and O2C; no action required.",
    judgment: "All conditions intact. Jio ARPU steady. Retail expanding with 4 new formats. O2C margins recovering. No action required.",
    watchLevel: "Normal",
    portfolioIds: ["1"],
    snapshot: [
      { label: "Revenue", value: "₹2.5L Cr", change: "+8.1%", positive: true },
      { label: "Net Profit", value: "₹19,247 Cr", change: "+12.3%", positive: true },
      { label: "Jio ARPU", value: "₹245", change: "+3.8%", positive: true },
      { label: "P/E", value: "24.1x", change: "", positive: null },
    ],
    bearings: [
      { title: "What Changed", body: "Q1 FY27 consolidated revenue <strong>₹2.5L Cr</strong> (+8.1%). Jio ARPU ₹245 (+3.8%). Retail revenue ₹27,100 Cr (+14.2%). O2C margins recovering.", evidence: "[NSE Filing · Tier 1 · Aug 7]" },
      { title: "Why It Matters", body: "Jio is reaching ARPU maturity, which <strong>supports margin stability</strong>. Retail segment is now the second-largest in India by revenue. O2C recovery driven by petrochemical cycle upturn.", evidence: "[Management Call · Tier 2 · Aug 7]" },
      { title: "Should I Act", body: "<strong>Hold.</strong> All segments performing. No action required.", evidence: "[Atlas Assessment · Tier 1 · Aug 8]" },
      { title: "What to Watch", body: "1. Jio ARPU trajectory — near ceiling?<br/>2. New energy capex timeline (gigafactory)<br/>3. Retail same-store growth<br/>4. O2C margin sustainability", evidence: "" },
      { title: "Thesis Intact", body: "<strong>Yes.</strong> All conditions intact. Diversified business model performing across all segments.", evidence: "" },
    ],
    signal: [
      "Jio ARPU ceiling — monitor for plateau",
      "New energy gigafactory — capex announcement timeline",
      "Retail same-store sales growth",
      "Petrochemical cycle duration",
    ],
    evidence: [
      { num: "01", tier: "Official", text: "Q1 FY27 revenue ₹2.5L Cr (+8.1%). Net profit ₹19,247 Cr (+12.3%).", age: "3d ago" },
      { num: "02", tier: "Management", text: 'Chairman: "New energy investments on track. Gigafactory announcement soon."', age: "3d ago" },
      { num: "03", tier: "News", text: "Jio Platforms signs MoU with Saudi Aramco for $50B investment.", age: "4d ago" },
      { num: "04", tier: "Analyst", text: "CLSA Buy with target ₹3,200. Consensus target ₹2,850.", age: "5d ago" },
      { num: "05", tier: "Sentiment", text: "FII holdings +1.5ppt this quarter. DII flows +₹800 Cr.", age: "3d ago" },
    ],
    weekChange: "Attention: Clear · All segments performing",
  },
  {
    key: "infosys",
    symbol: "INFY",
    name: "Infosys Ltd.",
    sector: "IT Services",
    exchange: "NSE",
    assessed: "Oct 16, 2025",
    attention: "Warming",
    attentionColor: "#D97706",
    reason: "Q2 earnings miss. Discretionary spending slowdown flagged.",
    openingStatement: "Infosys Ltd — A Q2 earnings miss and guidance cut have shifted the bearing to Review, but the core belief remains intact.",
    judgment: "Q2 earnings miss. Discretionary spending slowdown flagged. Bearing moved from Watch to Review.",
    watchLevel: "Alert",
    portfolioIds: ["1"],
    snapshot: [
      { label: "Revenue", value: "₹41,821 Cr", change: "+5.2%", positive: true },
      { label: "Net Profit", value: "₹6,138 Cr", change: "−1.7%", positive: false },
      { label: "EBIT Margin", value: "21.1%", change: "−170 bps", positive: false },
      { label: "P/E", value: "24.8x", change: "", positive: null },
    ],
    bearings: [
      { title: "What Changed", body: "Q2 FY26 revenue <strong>₹41,821 Cr</strong> (+5.2% YoY) but net profit declined 1.7% to ₹6,138 Cr. EBIT margin compressed 170bps to 21.1%. Guidance cut to 3–5% growth.", evidence: "[NSE Filing · Tier 1 · Oct 14]" },
      { title: "Why It Matters", body: "The guidance cut signals <strong>structural demand pressure</strong> in discretionary IT spend. BFSI and retail segments softening. Deal pipeline weakened.", evidence: "[Management Call · Tier 2 · Oct 14]" },
      { title: "Should I Act", body: "<strong>Review position.</strong> Monitor Q3 for margin recovery. Consider reducing if guidance is cut again.", evidence: "[Atlas Assessment · Tier 1 · Oct 16]" },
      { title: "What to Watch", body: "1. Q3 guidance update<br/>2. Large deal announcements<br/>3. BFSI spending trends<br/>4. Margin recovery trajectory", evidence: "" },
      { title: "Thesis Intact", body: "<strong>Strained.</strong> Margin compression is structural, not one-time. Core belief intact but confidence reduced.", evidence: "" },
    ],
    signal: [
      "Q3 guidance — <strong>next update in January 2026</strong>",
      "Large deal TCV — monitor for pipeline recovery",
      "BFSI discretionary spend trends",
      "Margin recovery — cost optimization effectiveness",
    ],
    evidence: [
      { num: "01", tier: "Official", text: "Q2 FY26 revenue ₹41,821 Cr (+5.2%). Net profit ₹6,138 Cr (−1.7%). EBIT margin 21.1%.", age: "12d ago" },
      { num: "02", tier: "Management", text: 'CEO: "Macro environment uncertain. Clients deferring discretionary spend."', age: "12d ago" },
      { num: "03", tier: "News", text: "Gartner cuts global IT spending forecast by 2% for FY26.", age: "10d ago" },
      { num: "04", tier: "Analyst", text: "Morgan Stanley EW with target ₹1,850. Consensus ₹1,920.", age: "8d ago" },
      { num: "05", tier: "Sentiment", text: "FII outflows −₹450 Cr since Q2 results. Institutional ownership −2.1ppt.", age: "12d ago" },
    ],
    weekChange: "Attention: Warming · Q2 earnings miss",
  },
  {
    key: "amarajabat",
    symbol: "AMARAJABAT",
    name: "Amara Raja Batteries Ltd.",
    sector: "Auto Components",
    exchange: "NSE",
    assessed: "Aug 5, 2026",
    attention: "Warming",
    attentionColor: "#D97706",
    reason: "Under Review per published analysis.",
    openingStatement: "Amara Raja Batteries — EV battery demand is accelerating, but the valuation at 28× P/E leaves little room for error.",
    judgment: "Under Review per published analysis.",
    watchLevel: "Watch",
    portfolioIds: ["1"],
    snapshot: [
      { label: "Revenue", value: "₹3,820 Cr", change: "+8.5%", positive: true },
      { label: "EBITDA Margin", value: "14.2%", change: "+80 bps", positive: true },
      { label: "Market Share", value: "42%", change: "+2pp", positive: true },
      { label: "P/E", value: "28.3x", change: "", positive: null },
    ],
    bearings: [
      { title: "What Changed", body: "Q1 FY27 revenue <strong>₹3,820 Cr</strong> (+8.5% YoY). EBITDA margin improved 80bps to 14.2%. Market share in organized segment grew 2pp to 42%.", evidence: "[NSE Filing · Tier 1 · Aug 3]" },
      { title: "Why It Matters", body: "Two-wheeler EV battery demand <strong>accelerating</strong>. Amara Raja's Exide brand gaining. IPO catalyst for Amara Raja Batteries Ltd. (subsidiary) providing optionality.", evidence: "[Management Call · Tier 2 · Aug 3]" },
      { title: "Should I Act", body: "<strong>Hold.</strong> Positive trends but valuation at 28.3x P/E reflects high expectations. Wait for Q2 to confirm margin sustainability.", evidence: "[Atlas Assessment · Tier 1 · Aug 5]" },
      { title: "What to Watch", body: "1. EV adoption rate in two-wheeler segment<br/>2. IPO timeline for Amara Raja Batteries Ltd.<br/>3. Lead price volatility impact<br/>4. Market share vs. Exide", evidence: "" },
      { title: "Thesis Intact", body: "<strong>Yes — with caution.</strong> EV transition thesis holding. Valuation is the watch point.", evidence: "" },
    ],
    signal: [
      "EV adoption rate — key demand driver",
      "IPO timeline for Amara Raja Batteries Ltd.",
      "Lead price trajectory",
      "Market share vs. Exide competition",
    ],
    evidence: [
      { num: "01", tier: "Official", text: "Q1 FY27 revenue ₹3,820 Cr (+8.5%). EBITDA margin 14.2% (+80bps).", age: "6d ago" },
      { num: "02", tier: "Management", text: 'CEO: "EV battery demand up 45% YoY. IPO on track for Q3."', age: "6d ago" },
      { num: "03", tier: "News", text: "FAME II subsidy extension drives EV demand.", age: "7d ago" },
      { num: "04", tier: "Analyst", text: "ICICI Direct Buy with target ₹1,200. P/E at 28x justified by growth.", age: "5d ago" },
      { num: "05", tier: "Sentiment", text: "FII holdings +0.8ppt. Stock up 12% in past month.", age: "6d ago" },
    ],
    weekChange: "Attention: Warming · Analysis published",
  },
];

export const SORTED = [...COMPANIES].sort((a, b) => {
  const attentionOrder: Record<string, number> = { Hot: 0, Heating: 1, Warming: 2, Clear: 3 };
  return (attentionOrder[a.attention] ?? 3) - (attentionOrder[b.attention] ?? 3);
});

export const ATTENTION_STYLES: Record<string, { bg: string; text: string; soft: string }> = {
  Clear:    { bg: "bg-[#5F8B7F]", text: "text-white", soft: "bg-[rgba(95,139,127,0.1)] text-[#5F8B7F]" },
  Warming:  { bg: "bg-[#D97706]", text: "text-white", soft: "bg-[rgba(217,119,6,0.1)] text-[#92400E]" },
  Heating:  { bg: "bg-[#C2410C]", text: "text-white", soft: "bg-[rgba(194,65,12,0.1)] text-[#9A3412]" },
  Hot:      { bg: "bg-[#DC2626]", text: "text-white", soft: "bg-[rgba(220,38,38,0.1)] text-[#991B1B]" },
};

export function getCompanyBySymbol(symbol: string): Company | undefined {
  return COMPANIES.find((c) => c.symbol === symbol);
}

export function getCompanyByKey(key: string): Company | undefined {
  return COMPANIES.find((c) => c.key === key);
}
