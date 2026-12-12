"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-5 py-12">
      <div className="w-full max-w-md border border-white/15 bg-obsidian-light p-8">
        <div className="text-center">
          <Link href="/" className="font-serif text-lg tracking-[0.18em] text-ivory">
            NORTHCREST <span className="text-gold">WATCHES</span>
          </Link>
          <p className="mt-2 text-xs uppercase tracking-[0.18em] text-ivory-soft">
            Admin Portal · Northcrest Trading LLC
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="border border-red-400/50 bg-red-950/40 px-4 py-3 text-sm text-red-200"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
              Admin Email
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-white/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
              placeholder="admin@northcrestwatches.com"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-xs uppercase tracking-wider text-ivory-soft">
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-white/20 bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 bg-gold px-5 py-3 text-sm font-bold uppercase tracking-[0.14em] text-obsidian transition-colors hover:bg-gold-bright disabled:opacity-60"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-4 text-center">
          <Link href="/" className="text-xs uppercase tracking-widest text-ivory-soft hover:text-gold">
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
