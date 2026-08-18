"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { DarkModeToggle } from "@/components/shared/DarkModeToggle";

type NavItem = {
  href: string;
  label: string;
  icon: string;
  count?: string;
};

const TODAY_ITEMS: NavItem[] = [
  { href: "/brief", label: "Morning Brief", icon: "◉" },
  { href: "/portfolio", label: "Portfolio", icon: "◫" },
  { href: "/companies", label: "Companies", icon: "◇" },
  { href: "/macro", label: "Macro", icon: "◌" },
  { href: "/watchlist", label: "Watchlist", icon: "◈" },
];

const CONVICTION_ITEMS: NavItem[] = [
  { href: "/thesis", label: "Thesis", icon: "○" },
  { href: "/evidence", label: "Evidence", icon: "◆", count: "31" },
  { href: "/reports", label: "Reports", icon: "▤" },
];

const SYSTEM_ITEMS: NavItem[] = [
  { href: "/trace", label: "Trace", icon: "▽" },
];

function NavGroup({ title, items, pathname, router }: { title: string; items: NavItem[]; pathname: string; router: ReturnType<typeof useRouter>; }) {
  return (
    <>
      <p className="label">{title}</p>
      <nav className="nav">
        {items.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className={isActive ? "active" : ""}
            >
              <span style={{ fontSize: 14, width: 14, textAlign: "center" as const }}>{item.icon}</span>
              {item.label}
              {"count" in item && item.count ? (
                <span className="count">{item.count}</span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const [now, setNow] = useState("");

  useEffect(() => {
    async function checkSession() {
      const token = typeof window !== "undefined" ? localStorage.getItem("atlas_token") : null;
      if (!token) {
        router.push("/login");
        return;
      }
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        setUser(data);
      } catch {
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }
    checkSession();
  }, [router]);

  useEffect(() => {
    const update = () => {
      const d = new Date();
      setNow(
        d.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase()
      );
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, []);

  function handleLogout() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("atlas_token");
      document.cookie = "atlas_token=; path=/; max-age=0";
    }
    router.push("/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          style={{ textAlign: "center" }}
        >
          <div style={{ fontFamily: "var(--font-ui)", fontSize: 13, color: "var(--muted)", marginBottom: 10 }}>
            Loading ATLAS…
          </div>
          <div className="skeleton" style={{ width: 120, height: 3, margin: "0 auto" }} />
        </motion.div>
      </div>
    );
  }

  if (!user) return null;

  const initials = user.name
    ? user.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <div className="app">
      {/* ── Fixed header ── */}
      <header className="header">
        <div className="flex items-center gap-6">
          <div className="logo">ATL<span style={{ color: "var(--amber)" }}>A</span>S</div>
          <div className="header-right hidden md:flex items-center gap-3">
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.06em" }}>ACTIVE:</span>
            <div className="flex items-center gap-2">
              <span className="pill"><span className="dot monitor" style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "var(--green)", marginRight: 4 }} />2 Monitor</span>
              <span className="pill"><span className="dot review" style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "var(--amber)", marginRight: 4 }} />1 Review</span>
            </div>
          </div>
        </div>
        <div className="header-right flex items-center gap-3">
          <span style={{ fontFamily: "var(--font-mono)" }}>{now}</span>
          <span className="pill">INDIA MARKET</span>
          <DarkModeToggle />
          <span className="search hidden md:inline-block">Search</span>
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold cursor-pointer"
            style={{ background: "var(--navy)", color: "#fff" }}
          >
            {initials}
          </div>
        </div>
      </header>

      {/* ── Fixed sidebar ── */}
      <aside className="sidebar">
        <NavGroup title="Today" items={TODAY_ITEMS} pathname={pathname} router={router} />
        <NavGroup title="Conviction" items={CONVICTION_ITEMS} pathname={pathname} router={router} />
        <NavGroup title="System" items={SYSTEM_ITEMS} pathname={pathname} router={router} />

        <div className="footer">
          ATLAS DOCTRINE v1.0
          <br />
          ADEL v1.0 · ADE v1.0
          <br />
          Evidence-first · versioned · traceable
        </div>
      </aside>

      {/* ── Main content ── */}
      <main>
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="wrap"
          key={typeof window !== "undefined" ? window.location.pathname : ""}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
