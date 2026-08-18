"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type Evidence = {
  id: string;
  source_type: string;
  source_name: string;
  document_type: string;
  document_date: string;
  title: string;
  status: string;
};

function tierFromSource(t: string): string {
  if (t.includes("primary") || t === "company_filing") return "TIER 1 · PRIMARY";
  if (t.includes("commentary") || t === "earnings_call") return "TIER 2 · COMMENTARY";
  return "TIER 3 · EXTERNAL";
}

function ageLabel(iso: string): { label: string; cls: string } {
  if (!iso) return { label: "● Fresh", cls: "fresh" };
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 30) return { label: "● Fresh", cls: "fresh" };
  if (days <= 90) return { label: "● Aging", cls: "aging" };
  return { label: "● Stale", cls: "aging" };
}

export default function EvidencePage() {
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.evidence.list();
        setEvidence(Array.isArray(data) ? data : []);
      } catch {
        setEvidence([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const verified = evidence.filter((e) => e.status === "verified").length;
  const freshCount = evidence.filter((e) => {
    if (!e.document_date) return false;
    const days = Math.floor((Date.now() - new Date(e.document_date).getTime()) / 86400000);
    return days <= 30;
  }).length;
  const agingCount = evidence.filter((e) => {
    if (!e.document_date) return false;
    const days = Math.floor((Date.now() - new Date(e.document_date).getTime()) / 86400000);
    return days > 30 && days <= 90;
  }).length;

  const qualityScore = evidence.length > 0 ? Math.round((verified / evidence.length) * 100) : 0;

  return (
    <div>
      <div className="eyebrow">Conviction · Evidence</div>
      <div className="title">Evidence behind the conclusion</div>
      <div className="subtitle">
        Evidence is organised around claims and thesis conditions — not as a document library.
      </div>
      <div className="rule" />

      {/* KPI strip */}
      <div className="grid3" style={{ marginBottom: 8 }}>
        <div className="kpi">
          <span>Evidence items</span>
          <b>{evidence.length}</b>
        </div>
        <div className="kpi">
          <span>Fresh</span>
          <b style={{ color: "var(--green)" }}>{freshCount}</b>
        </div>
        <div className="kpi">
          <span>Aging</span>
          <b style={{ color: "var(--amber)" }}>{agingCount}</b>
        </div>
      </div>

      {/* Claim → evidence */}
      <div className="divider">Claim → evidence</div>

      <div className="claim">
        <b>Claim: The core cash engine remains strong.</b>
        <div className="conclusion">Supported by primary company evidence and corroborating external evidence.</div>
        <div className="trace">SC-01 · SC-07 · Confidence HIGH · Last verified 2h ago</div>
      </div>

      {/* Evidence cards */}
      {loading ? (
        <p style={{ color: "var(--muted)", fontSize: 12 }}>Loading evidence…</p>
      ) : evidence.length === 0 ? (
        <p style={{ color: "var(--muted)", fontSize: 12 }}>No evidence recorded yet.</p>
      ) : (
        evidence.slice(0, 8).map((e, i) => {
          const age = ageLabel(e.document_date);
          const tier = tierFromSource(e.source_type);
          const halfLife = e.source_type.includes("primary") ? "90d" : e.source_type.includes("commentary") ? "60d" : "90d";
          const remaining = e.document_date
            ? Math.max(0, 90 - Math.floor((Date.now() - new Date(e.document_date).getTime()) / 86400000))
            : 0;
          return (
            <div key={e.id} className="evidence">
              <div className="ehead">
                <div>
                  <span className="eid">E-0{i + 1}</span>
                  <span className="tier">{tier}</span>
                </div>
                <span className={age.cls}>{age.label}</span>
              </div>
              <h4>{e.title || e.document_type}</h4>
              <div className="source">{e.source_name}</div>
              <p>Primary evidence supporting the relevant thesis condition.</p>
              <div className="ef">
                <span>{e.status === "verified" ? "ARB 99/100" : "ARB 80/100"}</span>
                <span>Half-life {halfLife}</span>
                <span>Remaining {remaining}d</span>
                <span>SC-01, SC-07</span>
              </div>
            </div>
          );
        })
      )}

      {/* Verification view */}
      <div className="divider">Verification view</div>
      <div className="grid2">
        <div className="card" style={{ padding: "16px 20px" }}>
          <h3 style={{ fontFamily: "var(--font-ui)", fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Evidence quality</h3>
          <div className="score">
            {qualityScore}<span style={{ fontSize: 11, color: "var(--muted)" }}> / 100</span>
          </div>
          <div className="meter">
            <i style={{ width: `${qualityScore}%` }} />
          </div>
          <p className="copy" style={{ marginTop: 12 }}>
            Strong primary-source coverage. No unresolved contradiction currently changes the assessment.
          </p>
        </div>

        <div className="card" style={{ padding: "16px 20px" }}>
          <h3 style={{ fontFamily: "var(--font-ui)", fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Information half-life</h3>
          <div className="row">
            <div className="rowtop">
              <b className="rowtitle">Financial result</b>
              <span className="tag green">Fresh</span>
            </div>
            <div className="smallmono">90 days · 72 remaining</div>
          </div>
          <div className="row">
            <div className="rowtop">
              <b className="rowtitle">Management view</b>
              <span className="tag amber">Aging</span>
            </div>
            <div className="smallmono">60 days · refresh sooner</div>
          </div>
        </div>
      </div>

      <div className="note" style={{ marginTop: 14 }}>
        Evidence does not decide the thesis by itself. It is the verified input that ADEL deliberates over before ADE reaches a judgement.
      </div>
    </div>
  );
}