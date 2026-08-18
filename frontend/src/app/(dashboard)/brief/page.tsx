"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { SkeletonCard } from "@/components/shared/Skeleton";
import { SparkBar } from "@/components/shared/AttentionChart";

/* ═══════════════════════════════════════════
   TYPES (mirrors backend BriefResponse)
   ═══════════════════════════════════════════ */

type BriefKPI = {
  label: string;
  value: string;
  change: string | null;
  state: "normal" | "warning" | "action";
};

type ChangeItem = {
  company_symbol: string;
  company_name: string;
  headline: string;
  detail: string;
  event_type: string;
  event_date: string;
  attention_state: string | null;
  action_required: boolean;
};

type WatchTimelineItem = {
  id: string;
  company_symbol: string;
  company_name: string;
  description: string;
  category: string;
  frequency: string | null;
  priority: number;
  is_active: boolean;
  triggered_at: string | null;
};

type PositionSnapshot = {
  company_id: string;
  company_symbol: string;
  company_name: string;
  sector: string | null;
  attention_state: string | null;
  attention_rationale: string | null;
  latest_confidence: string | null;
  latest_session_date: string | null;
  watchpoints_active: number;
  evidence_verified: number;
  thesis_intact_summary: string | null;
};

type BriefResponse = {
  date: string;
  generated_at: string;
  verdict: string;
  verdict_detail: string;
  kpis: BriefKPI[];
  changes: ChangeItem[];
  watch_timeline: WatchTimelineItem[];
  at_a_glance: PositionSnapshot[];
};

/* ═══════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════ */

function stateColor(state: string | null): string {
  if (!state) return "var(--faint)";
  const s = state.toLowerCase();
  if (s === "monitor" || s === "ignore" || s === "intact" || s === "clear" || s === "positive") return "var(--green)";
  if (s === "review" || s === "watch" || s === "waiting" || s === "testing" || s === "warning") return "var(--amber)";
  if (s === "reassess" || s === "negative") return "var(--red)";
  return "var(--text)";
}

function stateBg(state: string | null): string {
  if (!state) return "rgba(139,143,144,.08)";
  const s = state.toLowerCase();
  if (["monitor", "ignore", "intact", "clear", "positive"].includes(s)) return "rgba(34,197,94,.1)";
  if (["review", "watch", "waiting", "testing", "warning"].includes(s)) return "rgba(234,179,8,.1)";
  if (["reassess", "negative"].includes(s)) return "rgba(239,68,68,.1)";
  return "rgba(139,143,144,.08)";
}

function tagClass(state: string | null): string {
  if (!state) return "blue";
  const s = state.toLowerCase();
  if (["monitor", "ignore", "intact", "clear", "positive"].includes(s)) return "green";
  if (["review", "watch", "waiting", "testing", "warning"].includes(s)) return "amber";
  if (["reassess", "negative"].includes(s)) return "red";
  return "blue";
}

function eventTypeLabel(t: string): string {
  return t.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function fmtDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase();
}

function formatDateTime(iso: string): string {
  if (!iso) return "--";
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) +
    " · " + d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
}

/* ═══════════════════════════════════════════
   VERDICT HERO
   ═══════════════════════════════════════════ */

