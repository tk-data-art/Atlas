"use client";

import { useEffect, useState } from "react";
import { FadeIn } from "@/components/shared/FadeIn";
import { SkeletonCard } from "@/components/shared/Skeleton";
import { api } from "@/lib/api";

type Watchpoint = {
  id: string;
  description: string;
  category: string;
  frequency: string | null;
  priority: number;
  is_active: boolean;
  company_id: string;
};

type Company = {
  id: string;
  symbol: string;
  name: string;
  sector: string | null;
};

function freqLabel(f: string | null): string {
  if (!f) return "ONGOING";
  return f.toUpperCase();
}

export default function WatchlistPage() {
  const [watchpoints, setWatchpoints] = useState<Watchpoint[]>([]);
  const [companies, setCompanies] = useState<Record<string, Company>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [wpData, coData] = await Promise.all([
          api.watchpoints.list(),
          api.companies.list(),
        ]);
        setWatchpoints(Array.isArray(wpData) ? wpData : []);
        const map: Record<string, Company> = {};
        for (const c of Array.isArray(coData) ? coData : []) {
          map[c.id] = c;
        }
        setCompanies(map);
      } catch {
        setWatchpoints([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const active = watchpoints.filter((w) => w.is_active);

  return (
    <FadeIn>
      <div className="eyebrow">Watchlist</div>
      <div className="title">What should I watch next?</div>
      <div className="subtitle">
        Every watchpoint has a trigger. Atlas does not ask the investor to monitor everything.
      </div>
      <div className="rule" />

      {loading ? (
          <SkeletonCard />
      ) : active.length === 0 ? (
        <p style={{ color: "var(--muted)", fontSize: 12 }}>No active watchpoints. Run deliberation on a company to generate watchpoints.</p>
      ) : (
        <div className="grid2">
          {/* Thesis-linked watchpoints */}
          <div className="card" style={{ padding: "16px 20px" }}>
            <h3 style={{ fontFamily: "var(--font-ui)", fontSize: 13, fontWeight: 700, marginBottom: 14 }}>Thesis-linked watchpoints</h3>
            {active.map((item) => {
              const co = companies[item.company_id];
              const sym = co ? co.symbol : "";
              const priorityLabel = item.priority === 1 ? "SHORT" : item.priority === 2 ? "MEDIUM" : "LONG";
              const priorityClass = item.priority === 1 ? "amber" : item.priority === 2 ? "blue" : "green";
              return (
                <div key={item.id} className="row">
                  <div className="rowtop">
                    <div>
                      <div className="rowtitle">
                        {sym} · {item.description.length > 60 ? item.description.slice(0, 60) + "…" : item.description}
                      </div>
                      <div className="copy">{item.category}</div>
                    </div>
                    <span className={`tag ${priorityClass}`}>{priorityLabel}</span>
                  </div>
                  <div className="why">
                    <span className="smallmono">Trigger: {freqLabel(item.frequency)} · Priority P{item.priority}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Why these three? */}
          <div className="card" style={{ padding: "16px 20px" }}>
            <h3 style={{ fontFamily: "var(--font-ui)", fontSize: 13, fontWeight: 700, marginBottom: 14 }}>Why these?</h3>
            <div className="question">
              <div className="q">Information half-life</div>
              <div className="a">They can change the current assessment.</div>
            </div>
            <div className="question">
              <div className="q">Decision relevance</div>
              <div className="a">Each has a defined thesis consequence.</div>
            </div>
            <div className="question">
              <div className="q">Noise control</div>
              <div className="a">Everything else stays out until it matters.</div>
            </div>
          </div>
        </div>
      )}
    </FadeIn>
  );
}
