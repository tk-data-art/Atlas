"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export default function SignupForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.auth.register(email, password, name);
      localStorage.setItem("atlas_token", data.access_token);
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <p
          className="text-sm p-3"
          style={{
            color: "var(--attn-hot)",
            background: "rgba(192, 57, 43, 0.06)",
            border: "1px solid rgba(192, 57, 43, 0.15)",
            fontFamily: "var(--font-ui)",
          }}
        >
          {error}
        </p>
      )}

      <div>
        <label
          className="block text-xs font-medium mb-1.5"
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 11,
            fontWeight: 500,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: "var(--ink-muted)",
          }}
        >
          Full Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full focus:outline-none"
          style={{
            border: "1px solid var(--border)",
            padding: "10px 14px",
            fontFamily: "var(--font-ui)",
            fontSize: 14,
            borderRadius: 2,
            background: "var(--bg-raised)",
            color: "var(--ink)",
          }}
        />
      </div>

      <div>
        <label
          className="block text-xs font-medium mb-1.5"
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 11,
            fontWeight: 500,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: "var(--ink-muted)",
          }}
        >
          Email
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full focus:outline-none"
          style={{
            border: "1px solid var(--border)",
            padding: "10px 14px",
            fontFamily: "var(--font-ui)",
            fontSize: 14,
            borderRadius: 2,
            background: "var(--bg-raised)",
            color: "var(--ink)",
          }}
        />
      </div>

      <div>
        <label
          className="block text-xs font-medium mb-1.5"
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 11,
            fontWeight: 500,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: "var(--ink-muted)",
          }}
        >
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          className="w-full focus:outline-none"
          style={{
            border: "1px solid var(--border)",
            padding: "10px 14px",
            fontFamily: "var(--font-ui)",
            fontSize: 14,
            borderRadius: 2,
            background: "var(--bg-raised)",
            color: "var(--ink)",
          }}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full"
        style={{
          background: "var(--accent)",
          color: "#fff",
          padding: "10px 0",
          fontFamily: "var(--font-ui)",
          fontSize: 13,
          fontWeight: 600,
          borderRadius: 2,
          border: "none",
          cursor: loading ? "not-allowed" : "pointer",
          opacity: loading ? 0.6 : 1,
        }}
      >
        {loading ? "Creating account..." : "Create Account"}
      </button>
    </form>
  );
}
