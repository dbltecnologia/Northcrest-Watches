"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/site-header";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    <div
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 py-12"
      style={{
        background: "radial-gradient(ellipse at 50% 25%, #1a2d37 0%, #0b1418 60%, #070e11 100%)",
      }}
    >
      <div aria-hidden="true" className="horology-grid pointer-events-none absolute inset-0" />

      <div className="hero-reveal hero-reveal-1 relative w-full max-w-md overflow-hidden border border-gold/25 bg-obsidian-light/95 p-8 shadow-boutique backdrop-blur-md">
        <div className="boutique-hairline absolute inset-x-0 top-0 h-px" aria-hidden="true" />
        <span aria-hidden="true" className="pointer-events-none absolute left-2.5 top-2.5 h-3 w-3 border-l border-t border-gold/45" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-gold/45" />

        <div className="flex flex-col items-center text-center">
          <Link href="/" className="group inline-flex flex-col items-center gap-3">
            <BrandMark className="h-7 w-7" />
            <span className="font-serif text-xl font-medium tracking-[0.22em] text-ivory">
              NORTHCREST <span className="text-gold">WATCHES</span>
            </span>
          </Link>
          <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.22em] text-ivory-soft/80">
            Concierge &amp; Inventory Portal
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
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-soft"
            >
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
              className="w-full border border-white/20 bg-obsidian px-3.5 py-3 text-sm text-ivory placeholder:text-ivory-soft/40 focus:border-gold focus:outline-none"
              placeholder="admin@northcrestwatches.com"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-soft"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-white/20 bg-obsidian py-3 pl-3.5 pr-11 text-sm text-ivory placeholder:text-ivory-soft/40 focus:border-gold focus:outline-none"
                placeholder="••••••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center text-ivory-soft transition-colors hover:text-gold"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-gold-sheen inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-gold px-5 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-bright hover:shadow-gold-glow disabled:opacity-60"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory-soft transition-colors hover:text-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Storefront
          </Link>
        </div>
      </div>

      <p className="relative mt-6 text-[10px] uppercase tracking-[0.22em] text-ivory-soft/55">
        Northcrest Trading LLC · Florida, USA
      </p>
    </div>
  );
}
