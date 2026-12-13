import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle, Mail, ShieldCheck } from "lucide-react";
import { getSettings, getWatchBySlug } from "@/lib/store";
import { buildWhatsappUrl, formatUsd, watchDisplayName } from "@/lib/format";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WatchGallery } from "@/components/watch-gallery";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const watch = await getWatchBySlug(slug);
  if (!watch) {
    return { title: "Timepiece Not Found | Northcrest Watches" };
  }

  const name = [watch.brand, watch.model, watch.nickname].filter(Boolean).join(" ");
  const title = `${name} (${watch.reference}) | Northcrest Watches`;
  const availability =
    watch.status === "AVAILABLE" ? "Available" : watch.status === "RESERVED" ? "Reserved" : "Sold";
  const description = `${name}, Ref. ${watch.reference} — ${formatUsd(watch.priceUsd)} USD. ${availability}. ${watch.condition}. ${watch.accessories}. Insured U.S. delivery by Northcrest Trading LLC.`;
  const image = watch.images[0];

  return {
    title,
    description,
    alternates: { canonical: `/watches/${watch.slug}` },
    openGraph: {
      type: "website",
      siteName: "Northcrest Watches",
      title,
      description,
      url: `/watches/${watch.slug}`,
      images: image ? [{ url: image.url, alt: image.caption || name }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [image.url] : undefined,
    },
  };
}

export default async function WatchDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [watch, settings] = await Promise.all([getWatchBySlug(slug), getSettings()]);
  if (!watch) notFound();

  const title = watchDisplayName(watch);
  const waUrl = buildWhatsappUrl(settings.whatsapp, watch);

  return (
    <div className="flex min-h-screen flex-col pb-24 lg:pb-0">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-14">
        <Link
          href="/#collection"
          className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory-soft transition-colors hover:text-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Collection
        </Link>

        <div className="mt-8 grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <WatchGallery images={watch.images} title={title} />
          </div>

          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="h-px w-6 bg-gold/75" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                {watch.brand}
              </span>
              <span
                className={`border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                  watch.status === "AVAILABLE"
                    ? "border-emerald-400/30 bg-emerald-950/45 text-emerald-300"
                    : watch.status === "RESERVED"
                    ? "border-amber-400/35 bg-amber-950/45 text-amber-200"
                    : "border-white/20 bg-white/5 text-ivory-soft"
                }`}
              >
                {watch.status === "AVAILABLE"
                  ? "Available"
                  : watch.status === "RESERVED"
                  ? "Reserved"
                  : "Sold"}
              </span>
            </div>

            <h1 className="mt-3 break-words font-serif text-4xl font-normal leading-[1.02] text-ivory sm:text-5xl lg:text-[3.4rem]">
              {watch.brand} {watch.model}
              {watch.nickname ? (
                <>
                  {" "}
                  <em className="italic text-gold">“{watch.nickname}”</em>
                </>
              ) : null}
            </h1>

            <p className="mt-2 text-xs uppercase tracking-[0.18em] text-ivory-soft">
              Ref. {watch.reference} · {watch.condition}
            </p>

            <div className="mt-6 flex items-baseline gap-2.5 border-y border-white/10 py-5">
              <span className="font-serif text-4xl font-medium text-ivory tabular-nums sm:text-[2.75rem]">
                {formatUsd(watch.priceUsd)}
              </span>
              <span className="text-xs font-medium uppercase tracking-[0.22em] text-gold/90">
                USD
              </span>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-ivory-soft sm:text-base">
              {watch.description}
            </p>

            {/* Primary Actions */}
            <div className="mt-7 flex flex-wrap gap-3">
              {watch.status === "AVAILABLE" ? (
                <Link
                  href={`/checkout/${watch.slug}`}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center bg-gold px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-obsidian transition-all hover:bg-gold-bright hover:shadow-gold-glow sm:flex-none"
                >
                  Buy Now
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-[48px] flex-1 cursor-not-allowed items-center justify-center border border-white/15 bg-white/5 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory-soft sm:flex-none"
                >
                  {watch.status === "RESERVED" ? "Currently Reserved" : "Sold"}
                </button>
              )}

              <Link
                href={`/contact?watch=${encodeURIComponent(watch.slug)}`}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 border border-white/25 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:border-gold hover:text-gold sm:flex-none"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Contact Us
              </Link>
            </div>

            {waUrl && (
              <div className="mt-3">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-emerald-400/30 bg-emerald-950/25 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-200 transition-colors hover:border-emerald-300 sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp Concierge About This Watch
                </a>
              </div>
            )}

            {/* High-Value Reservation Assurance */}
            <div className="mt-6 flex items-start gap-3 border border-gold/20 bg-obsidian-light/70 p-4 text-xs leading-relaxed text-ivory-soft">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>
                Single-piece inventory: submitting checkout immediately locks this reference for you
                while {settings.legalEntity} completes high-value verification and issues your
                official invoice.
              </span>
            </div>

            {/* Specifications Table */}
            <div className="mt-10">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-gold/70" aria-hidden="true" />
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                  Timepiece Specifications
                </h2>
              </div>

              <dl className="mt-4 divide-y divide-white/10 border-y border-white/15 text-sm">
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">Brand</dt>
                  <dd className="text-right text-ivory">{watch.brand}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">Model</dt>
                  <dd className="text-right text-ivory">
                    {watch.model}
                    {watch.nickname ? ` (“${watch.nickname}”)` : ""}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">Reference</dt>
                  <dd className="text-right font-medium text-ivory">{watch.reference}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">Condition</dt>
                  <dd className="text-right text-ivory">{watch.condition}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">Case</dt>
                  <dd className="text-right text-ivory">{watch.caseMaterial}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">Bezel</dt>
                  <dd className="text-right text-ivory">{watch.bezel}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">Bracelet</dt>
                  <dd className="text-right text-ivory">{watch.bracelet}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">Date on Card</dt>
                  <dd className="text-right text-ivory">{watch.cardDate}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">
                    Box &amp; Documents
                  </dt>
                  <dd className="text-right text-ivory">{watch.accessories}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile sticky purchase bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/25 bg-obsidian/95 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8">
          <div className="min-w-0">
            <p className="truncate text-[10px] font-medium uppercase tracking-[0.18em] text-gold/90">
              {watch.status === "AVAILABLE"
                ? `Ref. ${watch.reference}`
                : watch.status === "RESERVED"
                ? "Currently Reserved"
                : "Sold"}
            </p>
            <p className="font-serif text-2xl leading-tight text-ivory tabular-nums">
              {formatUsd(watch.priceUsd)}{" "}
              <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-ivory-soft">
                USD
              </span>
            </p>
          </div>
          {watch.status === "AVAILABLE" ? (
            <Link
              href={`/checkout/${watch.slug}`}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center bg-gold px-6 text-xs font-bold uppercase tracking-[0.18em] text-obsidian transition-colors hover:bg-gold-bright"
            >
              Buy Now
            </Link>
          ) : (
            <Link
              href={`/contact?watch=${encodeURIComponent(watch.slug)}`}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center border border-gold/60 px-6 text-xs font-semibold uppercase tracking-[0.18em] text-gold transition-colors hover:bg-gold hover:text-obsidian"
            >
              Inquire
            </Link>
          )}
        </div>
      </div>

      <SiteFooter settings={settings} />
    </div>
  );
}
