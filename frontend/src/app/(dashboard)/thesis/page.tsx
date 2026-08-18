"use client";

import { FadeIn } from "@/components/shared/FadeIn";

export default function ThesisPage() {
  const conditions = [
    { dot: "green", title: "Cash generation remains strong", reason: "Latest evidence supports the condition.", tag: "Intact", tagClass: "green" },
    { dot: "green", title: "Core market position remains defensible", reason: "No structural competitive break identified.", tag: "Intact", tagClass: "green" },
    { dot: "amber", title: "Growth engine moves toward sustainable profitability", reason: "Direction is positive; duration is not yet sufficient for confirmation.", tag: "Watch", tagClass: "amber" },
    { dot: "green", title: "Capital allocation remains disciplined", reason: "No new evidence of structural deterioration.", tag: "Intact", tagClass: "green" },
    { dot: "blue", title: "Valuation rerating becomes justified", reason: "Lagging outcome; depends on operating evidence.", tag: "Waiting", tagClass: "blue" },
  ];

  const timelineEvents = [
    { date: "JAN 2025 · FORMATION", title: "Thesis created", desc: "Core belief converted into measurable conditions." },
    { date: "AUG 2025 · REVIEW", title: "Growth condition moved to watch", desc: "Evidence improved, but confirmation was insufficient." },
    { date: "MAR 2026 · STRENGTHENED", title: "Operating evidence improved", desc: "Two conditions moved closer to intact." },
    { date: "AUG 2026 · CURRENT", title: "Thesis remains active", desc: "No critical condition has broken." },
  ];

  return (
    <FadeIn>
      <div className="eyebrow">Conviction · My Thesis</div>
      <div className="title">Is my long-term thesis still intact?</div>
      <div className="subtitle">
        This is the investor&apos;s conviction layer: what you believed, what had to be true, what changed, and whether the evidence still supports it.
      </div>
      <div className="rule" />

      {/* Hero */}
      <div className="hero" style={{ marginBottom: 14 }}>
        <div className="verdict">
          <div>
            <div className="eyebrow" style={{ marginBottom: 4 }}>Thesis state</div>
            <div className="status monitor" style={{ fontSize: 25, marginTop: 2 }}>ACTIVE</div>
          </div>
          <div className="meta">
            7 conditions · 6 intact · 1 watch<br />
            Last review · 14 Aug 2026
          </div>
        </div>
        <div className="summary">
          <strong>Conclusion:</strong> The long-term investment thesis remains intact. One condition requires another evidence point before Atlas upgrades or downgrades conviction.
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid3" style={{ marginBottom: 8 }}>
        <div className="kpi">
          <span>Thesis health</span>
          <b style={{ color: "var(--green)" }}>8.2 / 10</b>
        </div>
        <div className="kpi">
          <span>Critical conditions</span>
          <b>2</b>
        </div>
        <div className="kpi">
          <span>Next checkpoint</span>
          <b style={{ fontSize: 14 }}>Q3 results</b>
        </div>
      </div>

      {/* Investment belief */}
      <div className="divider">Thesis in one view</div>
      <div className="card" style={{ padding: "16px 20px" }}>
        <div className="question">
          <div className="q">Investment belief</div>
          <div className="a">The core business can compound while the portfolio of businesses improves capital efficiency.</div>
        </div>
        <div className="question">
          <div className="q">What must be true?</div>
          <div className="a">Cash engine stays strong; growth engine improves; competitive position remains defensible.</div>
        </div>
        <div className="question">
          <div className="q">What would break it?</div>
          <div className="a">Persistent deterioration in critical cash generation, structural loss of moat, or evidence that the expected improvement is not materialising.</div>
        </div>
      </div>

      {/* Condition monitor */}
      <div className="divider">Condition monitor</div>
      <div className="card" style={{ padding: "0 20px" }}>
        {conditions.map((c, i) => (
          <div key={i} className="condition">
            <i className={`dot ${c.dot}`} />
            <div>
              <div className="condtitle">{c.title}</div>
              <div className="condreason">{c.reason}</div>
            </div>
            <span className={`tag ${c.tagClass}`}>{c.tag}</span>
          </div>
        ))}
      </div>

      {/* Horizon */}
      <div className="divider">Investment horizon</div>
      <div className="horizon">
        <div className="hcell">
          <small>Short term</small>
          <b style={{ color: "var(--amber)" }}>Watch</b>
          <span>One condition needs confirmation.</span>
        </div>
        <div className="hcell">
          <small>Medium term</small>
          <b style={{ color: "var(--green)" }}>Positive</b>
          <span>Operating trajectory supports thesis.</span>
        </div>
        <div className="hcell">
          <small>Long term</small>
          <b style={{ color: "var(--green)" }}>Intact</b>
          <span>No structural thesis break.</span>
        </div>
      </div>

      {/* Thesis evolution timeline */}
      <div className="divider">Thesis evolution</div>
      <div className="card" style={{ padding: "16px 20px" }}>
        <div className="timeline">
          {timelineEvents.map((ev, i) => (
            <div key={i} className="event">
              <div className="date">{ev.date}</div>
              <strong>{ev.title}</strong>
              <span>{ev.desc}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="note" style={{ marginTop: 14 }}>
        This page should answer one question without forcing the investor to reconstruct the reasoning: <strong>&ldquo;Has the reason I own this investment changed?&rdquo;</strong>
      </div>
    </FadeIn>
  );
}
