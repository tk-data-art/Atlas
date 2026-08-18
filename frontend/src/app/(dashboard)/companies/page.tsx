"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { SkeletonCard } from "@/components/shared/Skeleton";
import { api } from "@/lib/api";

type Company = {
  id: string;
  symbol: string;
  name: string;
  sector: string | null;
  exchange: string;
  description: string | null;
};

function tagClass(state: string): string {
  const lower = state.toLowerCase();
  if (["monitor", "ignore", "intact", "clear", "positive", "stable"].includes(lower)) return "green";
  if (["review", "watch", "waiting", "testing", "warning"].includes(lower)) return "amber";
  if (["reassess", "negative"].includes(lower)) return "red";
  return "blue";
}

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.companies.list();
        setCompanies(Array.isArray(data) ? data : []);
      } catch {
        setCompanies([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <div className="eyebrow">Companies</div>
      <div className="title">Company intelligence</div>
      <div className="subtitle">
        Each company is reduced to the information needed to understand the investment.
      </div>
      <div className="rule" />

      {/* Company card grid */}
      {loading ? (
        <div className="grid3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="grid3">
          {companies.map((c) => (
            <Link href={`/company/${c.symbol}`} key={c.id} style={{ textDecoration: "none" }}>
              <div className="card" style={{ padding: "16px 18px", cursor: "pointer", transition: "border-color .15s" }}
                onMouseOver={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = "#a8aea9")}
                onMouseOut={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = "var(--line)")}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <h3 style={{ fontFamily: "var(--font-ui)", fontSize: 13, fontWeight: 700, margin: 0 }}>{c.symbol}</h3>
                  <span className={`tag ${tagClass("intact")}`}>Intact</span>
                </div>
                <p style={{ fontSize: 9, color: "var(--faint)", margin: "0 0 6px" }}>{c.name}</p>
                {c.sector && <p className="copy">{c.sector}</p>}
              </div>
            </Link>
          ))}
          {companies.length === 0 && (
            <p style={{ color: "var(--muted)", fontSize: 12 }}>No companies tracked yet.</p>
          )}
        </div>
      )}

      {/* Deep-dive example — ITC */}
      <div className="divider">Example · ITC</div>

      <div className="hero" style={{ marginBottom: 14 }}>
        <div className="eyebrow" style={{ marginBottom: 6 }}>Investment story</div>
        <div className="statement">
          <strong>Cash generation remains supportive while the growth engine is being tested.</strong> The question is not whether one quarter looks good; it is whether the conditions behind the thesis continue to hold.
        </div>
      </div>

      <div className="grid2">
        <div className="card" style={{ padding: "16px 20px" }}>
          <h3 style={{ fontFamily: "var(--font-ui)", fontSize: 13, fontWeight: 700, marginBottom: 12 }}>The five questions</h3>
          <div className="question">
            <div className="q">01 · What changed?</div>
            <div className="a">FMCG margin trajectory needs another confirmation point.</div>
          </div>
          <div className="question">
            <div className="q">02 · Why does it matter?</div>
            <div className="a">It is central to the growth-and-rerating part of the thesis.</div>
          </div>
          <div className="question">
            <div className="q">03 · Should I act?</div>
            <div className="a">No immediate action.</div>
          </div>
          <div className="question">
            <div className="q">04 · What should I watch?</div>
            <div className="a">Next quarter's margin trajectory.</div>
          </div>
          <div className="question">
            <div className="q">05 · Is the thesis intact?</div>
            <div className="a" style={{ color: "var(--green)" }}>Yes — with one condition under watch.</div>
          </div>
        </div>

        <div className="card" style={{ padding: "16px 20px" }}>
          <h3 style={{ fontFamily: "var(--font-ui)", fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Business trend</h3>
          <div className="horizon">
            <div className="hcell">
              <small>Cash engine</small>
              <b style={{ color: "var(--green)" }}>Strong</b>
              <span>Supports investment.</span>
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
      </div>
    </motion.div>
  );
}
