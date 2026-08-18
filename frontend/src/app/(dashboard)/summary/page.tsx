"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { COMPANIES } from "@/lib/companies";

const ATTENTION_ORDER = ["Hot", "Heating", "Warming", "Clear"];

const LEVEL_CONFIG: Record<string, { label: string; bg: string; text: string; short: string }> = {
  "Hot": { label: "Alert", bg: "#C0392B", text: "#fff", short: "Alert" },
  "Heating": { label: "Reassess", bg: "#D35400", text: "#fff", short: "Reassess" },
  "Warming": { label: "Watch", bg: "#B8862D", text: "#fff", short: "Watch" },
  "Clear": { label: "Normal", bg: "#5F8B7F", text: "#fff", short: "Normal" },
};

export default function ExecutiveSummaryPage() {
  const router = useRouter();

  const sorted = [...COMPANIES].sort((a, b) => {
    const ai = ATTENTION_ORDER.indexOf(a.attention);
    const bi = ATTENTION_ORDER.indexOf(b.attention);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  const needsAttention = sorted.filter((c) => c.attention !== "Clear");
  const alertCount = sorted.filter((c) => c.watchLevel === "Alert").length;
  const watchCount = sorted.filter((c) => c.watchLevel === "Watch" || c.watchLevel === "Reassess").length;

  const opening = sorted.length > 0
    ? sorted[0].openingStatement
    : "No positions tracked yet.";

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 24px 80px" }}>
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

      {/* Header */}
      <div className="section-card" style={{ padding: "36px 32px", marginBottom: 48 }}>
        <div className="eyebrow" style={{ marginBottom: 8 }}>Executive Summary</div>
        <h1 className="display-title" style={{ fontSize: 28, marginBottom: 8 }}>Portfolio Verdict</h1>
        <p className="body-reading" style={{ fontSize: 14, color: "var(--ink-secondary)", marginTop: 4 }}>
          {COMPANIES.length} positions tracked · {alertCount} require action · {watchCount} on watch
        </p>
      </div>

      {/* Verdict banner */}
      <div className="section-card" style={{ padding: "28px 32px", marginBottom: 48, borderLeft: alertCount > 0 ? "3px solid var(--attn-hot)" : "3px solid var(--success)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: alertCount > 0 ? "var(--attn-hot)" : "var(--success)",
              flexShrink: 0,
            }}
          />
          <div>
            <div className="display-title" style={{ fontSize: 16, marginBottom: 2 }}>
              {alertCount > 0 ? "ATTENTION REQUIRED" : "ON TRACK"}
            </div>
            <p className="body-reading" style={{ fontSize: 14, color: "var(--ink-secondary)", marginTop: 0 }}>
              {opening}
            </p>
          </div>
        </div>
      </div>

      {/* Opening Statements — sorted by thermal priority */}
      <div style={{ marginBottom: 48 }}>
        <div className="divider">
          <span className="divider-text">Position Verdicts</span>
        </div>

        {sorted.map((c, i) => {
          const cfg = LEVEL_CONFIG[c.attention] || LEVEL_CONFIG["Clear"];
          const isHot = c.attention === "Hot" || c.attention === "Heating";

          return (
            <div
              key={c.key}
              className="section-card"
              style={{
                padding: "24px 32px",
                marginBottom: 16,
                borderLeft: isHot ? `3px solid ${c.attentionColor}` : "none",
              }}
            >
              <div style={{ display: "flex", gap: 16 }}>
                {/* Left: content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <button
                    onClick={() => router.push(`/company/${c.symbol}`)}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      cursor: "pointer",
                      textAlign: "left",
                      display: "block",
                      marginBottom: 6,
                    }}
                  >
                    <span
                      className="display-title"
                      style={{ fontSize: 17, color: "var(--ink)" }}
                    >
                      {c.name}
                    </span>
                  </button>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 11,
                      color: "var(--ink-muted)",
                      marginBottom: 8,
                    }}
                  >
                    {c.symbol} · {c.sector}
                  </div>
                  <p
                    className="body-reading"
                    style={{ fontSize: 14, color: "var(--ink-secondary)", marginBottom: 12, lineHeight: 1.65 }}
                  >
                    {c.openingStatement}
                  </p>

                  {/* Snapshot */}
                  <div
                    style={{
                      display: "flex",
                      gap: 16,
                      flexWrap: "wrap",
                    }}
                  >
                    {c.snapshot.slice(0, 4).map((s) => (
                      <div key={s.label}>
                        <div
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 10,
                            color: "var(--ink-muted)",
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                            marginBottom: 2,
                          }}
                        >
                          {s.label}
                        </div>
                        <div
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 13,
                            color: "var(--ink)",
                          }}
                        >
                          {s.value}
                          {s.change && (
                            <span
                              style={{
                                marginLeft: 6,
                                color:
                                  s.positive === true
                                    ? "var(--success)"
                                    : s.positive === false
                                    ? "var(--attn-hot)"
                                    : "inherit",
                              }}
                            >
                              {s.change}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: badge + date */}
                <div
                  style={{
                    flexShrink: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    gap: 8,
                  }}
                >
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      letterSpacing: "0.06em",
                      padding: "3px 8px",
                      borderRadius: 2,
                      background: cfg.bg,
                      color: cfg.text,
                    }}
                  >
                    {cfg.short.toUpperCase()}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 10,
                      color: "var(--ink-muted)",
                    }}
                  >
                    {c.assessed}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div style={{ textAlign: "center", padding: "32px 0 0", fontFamily: "var(--font-ui)", fontSize: 11, color: "var(--ink-muted)" }}>
        Atlas v2 · {COMPANIES.length} positions tracked · Not investment advice
      </div>
    </div>
  );
}
