"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setError(json?.error || "Login failed");
        return;
      }
      router.replace(params.get("next") || "/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-sm rounded-2xl border border-[var(--line)] bg-white p-8 shadow-sm space-y-5"
    >
      <div>
        <h1 className="text-xl font-extrabold text-[var(--ink)]">Kaamora Control Center</h1>
        <p className="text-sm text-[var(--ink-500)] mt-1">Sign in to regulate the KAAMORA platform.</p>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-[var(--ink-500)]">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--brand)]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-[var(--ink-500)]">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--brand)]"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-[var(--brand)] text-white font-bold text-sm py-2.5 hover:bg-[var(--brand-deep)] transition disabled:opacity-60"
      >
        {loading ? "Signing in…" : "Sign in"}
      </button>

      <p className="text-xs text-center text-[var(--ink-500)]">
        No account yet?{" "}
        <a href="/signup" className="font-semibold text-[var(--brand)]">
          Create the owner account
        </a>
      </p>
    </form>
  );
}
