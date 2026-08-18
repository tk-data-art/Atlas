"use client";

import { useEffect, useState } from "react";

export function DarkModeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("atlas_theme");
    if (stored === "dark") {
      setDark(true);
      document.documentElement.setAttribute("data-theme", "dark");
    }
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("atlas_theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("atlas_theme", "light");
    }
  }

  return (
    <button
      onClick={toggle}
      className="pill"
      style={{ cursor: "pointer", fontSize: 10 }}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {dark ? "☾" : "☀"}
    </button>
  );
}
