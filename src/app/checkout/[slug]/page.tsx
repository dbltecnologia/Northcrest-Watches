import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck, FileText } from "lucide-react";
import { getSettings, getWatchBySlug } from "@/lib/store";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CheckoutClient } from "@/components/checkout-client";
import { isStripeCheckoutEnabled } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Secure Checkout | Northcrest Watches",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [watch, settings] = await Promise.all([getWatchBySlug(slug), getSettings()]);
  if (!watch) notFound();
  // Bracket access keeps Next from inlining the value at build time (read at runtime instead).
  const stripePublishableKey = isStripeCheckoutEnabled()
    ? process.env["NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"]?.trim()
    : undefined;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <Link
            href={`/watches/${watch.slug}`}
            className="group inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory-soft transition-colors hover:text-gold"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            Back to Timepiece
          </Link>

          <div className="flex flex-wrap items-center gap-4 text-[10px] font-medium uppercase tracking-[0.18em] text-ivory-soft/80">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3 w-3 text-gold" aria-hidden="true" />
              Single-Piece Lock
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3 w-3 text-gold" aria-hidden="true" />
              High-Value Review
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-3 w-3 text-gold" aria-hidden="true" />
              Official LLC Invoice
            </span>
          </div>
        </div>

        <div className="hero-reveal hero-reveal-1 mt-8">
          <CheckoutClient
            watch={watch}
            settings={settings}
            turnstileSiteKey={process.env.TURNSTILE_SITE_KEY}
            stripePublishableKey={stripePublishableKey}
          />
        </div>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
