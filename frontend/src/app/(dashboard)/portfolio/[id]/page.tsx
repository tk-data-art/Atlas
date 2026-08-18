"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Plus, X } from "lucide-react";

const MOCK_PORTFOLIOS: Record<string, { name: string; description: string }> = {
  "1": { name: "My Indian Equities", description: "Long-term portfolio of Indian equities" },
};

const MOCK_COMPANIES = [
  { id: "infosys", symbol: "INFY", name: "Infosys", sector: "IT Services", attention: "Monitor", watchLevel: "Watch", statement: "Globally competitive IT services leader with improving deal pipeline.", assessed: "Aug 2026" },
  { id: "itc", symbol: "ITC", name: "ITC", sector: "FMCG / Tobacco", attention: "Review", watchLevel: "Watch", statement: "Diversified FMCG expansion underway but margin pressure in cigarettes persists.", assessed: "Aug 2026" },
  { id: "amarajabat", symbol: "AMARAJABAT", name: "Amara Raja", sector: "Auto Components", attention: "Under Review", watchLevel: "Watch", statement: "EV transition creates both opportunity and near-term margin headwinds.", assessed: "Aug 2026" },
  { id: "reliance", symbol: "RELIANCE", name: "Reliance Industries", sector: "Conglomerate", attention: "Normal", watchLevel: "Normal", statement: "Digital + retail + energy triad executing on multiple fronts.", assessed: "Aug 2026" },
  { id: "hdfcbank", symbol: "HDFCBANK", name: "HDFC Bank", sector: "Banking", attention: "Normal", watchLevel: "Normal", statement: "Strong franchise merging with HDFC Ltd — integration ahead.", assessed: "Aug 2026" },
  { id: "tatasteel", symbol: "TATASTEEL", name: "Tata Steel", sector: "Metals", attention: "Reassess", watchLevel: "Alert", statement: "European operations weighing on returns; India business remains strong.", assessed: "Aug 2026" },
  { id: "sbin", symbol: "SBIN", name: "State Bank of India", sector: "Banking · PSU", attention: "Normal", watchLevel: "Normal", statement: "Stable PSU leader with improving asset quality and credit growth.", assessed: "Aug 2026" },
  { id: "ltim", symbol: "LTIM", name: "LTIMindtree", sector: "IT · Technology", attention: "Normal", watchLevel: "Normal", statement: "Merger integration progressing; digital transformation demand steady.", assessed: "Aug 2026" },
  { id: "bpcl", symbol: "BPCL", name: "Bharat Petroleum", sector: "Energy · Refining", attention: "Normal", watchLevel: "Normal", statement: "Refining margins cyclical; EV transition a long-term consideration.", assessed: "Aug 2026" },
];

const ATTENTION_ORDER = ["Alert", "Reassess", "Review", "Under Review", "Monitor", "Normal"];

const WATCH_BADGE: Record<string, { bg: string; color: string; label: string }> = {
  Alert: { bg: "var(--red)", color: "#fff", label: "ALERT" },
  Watch: { bg: "var(--amber)", color: "#fff", label: "WATCH" },
  Normal: { bg: "var(--line)", color: "var(--muted)", label: "NORMAL" },
};

const ATTENTION_BADGE: Record<string, { bg: string; color: string; label: string }> = {
  Alert: { bg: "var(--red)", color: "#fff", label: "ALERT" },
  Reassess: { bg: "var(--red)", color: "#fff", label: "REASSESS" },
  Review: { bg: "var(--amber)", color: "#fff", label: "REVIEW" },
  "Under Review": { bg: "var(--amber)", color: "#fff", label: "UNDER REVIEW" },
  Monitor: { bg: "var(--blue)", color: "#fff", label: "MONITOR" },
  Normal: { bg: "var(--surface)", color: "var(--muted)", label: "NORMAL" },
};

const MOCK_CHANGES = [
  { date: "2026-08-11", text: "ITC — bearing shifted to Review: Q1 FY27 margin compression flagged", symbol: "ITC" },
  { date: "2026-08-09", text: "TATASTEEL — bearing shifted to Reassess: steel prices below cost floor", symbol: "TATASTEEL" },
  { date: "2026-08-10", text: "HDFCBANK — maintained Monitor: CASA ratio improved 180bps", symbol: "HDFCBANK" },
  { date: "2025-10-05", text: "Analysis published for AMARAJABAT — Under Review", symbol: "AMARAJABAT" },
];

