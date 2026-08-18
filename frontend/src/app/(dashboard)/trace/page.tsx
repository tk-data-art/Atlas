"use client";

import { FadeIn } from "@/components/shared/FadeIn";

export default function TracePage() {
  const traceChain = [
    { layer: "Assessment", id: "ADE-#17", result: "Monitor", version: "ADE v1.0" },
    { layer: "Deliberation", id: "ADEL-#17", result: "High confidence", version: "ADEL v1.0" },
    { layer: "Evidence", id: "E-01—E-08", result: "Verified / mixed freshness", version: "EVS v1.0" },
    { layer: "Doctrine", id: "BM / FN / CP / GV", result: "Applied", version: "Doctrine v1.0" },
  ];

  const checks = [
    { label: "Source quality", result: "Passed", cls: "green" },
    { label: "Freshness", result: "Passed", cls: "green" },
    { label: "Contradiction check", result: "Passed", cls: "green" },
    { label: "Doctrine consistency", result: "Passed", cls: "green" },
  ];

  const wouldChange = [
    { dot: "amber", title: "Growth condition deteriorates", reason: "Requires fresh verified evidence and another deliberation." },
    { dot: "red", title: "Critical cash condition breaks", reason: "Would trigger reassessment." },
  ];

  return (
    <div>
      <div className="eyebrow">System · Trace</div>
      <div className="title">Why Atlas reached this conclusion</div>
      <div className="subtitle">
        The investor should rarely need this page. It exists when trust requires inspection.
      </div>
      <div className="rule" />

      {/* Hero */}
      <div className="hero" style={{ marginBottom: 14 }}>
        <div className="eyebrow" style={{ marginBottom: 6 }}>Trace chain</div>
        <div className="statement">
          <strong>Assessment → Deliberation → Evidence → Source</strong>
        </div>
        <div className="summary">
          Every important conclusion can be traced back through the reasoning graph without exposing unnecessary system complexity on the investor-facing pages.
        </div>
      </div>

      {/* Trace chain table */}
      <div className="card" style={{ padding: "0 20px", marginBottom: 16 }}>
        <table className="table">
          <thead>
            <tr>
              <th>Layer</th>
              <th>ID</th>
              <th>Result</th>
              <th>Version</th>
            </tr>
          </thead>
          <tbody>
            {traceChain.map((row) => (
              <tr key={row.layer}>
                <td>{row.layer}</td>
                <td style={{ fontFamily: "var(--mono)" }}>{row.id}</td>
                <td>{row.result}</td>
                <td>{row.version}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* What was checked + What would change */}
      <div className="grid2">
        <div className="card" style={{ padding: "16px 20px" }}>
          <h3 style={{ fontFamily: "var(--font-ui)", fontSize: 13, fontWeight: 700, marginBottom: 12 }}>What was checked?</h3>
          {checks.map((c) => (
            <div key={c.label} className="row">
              <div className="rowtop">
                <span className="rowtitle">{c.label}</span>
                <span className={`tag ${c.cls}`}>{c.result}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: "16px 20px" }}>
          <h3 style={{ fontFamily: "var(--font-ui)", fontSize: 13, fontWeight: 700, marginBottom: 12 }}>What would change the verdict?</h3>
          {wouldChange.map((w, i) => (
            <div key={i} className="condition">
              <i className={`dot ${w.dot}`} />
              <div>
                <div className="condtitle">{w.title}</div>
                <div className="condreason">{w.reason}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
