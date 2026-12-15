import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck, FileText } from "lucide-react";
import { getSettings, getWatchBySlug } from "@/lib/store";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CheckoutClient } from "@/components/checkout-client";
import { isStripeCheckoutEnabled } from "@/lib/stripe";
import { getLocale, getMessages } from "@/i18n/server";
import { localizeWatch } from "@/i18n/watch-data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages();
  return {
    title: t.checkout.meta.title,
    robots: { index: false, follow: false },
  };
}

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [rawWatch, settings, locale] = await Promise.all([getWatchBySlug(slug), getSettings(), getLocale()]);
  if (!rawWatch) notFound();
  const watch = localizeWatch(rawWatch, locale);
  const t = await getMessages();
  // Bracket access keeps Next from inlining the value at build time (read at runtime instead).
  const stripePublishableKey = isStripeCheckoutEnabled()
    ? process.env["NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"]?.trim()
    : undefined;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="relative mx-auto w-full max-w-7xl flex-1 px-5 pb-16 pt-8 sm:px-8 lg:px-12 lg:pb-24 lg:pt-12">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <Link
            href={`/watches/${watch.slug}`}
            className="group inline-flex min-h-[44px] items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory-soft transition-colors hover:text-gold"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            {t.checkout.page.backToWatch}
          </Link>

          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] font-medium uppercase tracking-[0.2em] text-ivory-soft/75">
            <li className="inline-flex items-center gap-2">
              <Lock className="h-3 w-3 text-gold/90" aria-hidden="true" />
              {t.checkout.page.badgeLock}
            </li>
            <li className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3 w-3 text-gold/90" aria-hidden="true" />
              {t.checkout.page.badgeReview}
            </li>
            <li className="inline-flex items-center gap-2">
              <FileText className="h-3 w-3 text-gold/90" aria-hidden="true" />
              {t.checkout.page.badgeInvoice}
            </li>
          </ul>
        </div>

        <div className="boutique-hairline mt-5 h-px" aria-hidden="true" />

        <header className="hero-reveal hero-reveal-1 mt-10 max-w-2xl lg:mt-14">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-gold/70" aria-hidden="true" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">
              {t.checkout.page.eyebrow}
            </p>
          </div>
          <h1 className="mt-4 font-serif text-4xl font-normal leading-[1.05] text-ivory sm:text-5xl">
            {t.checkout.page.titleBefore}
            <em className="italic text-gold">{t.checkout.page.titleEm}</em>
            {t.checkout.page.titleAfter}
          </h1>
        </header>

        <div className="hero-reveal hero-reveal-2 mt-10 lg:mt-12">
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