export default function PortfolioDetailPage() {
  const router = useRouter();
  const portfolioId = (useParams().id as string) || "1";
  const portfolio = MOCK_PORTFOLIOS[portfolioId];
  const companies = portfolioId === "1" ? MOCK_COMPANIES : [];
  const available = portfolioId === "1" ? [] : [];
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");

  if (!portfolio) {
    return (
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "80px 24px" }}>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>Portfolio not found.</p>
      </div>
    );
  }

  const sorted = [...companies].sort((a, b) => {
    const ai = ATTENTION_ORDER.indexOf(a.attention);
    const bi = ATTENTION_ORDER.indexOf(b.attention);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  const alertCount = companies.filter((c) => c.watchLevel === "Alert").length;
  const watchCount = companies.filter((c) => c.watchLevel === "Watch").length;

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 24px 80px" }}>
      {/* Back */}
      <button
        onClick={() => router.push("/brief")}
        style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          marginTop: 24, marginBottom: 32,
          background: "none", border: "none",
          color: "var(--blue)", fontFamily: "var(--font-ui)",
          fontSize: 13, fontWeight: 500, cursor: "pointer", padding: 0,
        }}
      >
        <ArrowLeft size={14} />
        Morning Brief
      </button>

      {/* Portfolio header */}
      <div className="card" style={{ padding: "36px 32px", marginBottom: 48 }}>
        <div className="eyebrow" style={{ marginBottom: 8 }}>Portfolio</div>
        <div className="title" style={{ fontSize: 28 }}>{portfolio.name}</div>
        {portfolio.description && (
          <p style={{ fontSize: 14, color: "var(--muted)", marginTop: 8 }}>{portfolio.description}</p>
        )}
        <div style={{ display: "flex", gap: 16, marginTop: 16, fontFamily: "var(--font-ui)", fontSize: 12, color: "var(--muted)" }}>
          <span>{companies.length} companies</span>
          <span>{watchCount} Watch</span>
          <span>{alertCount} Alert</span>
        </div>
      </div>

      {/* Companies by Attention Level */}
      {(["Alert", "Reassess", "Review", "Under Review", "Monitor", "Normal"] as const).map((level) => {
        const levelCompanies = sorted.filter((c) => c.attention === level);
        if (levelCompanies.length === 0) return null;

        const aBadge = ATTENTION_BADGE[level] || ATTENTION_BADGE.Normal;
        const isHot = level === "Alert";

        return (
          <div key={level} style={{ marginBottom: 48 }}>
            <div className="divider">
              <span className="divider-text">
                {level}
                {isHot && <span style={{ marginLeft: 8, width: 8, height: 8, borderRadius: "50%", background: "var(--red)", display: "inline-block" }} />}
              </span>
            </div>

            <div className="card" style={{ borderLeft: isHot ? "3px solid var(--red)" : "none", padding: "28px 32px" }}>
              {levelCompanies.map((c, i) => {
                const wBadge = WATCH_BADGE[c.watchLevel] || WATCH_BADGE.Normal;
                return (
                  <div
                    key={c.id}
                    style={{
                      display: "flex", alignItems: "flex-start", gap: 16,
                      padding: "16px 0",
                      borderBottom: i < levelCompanies.length - 1 ? "1px solid var(--line)" : "none",
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <button
                        onClick={() => router.push(`/companies/${c.symbol}`)}
                        style={{ background: "none", border: "none", padding: 0, cursor: "pointer", textAlign: "left" }}
                      >
                        <div style={{ fontFamily: "var(--font-ui)", fontSize: 17, fontWeight: 700, color: "var(--ink)", marginBottom: 4 }}>
                          {c.name}
                        </div>
                      </button>
                      <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--muted)" }}>
                        {c.symbol} · {c.sector}
                      </div>
                      <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 6, lineHeight: 1.6 }}>
                        {c.statement}
                      </p>
                    </div>
                    <span
                      style={{
                        fontSize: 10, fontWeight: 600, letterSpacing: "0.06em",
                        padding: "3px 8px", borderRadius: 2,
                        background: aBadge.bg, color: aBadge.color,
                        flexShrink: 0, marginTop: 2,
                      }}
                    >
                      {aBadge.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Add Company */}
      <div className="divider">
        <span className="divider-text">Add Company</span>
      </div>

      {!showAdd ? (
        <button
          onClick={() => setShowAdd(true)}
          className="btn"
          style={{ marginBottom: 16 }}
        >
          <Plus size={16} />
          Add Company
        </button>
      ) : (
        <div className="card" style={{ padding: 24, marginBottom: 32 }}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or symbol..."
            style={{
              width: "100%", border: "1px solid var(--line)", padding: "10px 14px",
              fontFamily: "var(--font-ui)", fontSize: 14, borderRadius: 2,
              outline: "none", background: "var(--bg)", color: "var(--ink)", marginBottom: 12,
            }}
          />
          <div>
            {available
              .filter((c: any) => c.name.toLowerCase().includes(search.toLowerCase()) || c.symbol.toLowerCase().includes(search.toLowerCase()))
              .map((c: any) => (
                <div
                  key={c.id}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "10px 0", borderBottom: "1px solid var(--line)",
                  }}
                >
                  <div>
                    <span style={{ fontFamily: "var(--font-ui)", fontSize: 13, color: "var(--ink)" }}>{c.name}</span>
                    <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--muted)", marginLeft: 8 }}>{c.symbol} · {c.sector}</span>
                  </div>
                  <button
                    onClick={() => { setShowAdd(false); setSearch(""); }}
                    className="btn"
                    style={{ padding: "4px 12px", fontSize: 12 }}
                  >
                    Add
                  </button>
                </div>
              ))}
          </div>
          <button
            onClick={() => { setShowAdd(false); setSearch(""); }}
            style={{ background: "none", border: "none", color: "var(--muted)", fontFamily: "var(--font-ui)", fontSize: 12, marginTop: 12, cursor: "pointer", padding: 0 }}
          >
            Cancel
          </button>
        </div>
      )}

      {/* Recent Changes */}
      <div className="divider">
        <span className="divider-text">Recent Changes</span>
      </div>

      <div className="card" style={{ padding: 24 }}>
        {MOCK_CHANGES.map((item, i) => (
          <div
            key={i}
            style={{
              display: "flex", gap: 16,
              padding: "14px 0",
              borderBottom: i < MOCK_CHANGES.length - 1 ? "1px solid var(--line)" : "none",
            }}
          >
            <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--muted)", minWidth: 60, paddingTop: 2 }}>
              {new Date(item.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
            </span>
            <div>
              <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--blue)", marginRight: 8 }}>
                {item.symbol}
              </span>
              <span style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.5 }}>
                {item.text.replace(`${item.symbol} — `, "")}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