function VerdictCard({ verdict, detail, date }: { verdict: string; detail: string; date: string }) {
  const lower = verdict.toLowerCase();
  const color =
    lower.includes("review required") ? "var(--red)"
    : lower.includes("attention needed") || lower.includes("attention")
      ? "var(--amber)"
      : lower.includes("all clear") ? "var(--green)"
      : "var(--navy)";

  return (
    <div
      className="hero"
      style={{
        borderLeft: `3px solid ${color}`,
        background: "var(--surface)",
        padding: "20px 22px",
        marginBottom: "16px",
      }}
    >
      <div className="verdict">
        <div>
          <div className="eyebrow" style={{ marginBottom: 4 }}>Atlas conclusion</div>
          <div className="status" style={{ color, fontSize: 20, marginTop: 2, letterSpacing: ".04em" }}>
            {verdict.toUpperCase()}
          </div>
        </div>
        <div className="meta" style={{ textAlign: "right" }}>
          Morning Brief · {fmtDate(date)}<br />
          <span style={{ color: "var(--muted)" }}>Atlas doctrine v1.0</span>
        </div>
      </div>
      <div className="summary">{detail}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   KPIs
   ═══════════════════════════════════════════ */

function KPIs({ kpis }: { kpis: BriefKPI[] }) {
  if (!kpis.length) return null;
  return (
    <div className="grid3" style={{ marginBottom: 4 }}>
      {kpis.map((kpi) => {
        const valColor =
          kpi.state === "warning" ? "var(--amber)"
          : kpi.state === "action" ? "var(--red)"
          : "var(--green)";
        return (
          <div key={kpi.label} className="kpi">
            <span>{kpi.label}</span>
            <b style={{ color: valColor }}>{kpi.value}</b>
            {kpi.change && (
              <span style={{ fontSize: 9, color: "var(--faint)", fontFamily: "var(--mono)" }}>
                {kpi.change}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════
   WHAT CHANGED
   ═══════════════════════════════════════════ */

function WhatChanged({ changes }: { changes: ChangeItem[] }) {
  if (!changes.length) {
    return (
      <div className="card" style={{ padding: "14px 20px", color: "var(--muted)", fontSize: 12 }}>
        No recent changes for your portfolio companies.
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: "6px 20px" }}>
      {changes.map((c, i) => (
        <div key={i} className="row">
          <div className="rowtop">
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="rowtitle">
                {c.company_symbol} <span style={{ color: "var(--faint)", fontWeight: 400, fontSize: 11 }}>— {c.headline}</span>
              </div>
              {c.detail && <div className="copy" style={{ marginTop: 3 }}>{c.detail}</div>}
            </div>
            <span className={`tag ${tagClass(c.attention_state)}`} style={{ flexShrink: 0, marginLeft: 12 }}>
              {c.attention_state || "Changed"}
            </span>
          </div>
          <div className="why">
            <span style={{ color: "var(--faint)", fontFamily: "var(--mono)", fontSize: 9, marginRight: 8 }}>
              {fmtDate(c.event_date)}
            </span>
            {c.action_required
              ? "This is an actionable development — review before market close."
              : "Monitor for continued direction. Does not change the thesis today."}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════
   WATCH TIMELINE
   ═══════════════════════════════════════════ */

function WatchTimeline({ items }: { items: WatchTimelineItem[] }) {
  if (!items.length) {
    return (
      <div className="card" style={{ padding: "14px 20px", color: "var(--muted)", fontSize: 12 }}>
        No active watchpoints for your portfolio companies.
      </div>
    );
  }

  return (
    <div className="grid2">
      <div className="card" style={{ padding: "16px 20px" }}>
        <div className="timeline">
          {items.map((item) => (
            <div key={item.id} className="event">
              <div className="date">{item.frequency ? item.frequency.toUpperCase() : "ONGOING"}</div>
              <strong>
                {item.company_symbol} · {item.description.slice(0, 60)}
                {item.description.length > 60 ? "…" : ""}
              </strong>
              <span>{item.category} · priority {item.priority}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: "16px 20px" }}>
        <div className="eyebrow" style={{ marginBottom: 10 }}>Active watchpoints summary</div>
        {items.map((item) => (
          <div key={item.id} className="row">
            <div className="rowtop">
              <div>
                <div className="rowtitle">
                  {item.company_symbol} · {item.company_name}
                </div>
                <div className="copy">{item.description}</div>
              </div>
              <span className={`tag ${item.priority <= 2 ? "amber" : "blue"}`}>
                P{item.priority}
              </span>
            </div>
          </div>
        ))}
        <div className="note" style={{ marginTop: 12 }}>
          Atlas surfaces only signals that can change the current assessment. Noise is filtered.
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   AT-A-GLANCE
   ═══════════════════════════════════════════ */

function AtAGlance({ positions }: { positions: PositionSnapshot[] }) {
  if (!positions.length) {
    return (
      <div className="card" style={{ padding: "14px 20px", color: "var(--muted)", fontSize: 12 }}>
        Add companies to your portfolio to see position intelligence.
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: "16px 20px" }}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10 }}>
          <thead>
            <tr>
              {["Ticker", "Sector", "Bearing", "Confidence", "Evidence", "Watchpoints", "Thesis summary"].map(
                (h) => (
                  <th
                    key={h}
                    style={{
                      color: "var(--faint)",
                      fontSize: 8,
                      textTransform: "uppercase",
                      letterSpacing: ".09em",
                      textAlign: "left",
                      borderBottom: "1px solid var(--line)",
                      padding: "9px 8px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {positions.map((p) => (
              <tr
                key={p.company_id}
                style={{ borderBottom: "1px solid var(--line)", cursor: "pointer" }}
              >
                <td style={{ padding: "10px 8px", fontWeight: 650, color: "var(--text)", whiteSpace: "nowrap" }}>
                  {p.company_symbol}
                  <span
                    style={{
                      display: "block",
                      color: "var(--muted)",
                      fontSize: 8,
                      marginTop: 2,
                      fontWeight: 400,
                    }}
                  >
                    {p.company_name}
                  </span>
                </td>
                <td style={{ padding: "10px 8px", color: "var(--muted)" }}>{p.sector || "—"}</td>
                <td style={{ padding: "10px 8px" }}>
                  <span
                    className={`tag ${tagClass(p.attention_state)}`}
                    style={{ textTransform: "capitalize" }}
                  >
                    {p.attention_state || "—"}
                  </span>
                </td>
                <td style={{ padding: "10px 8px", color: "var(--muted)", fontFamily: "var(--mono)" }}>
                  {p.latest_confidence || "—"}
                </td>
                <td style={{ padding: "10px 8px", color: "var(--muted)", fontFamily: "var(--mono)" }}>
                  {p.evidence_verified}
                </td>
                <td style={{ padding: "10px 8px", color: "var(--muted)", fontFamily: "var(--mono)" }}>
                  {p.watchpoints_active}
                </td>
                <td
                  style={{
                    padding: "10px 8px",
                    color: "var(--muted)",
                    maxWidth: 280,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    fontSize: 9,
                  }}
                >
                  {p.thesis_intact_summary || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   LOADING / EMPTY
   ═══════════════════════════════════════════ */

function LoadingState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen flex items-center justify-center"
      style={{ background: "var(--bg)" }}
    >
      <div style={{ textAlign: "center" }}>
        <p style={{ color: "var(--muted)", fontSize: 12, marginBottom: 10 }}>Loading morning brief…</p>
        <SkeletonCard />
      </div>
    </motion.div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex items-center justify-center"
      style={{ background: "var(--bg)" }}
    >
      <div style={{ color: "var(--red)", fontSize: 12, maxWidth: 400, textAlign: "center" }}>
        {message}
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════
   BRIEF PAGE
   ═══════════════════════════════════════════ */

export default function BriefPage() {
  const [data, setData] = useState<BriefResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function loadBrief() {
      const token = typeof window !== "undefined" ? localStorage.getItem("atlas_token") : null;
      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const res = await fetch(`${base}/brief/today`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          if (res.status === 401) {
            router.push("/login");
            return;
          }
          throw new Error(`Brief endpoint failed: ${res.status}`);
        }
        const json = await res.json();
        setData(json);
      } catch (err: any) {
        setError(err.message || "Failed to load morning brief");
      } finally {
        setLoading(false);
      }
    }
    loadBrief();
  }, [router]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  if (!data) return <ErrorState message="No brief data available." />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      {/* Page header */}
      <div className="eyebrow">Morning Brief · {fmtDate(data.date)}</div>
      <div className="title">Good morning.</div>
      <div className="subtitle">
        Here are the changes worth knowing today.{" "}
        <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--faint)" }}>
          Generated {formatDateTime(data.generated_at)}
        </span>
      </div>
      <div className="rule" />

      {/* Verdict */}
      <VerdictCard verdict={data.verdict} detail={data.verdict_detail} date={data.date} />

      {/* KPIs */}
      <KPIs kpis={data.kpis} />

      {/* Change distribution chart */}
      {data.changes.length > 0 && (
        <div className="card" style={{ padding: "16px 20px", marginBottom: 4 }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>Change distribution</div>
          <SparkBar
            data={(() => {
              const byState: Record<string, number> = {};
              for (const c of data.changes) {
                const key = (c.attention_state || "changed").toLowerCase();
                byState[key] = (byState[key] || 0) + 1;
              }
              const colorMap: Record<string, string> = { reassess: "red", review: "amber", monitor: "green", clear: "green", ignore: "blue" };
              return Object.entries(byState).map(([label, value]) => ({ label: label.toUpperCase(), value, color: colorMap[label] || "blue" }));
            })()}
            height={80}
          />
        </div>
      )}

      {/* What Changed */}
      <div className="divider">What changed</div>
      <WhatChanged changes={data.changes} />

      {/* Watch + At-a-Glance (template: grid2 — timeline left, summary right) */}
      <div className="divider">What should I watch next?</div>
      <div className="grid2">
        <div className="card" style={{ padding: "16px 20px" }}>
          {data.watch_timeline.length === 0 ? (
            <p style={{ color: "var(--muted)", fontSize: 12 }}>No active watchpoints.</p>
          ) : (
            <div className="timeline">
              {data.watch_timeline.map((item) => (
                <div key={item.id} className="event">
                  <div className="date">{item.frequency ? item.frequency.toUpperCase() : "ONGOING"}</div>
                  <strong>
                    {item.company_symbol} · {item.description.length > 60 ? item.description.slice(0, 60) + "…" : item.description}
                  </strong>
                  <span>{item.category} · priority {item.priority}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ padding: "16px 20px" }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>At a glance</div>
          {data.at_a_glance.length === 0 ? (
            <p style={{ color: "var(--muted)", fontSize: 12 }}>Add companies to your portfolio.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {data.at_a_glance.map((p) => (
                <div key={p.company_id} style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                    <div>
                      <div style={{ fontWeight: 650, fontSize: 12, color: "var(--text)" }}>
                        {p.company_symbol === p.company_name ? p.company_symbol : `${p.company_symbol} · ${p.company_name}`}
                      </div>
                      {p.sector && (
                        <div style={{ fontSize: 9, color: "var(--faint)", marginTop: 1 }}>{p.sector}</div>
                      )}
                    </div>
                    <span className={`tag ${tagClass(p.attention_state)}`} style={{ textTransform: "capitalize" }}>
                      {p.attention_state || "—"}
                    </span>
                  </div>
                  {p.attention_rationale && (
                    <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 4, lineHeight: 1.5 }}>
                      {p.attention_rationale}
                    </div>
                  )}
                  <div style={{ display: "flex", gap: 14, marginTop: 6, fontFamily: "var(--mono)", fontSize: 9, color: "var(--faint)" }}>
                    <span>Evidence: {p.evidence_verified}</span>
                    <span>Watchpoints: {p.watchpoints_active}</span>
                    {p.latest_confidence && <span>Confidence: {p.latest_confidence}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer note */}
      <div className="note" style={{ marginTop: 14 }}>
        <strong>Atlas principle:</strong> if it does not change your understanding or decision, it does not
        belong in the morning brief.
      </div>
    </motion.div>
  );
}
