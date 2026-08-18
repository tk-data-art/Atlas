"use client";

import { useState } from "react";
import { Plus, ChevronRight, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { SORTED, ATTENTION_STYLES, type Company } from "@/lib/companies";

/* ═══════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════ */

type AttentionState = "Clear" | "Warming" | "Heating" | "Hot";

function attentionOrder(a: AttentionState): number {
  return a === "Hot" ? 0 : a === "Heating" ? 1 : a === "Warming" ? 2 : 3;
}

function ToggleIcon({ state }: { state: AttentionState }) {
  if (state === "Hot")
    return <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="7" cy="7" r="2.5"/></svg>;
  if (state === "Heating")
    return <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 3 L7 11 M3 7 L11 7"/></svg>;
  if (state === "Warming")
    return <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 8 L7 5 L10 8"/></svg>;
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M4 8 L7 5 L10 8"/></svg>;
}

const JUDGMENT_LABELS: Record<string, string> = {
  Hot: "◉ — Urgent Action",
  Heating: "◐ — Attention Required",
  Warming: "◐ — Watch Closely",
  Clear: "◉ — On Course",
};

/* ═══════════════════════════════════════════
   SUB-VIEWS
   ═══════════════════════════════════════════ */

function CompanyDetail({ company, onBack }: { company: Company; onBack: () => void }) {
  const [activeTab, setActiveTab] = useState("snapshot");

  const tabs = [
    { key: "snapshot", label: "Snapshot" },
    { key: "changed", label: "What Changed" },
    { key: "analysis", label: "Analysis" },
    { key: "signal", label: "The Signal" },
    { key: "evidence", label: "Evidence" },
  ];

  const style = ATTENTION_STYLES[company.attention];

  return (
    <div>
      <button onClick={onBack} className="inline-flex items-center gap-2 text-xs font-semibold text-[#94651E] hover:underline mb-8">
        <ArrowLeft size={14} /> Back to Harbor
      </button>

      {/* Opening Statement */}
      <div className="border-l-2 border-[#94651E] pl-5 mb-8">
        <p className="text-[15px] leading-[1.8] text-[#1C2333] max-w-[680px]" style={{ fontFamily: "Georgia, serif", fontStyle: "italic" }}>
          &ldquo;{company.openingStatement}&rdquo;
        </p>
      </div>

      <div className="mb-8">
        <p className="text-[10px] text-[#6E7067] font-medium tracking-wide uppercase">{company.exchange} · {company.sector} · {company.symbol}</p>
        <h1 className="text-[#1C2333] text-[28px] leading-tight tracking-tight mt-1" style={{ fontFamily: "var(--font-display)", fontWeight: 800 }}>{company.name}</h1>
        <p className="text-[#6E7067] text-xs mt-1.5">Assessed: {company.assessed}</p>
      </div>

      <div className="text-center py-8 mb-8 relative">
        <div className="w-[120px] h-px bg-[#1C2333] mx-auto mb-6"></div>
        <p className="text-[16px] leading-[1.75] text-[#1C2333] max-w-[640px] mx-auto italic" style={{ fontFamily: "Georgia, serif" }}>
          &ldquo;{company.judgment}&rdquo;
        </p>
        <p className="text-[11px] font-semibold text-[#6E7067] mt-4">
          <span className="inline-block w-2 h-2 rounded-full mr-1" style={{ background: company.attentionColor }}></span>
          <strong className="text-[#1C2333]">{JUDGMENT_LABELS[company.attention]}</strong>
        </p>
        <div className="w-[120px] h-px bg-[#1C2333] mx-auto mt-6"></div>
      </div>

      <div className="border-b border-[#DDDCD4] mb-8">
        <nav className="flex gap-0">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-3 text-[11px] font-semibold border-b-2 -mb-px transition-colors ${
                activeTab === tab.key
                  ? "border-[#94651E] text-[#94651E]"
                  : "border-transparent text-[#6E7067] hover:text-[#1C2333]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === "snapshot" && (
        <div className="grid grid-cols-4 gap-3">
          {company.snapshot.map((s) => (
            <div key={s.label} className="bg-white border border-[#DDDCD4] rounded-lg p-4">
              <p className="text-[7px] font-bold uppercase tracking-widest text-[#6E7067] mb-2">{s.label}</p>
              <p className="text-[16px] font-semibold text-[#1C2333] tracking-tight" style={{ fontFamily: "var(--font-mono)" }}>{s.value}</p>
              {s.change && <p className={`text-[8px] font-semibold mt-1 ${s.positive ? "text-[#5F8068]" : "text-[#B06A4A]"}`}>{s.change}</p>}
            </div>
          ))}
        </div>
      )}

      {activeTab === "changed" && (
        <div className="space-y-8">
          {company.bearings.slice(0, 2).map((b) => (
            <div key={b.title}>
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#94651E] mb-3">{b.title}</h3>
              <p className="text-sm text-[#4A4A45] leading-relaxed" dangerouslySetInnerHTML={{ __html: b.body }} />
              {b.evidence && <p className="text-[10px] text-[#A09D95] mt-3 font-mono">{b.evidence}</p>}
            </div>
          ))}
        </div>
      )}

      {activeTab === "analysis" && (
        <div className="space-y-8">
          {company.bearings.slice(2, 5).map((b) => (
            <div key={b.title}>
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#94651E] mb-3">{b.title}</h3>
              <p className="text-sm text-[#4A4A45] leading-relaxed" dangerouslySetInnerHTML={{ __html: b.body }} />
              {b.evidence && <p className="text-[10px] text-[#A09D95] mt-3 font-mono">{b.evidence}</p>}
            </div>
          ))}
        </div>
      )}

      {activeTab === "signal" && (
        <div>
          <p className="text-xs text-[#7A7770] mb-5 leading-relaxed">These are the leading indicators that could shift the attention level. Check these before each quarterly filing.</p>
          <ul className="space-y-3">
            {company.signal.map((s, i) => (
              <li key={i} className="flex gap-3 items-start" dangerouslySetInnerHTML={{ __html: `<span class="text-xs text-[#94651E] font-mono shrink-0">${String(i + 1).padStart(2, "0")}</span><span class="text-sm text-[#1C2333] leading-relaxed">${s}</span>` }} />
            ))}
          </ul>
        </div>
      )}

      {activeTab === "evidence" && (
        <div className="space-y-0">
          {company.evidence.map((e) => (
            <div key={e.num} className="flex gap-4 py-5 border-b border-[#EDEAE3] last:border-0">
              <span className="text-xs text-[#A09D95] font-mono shrink-0 mt-0.5">{e.num}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[9px] font-semibold uppercase tracking-widest px-1.5 py-0.5 rounded-sm bg-[#F0EFEA] text-[#7A7770]">{e.tier}</span>
                  <span className="text-[9px] text-[#A09D95]">{e.age}</span>
                </div>
                <p className="text-sm text-[#4A4A45] leading-relaxed">{e.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   MAIN HARBOR COMPONENT
   ═══════════════════════════════════════════ */

export default function HarborClient() {
  const [showCreate, setShowCreate] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [portfolioName] = useState("My Indian Equities");

  const clearCount = SORTED.filter((c) => c.attention === "Clear").length;
  const warmingCount = SORTED.filter((c) => c.attention === "Warming").length;
  const heatingCount = SORTED.filter((c) => c.attention === "Heating").length;
  const hotCount = SORTED.filter((c) => c.attention === "Hot").length;
  const flagged = SORTED.filter((c) => c.attention !== "Clear");
  const total = SORTED.length;

  const portfolioScore = flagged.length === 0 ? 10 : Math.max(0, Math.round(10 - flagged.length * 1.5));

  function openCompany(c: Company) {
    setSelectedCompany(c);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (selectedCompany) {
    return (
      <div className="min-h-screen bg-[#F7F6F1]">
        <div className="max-w-[1100px] mx-auto px-6 py-8">
          <CompanyDetail company={selectedCompany} onBack={() => setSelectedCompany(null)} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F6F1]">
      <div className="max-w-[1100px] mx-auto px-6 py-8">

        {/* Opening Statement */}
        <div className="border-l-2 border-[#94651E] pl-5 mb-6">
          <p className="text-[14px] leading-[1.8] text-[#1C2333] max-w-[800px]" style={{ fontFamily: "Georgia, serif", fontStyle: "italic" }}>
            &ldquo;Your portfolio holds 7 positions. 3 are on course, 2 need watching, and 1 demands attention. Tata Steel is heating — steel prices below cost floor.&rdquo;
          </p>
        </div>

        <div className="eyebrow">Harbor · Portfolio Overview</div>
        <div className="page-title">Harbor <span className="page-title-accent">/</span> {portfolioName}</div>
        <div className="page-sub">
          {total} positions &nbsp;&middot;&nbsp; 6 sectors &nbsp;&middot;&nbsp; Last assessed: {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} &nbsp;&middot;&nbsp;
          {flagged.length > 0 ? <><strong style={{ color: "#C2410C" }}>{flagged.length} need attention</strong></> : <strong style={{ color: "#5F8B7F" }}>All on course</strong>}
        </div>

        {/* Portfolio Judgment */}
        <div className="judgment">
          <div className="judgment-text">
            &ldquo;Your portfolio is largely on course. ITC shows a temporary attention shift due to margin compression. TATASTEEL is heating — steel prices below cost floor. No immediate action required today.&rdquo;
          </div>
          <div className="judgment-status">
            <span className="dot" style={{ background: heatingCount + hotCount > 0 ? "#C2410C" : warmingCount > 0 ? "#D97706" : "#5F8B7F" }}></span>
            <strong>{hotCount > 0 ? "Urgent" : heatingCount > 0 ? "Heating" : warmingCount > 0 ? "Warming" : "Clear"}</strong>
            &nbsp;&middot;&nbsp; {clearCount} clear &nbsp;&middot;&nbsp; {warmingCount} warming &nbsp;&middot;&nbsp; {heatingCount} heating &nbsp;&middot;&nbsp; {hotCount} hot
          </div>
        </div>

        <div className="kpis">
          <div className="kpi">
            <div className="kpi-label">Score</div>
            <div className={`kpi-value ${portfolioScore >= 7 ? "text-[#5F8B7F]" : portfolioScore >= 4 ? "text-[#D97706]" : "text-[#C2410C]"}`}>{portfolioScore}</div>
            <div className="kpi-sub">/ 10</div>
          </div>
          <div className="kpi">
            <div className="kpi-label">Holdings</div>
            <div className="kpi-value">{total}</div>
            <div className="kpi-sub">6 sectors</div>
          </div>
          <div className="kpi">
            <div className="kpi-label">Watch</div>
            <div className="kpi-value text-[#D97706]">{flagged.length}</div>
            <div className="kpi-sub">positions flagged</div>
          </div>
          <div className="kpi">
            <div className="kpi-label">Assessed</div>
            <div className="kpi-value text-[#94651E]" style={{ fontSize: "16px" }}>Aug {new Date().getDate()}</div>
            <div className="kpi-sub">{new Date().getFullYear()}</div>
          </div>
        </div>

        {/* Attention Bar */}
        <div className="attn-section mb-6">
          <div className="attn-meta">
            <span className="attn-label">Portfolio Attention</span>
            <span className="attn-count">{flagged.length} / {total} flagged</span>
          </div>
          <div className="attn-track" style={{ height: "4px" }}>
            {clearCount > 0 && <div className="attn-seg si" style={{ width: `${(clearCount / total) * 100}%`, background: "#5F8B7F" }}></div>}
            {warmingCount > 0 && <div className="attn-seg sm" style={{ width: `${(warmingCount / total) * 100}%`, background: "#D97706" }}></div>}
            {heatingCount > 0 && <div className="attn-seg sr" style={{ width: `${(heatingCount / total) * 100}%`, background: "#C2410C" }}></div>}
            {hotCount > 0 && <div className="attn-seg sre" style={{ width: `${(hotCount / total) * 100}%`, background: "#DC2626" }}></div>}
          </div>
          <div className="attn-legend">
            {clearCount > 0 && <div className="attn-leg-item"><span className="attn-leg-dot" style={{ background: "#5F8B7F" }}></span>Clear {clearCount}</div>}
            {warmingCount > 0 && <div className="attn-leg-item"><span className="attn-leg-dot" style={{ background: "#D97706" }}></span>Warming {warmingCount}</div>}
            {heatingCount > 0 && <div className="attn-leg-item"><span className="attn-leg-dot" style={{ background: "#C2410C" }}></span>Heating {heatingCount}</div>}
            {hotCount > 0 && <div className="attn-leg-item"><span className="attn-leg-dot" style={{ background: "#DC2626" }}></span>Hot {hotCount}</div>}
          </div>
        </div>

        {/* Executive Summary CTA */}
        <div className="mb-6">
          <Link href="/summary" className="flex items-center justify-between bg-white border border-[#DDDCD4] rounded-lg px-5 py-4 hover:border-[#94651E] transition-colors group">
            <div>
              <div className="text-[11px] font-bold text-[#1C2333] tracking-tight">Portfolio Executive Summary</div>
              <div className="text-[10px] text-[#6E7067] mt-1">Consolidated reading room · Single-page judgment · All positions</div>
            </div>
            <span className="text-[#94651E] text-xs font-semibold group-hover:underline">Open →</span>
          </Link>
        </div>

        {/* Harbor List */}
        <div className="harbor-section">
          <div className="harbor-head">
            <div>
              <div className="harbor-title">Your Harbor</div>
              <div className="harbor-sub">sorted by attention level</div>
            </div>
            <button onClick={() => setShowCreate(!showCreate)} className="text-[10px] font-semibold text-[#94651E] hover:underline">
              {showCreate ? "Cancel" : "+ New Portfolio"}
            </button>
          </div>

          {showCreate && (
            <div className="px-5 py-4 border-b border-[#DDDCD4] bg-[#FDFCF8]">
              <div className="flex gap-3 items-center">
                <input type="text" placeholder="Portfolio name" className="flex-1 border border-[#DDDCD4] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#94651E]" />
                <button className="bg-[#94651E] text-white text-xs px-4 py-2 rounded hover:bg-[#7A5419]">Create</button>
              </div>
            </div>
          )}

          <ul className="harbor-list">
            {SORTED.map((c) => {
              const style = ATTENTION_STYLES[c.attention];
              return (
                <li key={c.key} onClick={() => openCompany(c)} className="harbor-row" style={{ cursor: "pointer" }}>
                  <div className="tally" style={{ color: c.attentionColor }}>
                    <ToggleIcon state={c.attention} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="harbor-name">{c.name}</div>
                    <div className="harbor-sector">{c.sector}</div>
                  </div>
                  <div className="harbor-bearing">
                    <span className={`pill ${style.soft}`}>{c.attention}</span>
                  </div>
                  <div className="harbor-wow">
                    {c.snapshot.find(s => s.change)?.change || "—"}
                  </div>
                  <div className="harbor-date">{c.assessed}</div>
                </li>
              );
            })}
          </ul>

          <div className="harbor-footer">
            <span className="text-[10px] text-[#6E7067]">Atlas v2 · {SORTED.length} positions</span>
          </div>
        </div>

        <div className="footer mt-6">
          <span>Atlas v2 · Template F — Oceanic (The Reading Room)</span>
          <span>Data delayed 15 min · Not investment advice</span>
        </div>
      </div>
    </div>
  );
}
