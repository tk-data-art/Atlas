"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AttentionDonut, SparkBar } from "@/components/shared/AttentionChart";
import { api } from "@/lib/api";
import { SkeletonCard, SkeletonTable } from "@/components/shared/Skeleton";

type Position = {
  company_id: string;
  company_symbol: string;
  company_name: string;
  sector: string | null;
  attention_state: string;
  attention_rationale: string | null;
  latest_confidence: string | null;
  watchpoints_active: number;
  evidence_verified: number;
  thesis_intact_summary: string | null;
  bearing: string;
  thesis_signal: string;
  price: number | null;
  change_pct: string | null;
  pnl_pct: string | null;
  buy_price: number | null;
  quantity: number | null;
  market_value: number | null;
  cost_basis: number | null;
  price_as_of: string | null;
};

type PortfolioDetail = {
  portfolio: { id: string; name: string };
  positions: Position[];
  portfolio_thesis: string;
  attention_counts: Record<string, number>;
  attention_total: number;
  attention_need_review: number;
  portfolio_value: {
    total_market_value: number;
    total_cost_basis: number;
    pnl_pct: string | null;
    price_as_of: string | null;
  };
  decision_trail: { changed: string; risks: string; next: string };
};

function tagClass(s: string): string {
  const lower = s.toLowerCase();
  if (["monitor", "ignore", "intact", "clear", "positive"].includes(lower)) return "green";
  if (["review", "watch", "waiting", "testing", "warning"].includes(lower)) return "amber";
  if (["reassess", "negative"].includes(lower)) return "red";
  return "blue";
}

function fmtPnl(val: string | null): string {
  if (!val) return "—";
  return val;
}

function pnlColor(val: string | null): string {
  if (!val) return "var(--text)";
  if (val.startsWith("+")) return "var(--green)";
  if (val.startsWith("−") || val.startsWith("-")) return "var(--red)";
  return "var(--text)";
}

