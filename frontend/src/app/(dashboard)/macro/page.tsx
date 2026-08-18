"use client";

import { FadeIn } from "@/components/shared/FadeIn";

export default function MacroPage() {
  return (
    <FadeIn>
      <div className="eyebrow">Macro</div>
      <div className="title">Macro, translated</div>
      <div className="subtitle">
        Only economic developments with a plausible portfolio connection are surfaced.
      </div>
      <div className="rule" />

      {/* Hero */}
      <div className="hero" style={{ marginBottom: 14 }}>
        <div className="eyebrow" style={{ marginBottom: 6 }}>Macro conclusion</div>
        <div className="statement">
          <strong>Rates are the main macro variable to watch.</strong> Atlas links macro signals to holdings instead of presenting an economic news feed.
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid3" style={{ marginBottom: 8 }}>
        <div className="kpi">
          <span>Rates</span>
          <b style={{ color: "var(--blue)" }}>Watch</b>
        </div>
        <div className="kpi">
          <span>Inflation</span>
          <b style={{ color: "var(--green)" }}>Stable</b>
        </div>
        <div className="kpi">
          <span>USD/INR</span>
          <b style={{ color: "var(--amber)" }}>Review</b>
        </div>
      </div>

      {/* Signal table */}
      <div className="card" style={{ padding: "0 20px" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Macro signal</th>
              <th>Portfolio link</th>
              <th>Current read</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Interest rates</td>
              <td>Financials</td>
              <td style={{ color: "var(--blue)" }}>Watch</td>
            </tr>
            <tr>
              <td>USD/INR</td>
              <td>IT exporters</td>
              <td style={{ color: "var(--amber)" }}>Review</td>
            </tr>
            <tr>
              <td>Oil</td>
              <td>Consumer / energy</td>
              <td>Low current relevance</td>
            </tr>
          </tbody>
        </table>
      </div>
    </FadeIn>
  );
}
