"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

type Props = {
  eyebrow: string;
  title: string;
  subtitle: string;
  phase: 1 | 2 | 3;
  deliverable: string;
  trigger?: string;
};

export default function StubPage({ eyebrow, title, subtitle, phase, deliverable, trigger }: Props) {
  const router = useRouter();

  const phaseLabel = phase === 1 ? "Phase 1 · planned" : phase === 2 ? "Phase 2 · Conviction Layer" : "Phase 3 · Institutional Layer";
  const phaseColor = phase === 1 ? "var(--blue)" : phase === 2 ? "var(--amber)" : "var(--navy)";

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", padding: "0 24px 80px" }}>
      <button
        onClick={() => router.push("/brief")}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          marginTop: 24,
          marginBottom: 32,
          background: "none",
          border: "none",
          color: "var(--accent)",
          fontFamily: "var(--font-ui)",
          fontSize: 13,
          fontWeight: 500,
          cursor: "pointer",
          padding: 0,
        }}
      >
        <ArrowLeft size={14} />
        Morning Brief
      </button>

      <div className="section-card" style={{ padding: "40px 36px", marginBottom: 32 }}>
        <div className="eyebrow" style={{ marginBottom: 10 }}>{eyebrow}</div>
        <h1 className="display-title" style={{ fontSize: 30, marginBottom: 12 }}>{title}</h1>
        <p className="body-reading" style={{ fontSize: 15, color: "var(--ink-secondary)", lineHeight: 1.7, marginBottom: 0 }}>
          {subtitle}
        </p>
      </div>

      <div
        className="section-card"
        style={{
          padding: "28px 32px",
          marginBottom: 24,
          borderLeft: `3px solid ${phaseColor}`,
        }}
      >
        <div className="eyebrow" style={{ marginBottom: 10, color: phaseColor }}>{phaseLabel}</div>
        <div className="display-title" style={{ fontSize: 16, marginBottom: 8 }}>What this page will do</div>
        <p className="body-reading" style={{ fontSize: 13, color: "var(--ink-secondary)", lineHeight: 1.65, marginBottom: 0 }}>
          {deliverable}
        </p>
      </div>

      {trigger && (
        <div className="section-card" style={{ padding: "22px 32px", marginBottom: 24 }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Activation trigger</div>
          <p className="body-reading" style={{ fontSize: 13, color: "var(--ink-secondary)", lineHeight: 1.65, marginBottom: 0 }}>
            {trigger}
          </p>
        </div>
      )}

      <div
        style={{
          padding: "14px 18px",
          background: "var(--raised)",
          borderLeft: "2px solid var(--line)",
          fontFamily: "var(--font-ui)",
          fontSize: 11,
          fontStyle: "italic",
          color: "var(--muted)",
          lineHeight: 1.55,
        }}
      >
        <strong>Atlas principle:</strong> this page is built only when the Phase 1 surface is complete and the
        investor needs it. The route exists so the navigation contract is honored now.
      </div>
    </div>
  );
}