function fmtINR(value: number | null): string {
  if (value === null || value === undefined) return "—";
  return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function fmtPrice(price: number | string | null): string {
  if (price === null || price === undefined) return "—";
  const n = typeof price === "string" ? parseFloat(price) : price;
  if (Number.isNaN(n)) return "—";
  return n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtTimeAgo(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function PortfolioPage() {
  const router = useRouter();
  const [data, setData] = useState<PortfolioDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [portfolioId, setPortfolioId] = useState<string | null>(null);
  const [portfolioList, setPortfolioList] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    async function loadPortfolios() {
      try {
        const list = await api.portfolios.list();
        setPortfolioList(Array.isArray(list) ? list : []);
        if (Array.isArray(list) && list.length > 0) {
          setPortfolioId(list[0].id);
        }
      } catch {
        setError("Failed to load portfolios");
        setLoading(false);
      }
    }
    loadPortfolios();
  }, []);

  useEffect(() => {
    if (!portfolioId) return;
    async function loadDetail() {
      try {
        const detail = await api.portfolios.detail(portfolioId!);
        setData(detail);
      } catch {
        setError("Failed to load portfolio detail");
      } finally {
        setLoading(false);
      }
    }
    loadDetail();
  }, [portfolioId]);

  async function handleRefresh() {
    if (refreshing || !portfolioId) return;
    try {
      setRefreshing(true);
      await api.prices.refresh();
      const detail = await api.portfolios.detail(portfolioId);
      setData(detail);
    } catch {
      setError("Price refresh failed");
    } finally {
      setRefreshing(false);
    }
  }

  if (loading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        <div className="eyebrow">Portfolio</div>
        <div className="title">Portfolio attention</div>
        <div className="subtitle">
          Start with what needs your attention, then understand why. The deeper investment story follows underneath.
        </div>
        <div className="rule" />
        <div style={{ marginBottom: 18 }}>
          <SkeletonCard />
        </div>
        <SkeletonTable rows={4} />
      </motion.div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <p style={{ color: "var(--red)", fontSize: 12 }}>{error || "No portfolio data"}</p>
      </div>
    );
  }

  const positions = data.positions;
  const attn = data.attention_counts;
  const total = data.attention_total;
  const reviewPct = total > 0 ? ((attn.review || 0) + (attn.reassess || 0)) / total * 100 : 0;

  const thesisColor =
    data.portfolio_thesis === "intact" ? "var(--green)"
    : data.portfolio_thesis === "review" ? "var(--red)"
    : "var(--amber)";

  const selectedPos = positions.find((p) => p.company_id === selected) || null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      {/* Portfolio selector if multiple */}
      {portfolioList.length > 1 && (
        <div style={{ marginBottom: 16, display: "flex", gap: 8 }}>
          {portfolioList.map((p) => (
            <button
              key={p.id}
              onClick={() => { setPortfolioId(p.id); setSelected(null); }}
              className="btn"
              style={{
                background: p.id === portfolioId ? "var(--hover)" : "var(--surface)",
                borderColor: p.id === portfolioId ? "var(--navy)" : "var(--line)",
              }}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      {/* Page header */}
      <div className="eyebrow">Portfolio</div>
      <div className="title">Portfolio attention</div>
      <div className="subtitle">
        Start with what needs your attention, then understand why. The deeper investment story follows underneath.
      </div>
      <div className="rule" />

      {/* Attention head + bar */}
      <div className="portfolio-attention">
        <div className="attention-head">
          <span>Portfolio Attention</span>
          <span className="attention-count">
            {data.attention_need_review} / {total} positions require review
          </span>
        </div>
        <div className="attention-line">
          <i style={{ width: `${reviewPct}%` }} />
        </div>
      </div>

      {/* Portfolio band */}
      <div className="portfolio-band">
        <div className="band-cell">
          <small>Portfolio thesis</small>
          <b style={{ color: thesisColor, textTransform: "capitalize" }}>{data.portfolio_thesis}</b>
        </div>
        <div className="band-cell">
          <small>Review</small>
          <b style={{ color: "var(--amber)" }}>{attn.review || 0} positions</b>
        </div>
        <div className="band-cell">
          <small>Reassess</small>
          <b style={{ color: "var(--red)" }}>{attn.reassess || 0} positions</b>
        </div>
        <div className="band-cell">
          <small>Monitor / Ignore</small>
          <b style={{ color: "var(--green)" }}>
            {(attn.monitor || 0) + (attn.ignore || 0) + (attn.clear || 0)} positions
          </b>
        </div>
      </div>

      {/* Portfolio value band */}
      {data.portfolio_value && (
        <div className="portfolio-band" style={{ marginBottom: 18 }}>
          <div className="band-cell">
            <small>Portfolio value</small>
            <b style={{ fontSize: 16, fontFamily: "var(--mono)" }}>
              {fmtINR(data.portfolio_value.total_market_value)}
            </b>
            {data.portfolio_value.pnl_pct && (
              <span style={{ fontSize: 11, color: pnlColor(data.portfolio_value.pnl_pct), marginLeft: 6 }}>
                ({data.portfolio_value.pnl_pct})
              </span>
            )}
          </div>
          <div className="band-cell">
            <small>Cost basis</small>
            <b style={{ fontSize: 13 }}>{fmtINR(data.portfolio_value.total_cost_basis)}</b>
          </div>
          <div className="band-cell">
            <small>Prices as of</small>
            <b style={{ fontSize: 13, fontFamily: "var(--mono)", fontWeight: 500 }}>
              {fmtTimeAgo(data.portfolio_value.price_as_of)}
            </b>
          </div>
          <div className="band-cell" style={{ textAlign: "right" }}>
            <button
              className="btn"
              onClick={handleRefresh}
              disabled={refreshing}
              style={{ fontSize: 11, padding: "4px 10px", opacity: refreshing ? 0.6 : 1 }}
            >
              {refreshing ? "Refreshing…" : "Refresh prices"}
            </button>
          </div>
        </div>
      )}

      {/* Attention chart */}
      <div className="grid2" style={{ marginBottom: 18 }}>
        <div className="card" style={{ padding: "16px 20px" }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Attention breakdown</div>
          <AttentionDonut
            data={[
              { name: "Review", value: attn.review || 0, color: "amber" },
              { name: "Reassess", value: attn.reassess || 0, color: "red" },
              { name: "Monitor", value: attn.monitor || 0, color: "green" },
              { name: "Ignore", value: attn.ignore || 0, color: "blue" },
              { name: "Clear", value: attn.clear || 0, color: "blue" },
            ].filter((d) => d.value > 0)}
          />
        </div>
        <div className="card" style={{ padding: "16px 20px" }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Bearing distribution</div>
          <AttentionDonut
            data={(() => {
              const byBearing: Record<string, number> = {};
              for (const p of positions) {
                const b = p.bearing.toLowerCase();
                byBearing[b] = (byBearing[b] || 0) + 1;
              }
              const colorMap: Record<string, string> = { monitor: "green", review: "amber", reassess: "red", ignore: "blue", intact: "green", clear: "green" };
              return Object.entries(byBearing).map(([name, value]) => ({ name: name.toUpperCase(), value, color: colorMap[name] || "blue" }));
            })()}
          />
        </div>
      </div>

      {/* Position card */}
      <div className="position-card card">
        <div className="position-head">
          <h3>Active Positions</h3>
          <span>sorted by Atlas bearing priority</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="position-table">
            <thead>
              <tr>
                <th>Ticker</th>
                <th>Sector</th>
                <th>Bearing</th>
                <th>Price</th>
                <th>Chg</th>
                <th>Qty</th>
                <th>Mkt value</th>
                <th>P&amp;L</th>
                <th>Thesis signal</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {positions.map((p) => (
                <tr
                  key={p.company_id}
                  className={`position-row${selected === p.company_id ? " selected" : ""}`}
                  onClick={() => setSelected(p.company_id)}
                >
                  <td>
                    <span className="ticker">{p.company_symbol}</span>
                    <span className="company-name">{p.company_name}</span>
                  </td>
                  <td>{p.sector || "—"}</td>
                  <td>
                    <span className={`tag ${tagClass(p.bearing)}`}>{p.bearing}</span>
                  </td>
                  <td style={{ fontFamily: "var(--mono)", fontSize: 12, fontWeight: 650 }}>
                    {fmtPrice(p.price)}
                  </td>
                  <td style={{ fontFamily: "var(--mono)", fontSize: 12, fontWeight: 650, color: pnlColor(p.change_pct) }}>
                    {fmtPnl(p.change_pct)}
                  </td>
                  <td style={{ fontFamily: "var(--mono)", fontSize: 12 }}>
                    {p.quantity !== null && p.quantity !== undefined ? p.quantity.toLocaleString() : "—"}
                  </td>
                  <td style={{ fontFamily: "var(--mono)", fontSize: 12, fontWeight: 650 }}>
                    {fmtINR(p.market_value)}
                  </td>
                  <td style={{ fontFamily: "var(--mono)", fontSize: 12, fontWeight: 650, color: pnlColor(p.pnl_pct) }}>
                    {fmtPnl(p.pnl_pct)}
                  </td>
                  <td className="signal">
                    {p.thesis_signal.length > 80 ? p.thesis_signal.slice(0, 80) + "…" : p.thesis_signal}
                  </td>
                  <td><button className="view-btn">View</button></td>
                </tr>
              ))}
              {positions.length === 0 && (
                <tr>
                  <td colSpan={10} style={{ padding: 20, textAlign: "center", color: "var(--muted)" }}>
                    No positions in this portfolio. Add companies to see their bearing.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Judgment panel */}
      {selectedPos && (
        <div className="judgment">
          <div className="judgment-top">
            <span className="jlabel">// ATLAS_JUDGMENT</span>
            <span className="jcompany">{selectedPos.company_symbol}</span>
          </div>
          <div className="jrow">
            <div className="jkey">What changed</div>
            <div>{selectedPos.thesis_signal.length > 120 ? selectedPos.thesis_signal.slice(0, 120) + "…" : selectedPos.thesis_signal}</div>
          </div>
          <div className="jrow">
            <div className="jkey">Why it matters</div>
            <div>{selectedPos.attention_rationale || "No rationale available."}</div>
          </div>
          <div className="jrow">
            <div className="jkey">Should I act</div>
            <div>
              {selectedPos.attention_state === "reassess" && <strong>Reassess.</strong>}
              {selectedPos.attention_state === "review" && <strong>Monitor.</strong>}
              {selectedPos.attention_state === "monitor" && <strong>Monitor.</strong>}
              {" "}No immediate portfolio action warranted while evidence is being gathered.
            </div>
          </div>
          <div className="jrow">
            <div className="jkey">What to watch</div>
            <div>
              Next financial results · watchpoint trigger ({selectedPos.watchpoints_active} active)
              {" · "}{selectedPos.evidence_verified} evidence items verified
            </div>
          </div>
          <div className="jrow">
            <div className="jkey">Thesis status</div>
            <div>
              <span className="jstatus">
                {selectedPos.attention_state === "ignore" || selectedPos.attention_state === "monitor" || selectedPos.attention_state === "clear"
                  ? "● INTACT"
                  : "◐ PARTIAL"}
              </span>
              {" — "}{selectedPos.thesis_intact_summary ? selectedPos.thesis_intact_summary.slice(0, 120) + "…" : "Awaiting assessment"}
            </div>
          </div>
        </div>
      )}

      {/* Portfolio story + horizon */}
      <div className="divider">Portfolio story · chronological</div>
      <div className="grid2">
        <div className="card" style={{ padding: "20px 22px" }}>
          <h3 style={{ fontFamily: "var(--font-ui)", fontSize: 14, fontWeight: 700, marginBottom: 12 }}>How the portfolio got here</h3>
          <div className="portfolio-story">
            <div className="story-item">
              <div className="story-date">01 · THESIS BASELINE</div>
              <div className="story-title">Portfolio built around long-term business quality.</div>
              <div className="story-text">Original investment conditions established for each holding.</div>
            </div>
            <div className="story-item">
              <div className="story-date">02 · BUSINESS SIGNALS</div>
              <div className="story-title">Operating evidence began separating the holdings.</div>
              <div className="story-text">Some theses strengthened; others moved into monitor or review.</div>
            </div>
            <div className="story-item">
              <div className="story-date">03 · CURRENT REVIEW</div>
              <div className="story-title">
                {data.attention_need_review} position{data.attention_need_review !== 1 ? "s" : ""} now need deeper attention.
              </div>
              <div className="story-text">
                {positions.filter((p) => p.attention_state === "review" || p.attention_state === "reassess").length > 0
                  ? positions
                      .filter((p) => p.attention_state === "review" || p.attention_state === "reassess")
                      .map((p) => p.company_symbol)
                      .join(", ")
                  : "No positions currently under review."}
              </div>
            </div>
            <div className="story-item">
              <div className="story-date">04 · NEXT DECISION POINT</div>
              <div className="story-title">Wait for defined evidence, not daily price movement.</div>
              <div className="story-text">Atlas will reassess when the relevant triggers or information half-lives are reached.</div>
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: "20px 22px" }}>
          <h3 style={{ fontFamily: "var(--font-ui)", fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Portfolio thesis movement</h3>
          <div className="horizon">
            <div className="hcell">
              <small>Short term</small>
              <b style={{ color: data.attention_need_review > 0 ? "var(--amber)" : "var(--green)" }}>
                {data.attention_need_review > 0 ? "Attention" : "Stable"}
              </b>
              <span>
                {data.attention_need_review > 0
                  ? `${data.attention_need_review} positions require review.`
                  : "No immediate attention needed."}
              </span>
            </div>
            <div className="hcell">
              <small>Medium term</small>
              <b style={{ color: "var(--blue)" }}>Mixed</b>
              <span>Operating signals are diverging across holdings.</span>
            </div>
            <div className="hcell">
              <small>Long term</small>
              <b style={{ color: thesisColor }}>
                {data.portfolio_thesis === "intact" ? "Intact" : "Under review"}
              </b>
              <span>
                {data.portfolio_thesis === "intact"
                  ? "No portfolio-wide thesis break."
                  : "Some thesis conditions need attention."}
              </span>
            </div>
          </div>
          <div className="note" style={{ marginTop: 14 }}>
            <strong>Investor takeaway:</strong> the portfolio is not in panic territory. Attention is concentrated in a small number of positions, with explicit conditions for reassessment.
          </div>
        </div>
      </div>

      {/* Decision trail */}
      <div className="divider">Decision trail</div>
      <div className="grid3" style={{ marginBottom: 4 }}>
        <div className="kpi">
          <span>What changed?</span>
          <b style={{ fontSize: 13 }}>{data.decision_trail.changed}</b>
        </div>
        <div className="kpi">
          <span>Why does it matter?</span>
          <b style={{ fontSize: 13 }}>{data.decision_trail.risks}</b>
        </div>
        <div className="kpi">
          <span>What happens next?</span>
          <b style={{ fontSize: 13, color: "var(--blue)" }}>{data.decision_trail.next}</b>
        </div>
      </div>
    </motion.div>
  );
}
