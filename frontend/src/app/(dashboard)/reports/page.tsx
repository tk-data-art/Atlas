"use client";

import { FadeIn } from "@/components/shared/FadeIn";

export default function ReportsPage() {
  const reports = [
    { date: "TODAY · DAILY", title: "Morning Brief", desc: "What changed · why it matters · what to watch" },
    { date: "WEEK 32 · WEEKLY", title: "Weekly Investment Review", desc: "Week-on-week movement · thesis changes · next week" },
    { date: "JUL 2026 · MONTHLY", title: "Monthly Thesis Review", desc: "Long-term thesis · macro · competition · risk" },
  ];

  const historyEvents = [
    { date: "AUG 2026", title: "Thesis remains active", desc: "Health 8.2/10 · one condition under watch." },
    { date: "JUL 2026", title: "Operating evidence strengthened", desc: "Two conditions improved." },
    { date: "JUN 2026", title: "No material change", desc: "Evidence remained supportive." },
    { date: "JAN 2026", title: "Thesis baseline", desc: "Original conditions established." },
  ];

  return (
    <div>
      <div className="eyebrow">Conviction · Reports</div>
      <div className="title">Investment memory</div>
      <div className="subtitle">
        Daily awareness, weekly synthesis, monthly review. Reports are not archives; they preserve how the investment story evolved.
      </div>
      <div className="rule" />

      {/* Report cards */}
      <div className="grid3">
        {reports.map((r, i) => (
          <div key={i} className="card report-card" style={{ padding: "18px 20px", cursor: "pointer" }}>
            <div className="report-date">{r.date}</div>
            <div className="report-title">{r.title}</div>
            <div className="report-desc">{r.desc}</div>
          </div>
        ))}
      </div>

      {/* Weekly synthesis */}
      <div className="divider">Weekly synthesis</div>
      <div className="card" style={{ padding: "18px 22px" }}>
        <div className="grid2">
          <div>
            <div className="eyebrow" style={{ marginBottom: 6 }}>This week</div>
            <h3 style={{ fontFamily: "var(--font-ui)", fontSize: 14, fontWeight: 700, marginTop: 4, marginBottom: 6 }}>The portfolio improved, but one uncertainty remains.</h3>
            <p className="copy">Two operating signals strengthened. One thesis condition remains under watch. No critical condition broke.</p>
          </div>
          <div>
            <div className="eyebrow" style={{ marginBottom: 6 }}>Next week</div>
            <h3 style={{ fontFamily: "var(--font-ui)", fontSize: 14, fontWeight: 700, marginTop: 4, marginBottom: 6 }}>Watch order flow and the next financial-sector signal.</h3>
            <p className="copy">Atlas will refresh the relevant evidence when the information half-life or trigger requires it.</p>
          </div>
        </div>
      </div>

      {/* Monthly review */}
      <div className="divider">Monthly review</div>
      <div className="card" style={{ padding: "0 20px" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Dimension</th>
              <th>Last month</th>
              <th>This month</th>
              <th>Direction</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Business quality</td>
              <td>Stable</td>
              <td>Improving</td>
              <td style={{ color: "var(--green)" }}>↑</td>
            </tr>
            <tr>
              <td>Thesis health</td>
              <td>7.8 / 10</td>
              <td>8.2 / 10</td>
              <td style={{ color: "var(--green)" }}>↑</td>
            </tr>
            <tr>
              <td>Competitive position</td>
              <td>Stable</td>
              <td>Stable</td>
              <td>→</td>
            </tr>
            <tr>
              <td>Macro risk</td>
              <td>Low</td>
              <td>Moderate</td>
              <td style={{ color: "var(--amber)" }}>↑</td>
            </tr>
            <tr>
              <td>Thesis status</td>
              <td>Active</td>
              <td>Active</td>
              <td style={{ color: "var(--green)" }}>Intact</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Thesis history */}
      <div className="divider">Thesis history</div>
      <div className="card" style={{ padding: "16px 20px" }}>
        <div className="timeline">
          {historyEvents.map((ev, i) => (
            <div key={i} className="event">
              <div className="date">{ev.date}</div>
              <strong>{ev.title}</strong>
              <span>{ev.desc}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="note" style={{ marginTop: 14 }}>
        <strong>Information cadence:</strong> Daily tells the investor what changed. Weekly explains the pattern. Monthly asks whether the long-term thesis is still intact.
      </div>
    </div>
  );
}
