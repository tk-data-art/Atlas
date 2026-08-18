"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, ChevronDown, ChevronUp, Sparkles, Loader2 } from "lucide-react";
import { api } from "@/lib/api";

type CompanyProfile = {
  company: {
    id: string;
    symbol: string;
    name: string;
    exchange: string;
    sector: string | null;
    description: string | null;
  };
  reasoning: {
    session_id: string;
    model_version: string;
    confidence: string;
    published_at: string;
    created_at: string;
    answers: {
      what_changed: string;
      why_it_matters: string;
      should_act: string;
      watch_next: string;
      thesis_intact: string;
    } | null;
  } | null;
  attention: {
    state: string;
    rationale: string;
    triggered_at: string;
  } | null;
  evidence: {
    id: string;
    source_type: string;
    source_name: string;
    document_type: string;
    document_date: string;
    title: string;
    raw_content: string | null;
    confidence: string;
    status: string;
    verified_at: string | null;
    version: number;
    jurisdiction: string;
    tags: string[] | null;
  }[];
  watchpoints: {
    id: string;
    description: string;
    category: string;
    frequency: string | null;
    priority: number;
    is_active: boolean;
    threshold: any;
    evidence_ids: string[];
  }[];
  timeline: {
    id: string;
    event_date: string;
    event_type: string;
    title: string;
    description: string | null;
    impact_summary: string | null;
  }[];
  derivation: {
    evidence_count: number;
    evidence_ids: string[];
    watchpoint_count: number;
    watchpoint_categories: string[];
    decision_chain: {
      step: string;
      label: string;
      detail: string;
    }[];
    confidence_score: string | null;
    model_version: string | null;
  } | null;
};

const ADEL_ENABLED = process.env.NEXT_PUBLIC_ADEL_ENABLED === "true";

const ATTENTION_MAP: Record<string, { label: string; cls: string }> = {
  clear: { label: "Clear", cls: "monitor" },
  monitor: { label: "Monitor", cls: "monitor" },
  ignore: { label: "Ignore", cls: "monitor" },
  intact: { label: "Intact", cls: "monitor" },
  review: { label: "Review", cls: "review" },
  watch: { label: "Watch", cls: "review" },
  waiting: { label: "Waiting", cls: "review" },
  reassess: { label: "Reassess", cls: "reassess" },
  negative: { label: "Negative", cls: "immediate" },
  immediate: { label: "Immediate", cls: "immediate" },
  urgent: { label: "Urgent", cls: "immediate" },
};

function attentionLabel(state: string | null): string {
  if (!state) return "—";
  return ATTENTION_MAP[state.toLowerCase()]?.label || state;
}

function attentionClass(state: string | null): string {
  if (!state) return "monitor";
  return ATTENTION_MAP[state.toLowerCase()]?.cls || "monitor";
}

function confidenceLabel(c: string): string {
  const m: Record<string, string> = { high: "Verified", medium: "Cross-Referenced", low: "Pending Review" };
  return m[c.toLowerCase()] || c;
}

function tierFromSource(t: string): string {
  if (t.includes("primary") || t === "company_filing") return "TIER 1 · PRIMARY";
  if (t.includes("commentary") || t === "earnings_call") return "TIER 2 · COMMENTARY";
  return "TIER 3 · EXTERNAL";
}

function fmtDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function CompanyPage() {
  const { symbol } = useParams<{ symbol: string }>();

  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAllEvidence, setShowAllEvidence] = useState(false);
  const [expandedEvidence, setExpandedEvidence] = useState<Record<number, boolean>>({});
  const [adelTriggering, setAdelTriggering] = useState(false);

  useEffect(() => {
    if (!symbol) return;
    setLoading(true);
    setError(null);
    api.companies
      .profile(symbol)
      .then((data: any) => setProfile(data))
      .catch((e: any) => setError(e.message || "Failed to load company"))
      .finally(() => setLoading(false));
  }, [symbol]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <p style={{ color: "var(--muted)", fontSize: 12 }}>Loading…</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <p style={{ color: "var(--muted)", fontSize: 14, maxWidth: 720, margin: "0 auto", padding: "80px 24px" }}>
          {error || "Company not found."}
        </p>
      </div>
    );
  }

  const c = profile.company;
  const attnState = profile.attention?.state || null;
  const attnCls = attentionClass(attnState);
  const attnLabel = attentionLabel(attnState);
  const evidence = profile.evidence || [];
  const watchpoints = profile.watchpoints || [];
  const timeline = profile.timeline || [];
  const reasoning = profile.reasoning;
  const answers = reasoning?.answers;

  const displayedEvidence = showAllEvidence ? evidence : evidence.slice(0, 3);

  const toggleEvidence = (idx: number) =>
    setExpandedEvidence((prev) => ({ ...prev, [idx]: !prev[idx] }));

  const triggerAdel = async () => {
    if (!symbol) return;
    setAdelTriggering(true);
    setError(null);
    try {
      const token = localStorage.getItem("atlas_token");
      if (!token) {
        setError("You must be signed in to trigger ADEL.");
        setAdelTriggering(false);
        return;
      }
      await api.reasoning.deliberate(symbol, token);
      const updated: any = await api.companies.profile(symbol);
      setProfile(updated);
    } catch (e: any) {
      setError(e.message || "ADEL deliberation failed");
    } finally {
      setAdelTriggering(false);
    }
  };

  return (
    <div className="wrap">
      {/* Back navigation */}
      <button
        onClick={() => window.history.back()}
        style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          marginTop: 24, marginBottom: 32,
          background: "none", border: "none",
          color: "var(--blue)", fontFamily: "var(--font-ui)",
          fontSize: 13, fontWeight: 500, cursor: "pointer", padding: 0,
        }}
      >
        <ArrowLeft size={14} />
        Portfolio
      </button>

      {/* Company Header */}
      <div style={{ marginBottom: 4 }}>
        <div className="eyebrow" style={{ marginBottom: 4 }}>Company</div>
        <div className="title" style={{ fontSize: 24 }}>{c.name}</div>
        <div className="mono" style={{ color: "var(--muted)", fontSize: 12, marginTop: 4 }}>
          {c.exchange}: {c.symbol} · {c.sector || "N/A"}
        </div>
      </div>

      {/* Opening Statement */}
      <div style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.7, marginBottom: 32, padding: "16px 0", borderBottom: "1px solid var(--line)" }}>
        {profile.attention?.rationale || `${c.name} — no attention rationale yet.`}
      </div>

      {/* Verdict Card */}
      <div className="hero" style={{ padding: "20px 22px", marginBottom: 16 }}>
        <div className="verdict">
          <div>
            <div className="eyebrow" style={{ marginBottom: 4 }}>Status</div>
            <div className={`status ${attnCls}`} style={{ fontSize: 25, marginTop: 2 }}>{attnLabel.toUpperCase()}</div>
          </div>
          <div className="meta">
            {profile.attention?.triggered_at && (
              <>
                Assessed {fmtDate(profile.attention.triggered_at)}
                <br />
                Model {reasoning?.model_version || "?"} · Confidence {reasoning?.confidence || "?"}
              </>
            )}
          </div>
        </div>
        {answers?.thesis_intact && (
          <div className="summary">{answers.thesis_intact}</div>
        )}
      </div>

      {/* ADE Derivation Chain */}
      {profile.derivation && (
        <div className="card" style={{ padding: "20px 22px", marginBottom: 14 }}>
          <div className="section-head" style={{ marginBottom: 14 }}>ADE Attention Derivation</div>
          {profile.derivation.decision_chain.map((step, i) => (
            <div key={i} style={{ display: "flex", gap: 14, alignItems: "flex-start", padding: "10px 0", borderTop: i === 0 ? "none" : "1px solid var(--line)" }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: "var(--raised)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700, color: "var(--muted)", flexShrink: 0, marginTop: 1 }}>
                {i + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "var(--font-ui)", fontSize: 12, fontWeight: 600, color: "var(--text)", marginBottom: 2 }}>{step.label}</div>
                <div style={{ fontFamily: "var(--font-ui)", fontSize: 11, color: "var(--muted)", lineHeight: 1.5 }}>{step.detail}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Published Reasoning — 5 Questions */}
      {answers && (
        <>
          <div className="divider">
            <span className="divider-text">Published Analysis</span>
          </div>
          {reasoning.published_at && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, fontSize: 11, color: "var(--muted)" }}>
              <Sparkles size={12} style={{ color: "var(--blue)" }} />
              <span>Published {fmtDate(reasoning.published_at)} · model {reasoning.model_version} · confidence {reasoning.confidence}</span>
            </div>
          )}
          {([
            { key: "what_changed", title: "What Changed" },
            { key: "why_it_matters", title: "Why It Matters" },
            { key: "should_act", title: "Should I Act" },
            { key: "watch_next", title: "What to Watch" },
            { key: "thesis_intact", title: "Is My Thesis Intact" },
          ] as const).map((q, i) => (
            <div key={q.key} className="question" style={{ padding: "14px 0", borderTop: "1px solid var(--line)" }}>
              <div className="q" style={{ fontSize: 9, color: "var(--faint)", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, marginBottom: 6 }}>
                {String(i + 1).padStart(2, "0")} / {q.title.toUpperCase()}
              </div>
              <div className="a" style={{ fontSize: 13, fontWeight: 650, marginTop: 3 }}>{answers![q.key]}</div>
            </div>
          ))}
        </>
      )}

      {/* Business trend horizon */}
      <div className="divider">
        <span className="divider-text">Business Trend</span>
      </div>
      <div className="card" style={{ padding: "20px 22px", marginBottom: 14 }}>
        <h3 style={{ fontFamily: "var(--font-ui)", fontSize: 14, fontWeight: 700, marginBottom: 14 }}>
          Business model · trend
        </h3>
        <div className="horizon">
          <div className="hcell">
            <small>Cash engine</small>
            <b style={{ color: "var(--green)" }}>Strong</b>
            <span>Supports investment thesis.</span>
          </div>
          <div className="hcell">
            <small>Growth engine</small>
            <b style={{ color: "var(--amber)" }}>Testing</b>
            <span>Needs evidence.</span>
          </div>
          <div className="hcell">
            <small>Valuation</small>
            <b>Waiting</b>
            <span>Depends on sustained improvement.</span>
          </div>
        </div>
      </div>

      {/* Evidence Ledger */}
      {evidence.length > 0 && (
        <>
          <div className="divider">
            <span className="divider-text">Evidence Ledger</span>
          </div>
          <div style={{ marginBottom: 32 }}>
            {displayedEvidence.map((item, i) => {
              const age = !item.document_date ? "● Fresh" : (() => {
                const days = Math.floor((Date.now() - new Date(item.document_date).getTime()) / 86400000);
                return days <= 30 ? "● Fresh" : days <= 90 ? "● Aging" : "● Stale";
              })();
              const ageCls = age.includes("Fresh") ? "fresh" : "aging";
              const tier = tierFromSource(item.source_type);
              return (
                <div key={item.id} className="evidence" style={{ border: "1px solid var(--line)", background: "var(--surface)", padding: "16px 18px", marginBottom: 9 }}>
                  <div className="ehead" style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
                    <div>
                      <span className="eid" style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, color: "var(--navy)" }}>EV-{String(i + 1).padStart(2, "0")}</span>
                      <span className="tier" style={{ fontSize: 8, padding: "3px 6px", background: "var(--raised)", color: "var(--blue)", marginLeft: 5 }}>{tier}</span>
                    </div>
                    <span className={ageCls} style={{ fontSize: 9, color: ageCls === "fresh" ? "var(--green)" : "var(--amber)" }}>{age}</span>
                  </div>
                  <div style={{ fontFamily: "var(--font-ui)", fontSize: 13, fontWeight: 600, color: "var(--text)", margin: "8px 0 3px" }}>{item.title || item.document_type}</div>
                  <div className="source" style={{ fontSize: 10, color: "var(--muted)" }}>{item.source_name} · {item.document_type}</div>
                  <div className="ef" style={{ display: "flex", gap: 12, flexWrap: "wrap", color: "var(--faint)", font: "9px var(--font-mono)", marginTop: 10 }}>
                    <span>{confidenceLabel(item.confidence)}</span>
                    <span>{fmtDate(item.document_date)}</span>
                    {item.version > 1 && <span>v{item.version}</span>}
                    <span>{item.jurisdiction}</span>
                  </div>
                </div>
              );
            })}
            {evidence.length > 3 && (
              <button
                onClick={() => setShowAllEvidence((prev) => !prev)}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 6,
                  marginTop: 12, background: "none", border: "none",
                  color: "var(--blue)", fontFamily: "var(--font-ui)",
                  fontSize: 12, fontWeight: 500, cursor: "pointer", padding: 0,
                }}
              >
                {showAllEvidence ? <span>Show less <ChevronUp size={14} /></span> : <span>Show all {evidence.length} items <ChevronDown size={14} /></span>}
              </button>
            )}
          </div>
        </>
      )}

      {/* Watchpoints */}
      {watchpoints.length > 0 && (
        <>
          <div className="divider">
            <span className="divider-text">What to Watch</span>
          </div>
          <div style={{ marginBottom: 32 }}>
            {watchpoints.map((wp, i) => {
              const linkedEvidence = (wp.evidence_ids || []).map(eid => {
                const ev = evidence.find(e => e.id === eid);
                return ev ? { id: eid, title: ev.title, confidence: ev.confidence, date: ev.document_date } : null;
              }).filter(Boolean);

              return (
                <div
                  key={wp.id}
                  style={{ display: "flex", gap: 14, alignItems: "flex-start", padding: "10px 0", borderTop: i === 0 ? "none" : "1px solid var(--line)" }}
                >
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--muted)", minWidth: 24, flexShrink: 0 }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "var(--font-ui)", fontSize: 12, fontWeight: 600, color: "var(--text)", marginBottom: 2 }}>{wp.description}</div>
                    <div style={{ display: "flex", gap: 12, fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--muted)", flexWrap: "wrap" }}>
                      <span>{wp.category}</span>
                      {wp.frequency && <span>· {wp.frequency}</span>}
                      <span>· P{wp.priority}</span>
                      {linkedEvidence.length > 0 && <span style={{ color: "var(--green)" }}>· {linkedEvidence.length} evidence linked</span>}
                    </div>
                    {linkedEvidence.length > 0 && (
                      <div style={{ marginTop: 4, paddingLeft: 10, borderLeft: "2px solid var(--line)" }}>
                        {linkedEvidence.slice(0, 3).map((ev: any) => (
                          <div key={ev.id} style={{ fontFamily: "var(--font-ui)", fontSize: 10, color: "var(--muted)", lineHeight: 1.5, marginBottom: 2 }}>
                            ↳ {ev.title.length > 60 ? ev.title.slice(0, 60) + "…" : ev.title} <span style={{ fontFamily: "var(--font-mono)" }}>({ev.confidence}, {fmtDate(ev.date)})</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Timeline */}
      {timeline.length > 0 && (
        <>
          <div className="divider">
            <span className="divider-text">Timeline</span>
          </div>
          <div className="card" style={{ padding: "16px 20px", marginBottom: 14 }}>
            <div className="timeline">
              {timeline.map((evt, i) => (
                <div key={evt.id} className="event" style={{ padding: "0 0 18px" }}>
                  <div className="date" style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--faint)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    {evt.event_date ? new Date(evt.event_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toUpperCase() : ""}
                  </div>
                  <strong style={{ fontFamily: "var(--font-ui)", fontSize: 12, fontWeight: 600, color: "var(--text)" }}>{evt.title}</strong>
                  {evt.description && (
                    <span style={{ fontFamily: "var(--font-ui)", fontSize: 11, color: "var(--muted)" }}>{evt.description}</span>
                  )}
                  {evt.impact_summary && (
                    <div className="note" style={{ marginTop: 6, padding: "10px 14px", background: "var(--raised)", border: "1px solid var(--line)", color: "var(--muted)", fontSize: 10 }}>{evt.impact_summary}</div>
                  )}
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--faint)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{evt.event_type}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* No watchpoints/timeline notice */}
      {watchpoints.length === 0 && timeline.length === 0 && (
        <div className="note" style={{ marginTop: 14 }}>
          No watchpoints or timeline events yet for this company.
        </div>
      )}

      {/* Footer metadata */}
      <div style={{ marginTop: 48, paddingTop: 20, borderTop: "1px solid var(--line)", display: "flex", justifyContent: "space-between", fontFamily: "var(--font-ui)", fontSize: 11, color: "var(--muted)" }}>
        <span>{c.symbol} · {c.exchange}</span>
        {profile.attention?.triggered_at && (
          <span>Assessed {fmtDate(profile.attention.triggered_at)}</span>
        )}
      </div>
    </div>
  );
}
