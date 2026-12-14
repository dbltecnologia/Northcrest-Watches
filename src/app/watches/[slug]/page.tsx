import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MessageCircle,
  Mail,
  ShieldCheck,
  FileText,
  Truck,
  Check,
  Plus,
} from "lucide-react";
import { getSettings, getWatchBySlug } from "@/lib/store";
import { buildWhatsappUrl, formatUsd, watchDisplayName } from "@/lib/format";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WatchGallery } from "@/components/watch-gallery";
import { WatchQuickActions } from "@/components/watch-quick-actions";
import { BackToTop } from "@/components/back-to-top";
import { StickyPurchaseBar } from "@/components/sticky-purchase-bar";
import { PrivateViewingCta } from "@/components/private-viewing-cta";
import { fmt } from "@/i18n/config";
import { getMessages } from "@/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [watch, t] = await Promise.all([getWatchBySlug(slug), getMessages()]);
  if (!watch) {
    return { title: t.watch.meta.notFoundTitle };
  }

  const name = [watch.brand, watch.model, watch.nickname].filter(Boolean).join(" ");
  const title = `${name} (${watch.reference}) | Northcrest Watches`;
  const availability =
    watch.status === "AVAILABLE"
      ? t.watch.status.available
      : watch.status === "RESERVED"
      ? t.watch.status.reserved
      : t.watch.status.sold;
  const description = fmt(t.watch.meta.description, {
    name,
    reference: watch.reference,
    price: formatUsd(watch.priceUsd),
    availability,
    condition: watch.condition,
    accessories: watch.accessories,
  });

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
      // Preview image comes from ./opengraph-image.tsx
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function WatchDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [watch, settings, t] = await Promise.all([
    getWatchBySlug(slug),
    getSettings(),
    getMessages(),
  ]);
  if (!watch) notFound();

  const title = watchDisplayName(watch);
  // The photo whose caption mentions the card (e.g. "Watch and dated card"), shown as a provenance document.
  const cardImage = watch.images.find((img) => /\bcard\b/i.test(img.caption ?? ""));
  // Same wa.me link as buildWhatsappUrl, with the prefilled message in the visitor's language.
  const waBase = buildWhatsappUrl(settings.whatsapp);
  const waUrl =
    waBase &&
    `${waBase.split("?")[0]}?text=${encodeURIComponent(
      fmt(t.watch.actions.whatsappMessage, {
        watch: title,
        reference: watch.reference,
        price: formatUsd(watch.priceUsd),
      })
    )}`;
  const refLabel = fmt(t.watch.ref, { reference: watch.reference });

  const specs: Array<[string, string, boolean?]> = [
    [t.watch.specs.brand, watch.brand],
    [t.watch.specs.model, `${watch.model}${watch.nickname ? ` (“${watch.nickname}”)` : ""}`],
    [t.watch.specs.reference, watch.reference, true],
    [t.watch.specs.condition, watch.condition],
    [t.watch.specs.case, watch.caseMaterial],
    [t.watch.specs.bezel, watch.bezel],
    [t.watch.specs.bracelet, watch.bracelet],
    [t.watch.specs.cardDate, watch.cardDate],
    [t.watch.specs.accessories, watch.accessories],
  ];

  return (
    <div className="flex min-h-screen flex-col pb-24 lg:pb-0">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-14">
        {/* Structured breadcrumb (Bob's Watches / 1916 Co. standard) */}
        <nav
          aria-label={t.watch.breadcrumb.label}
          className="flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory-soft/80"
        >
          <Link href="/" className="transition-colors hover:text-gold">
            {t.watch.breadcrumb.home}
          </Link>
          <span className="text-gold/50" aria-hidden="true">/</span>
          <Link href="/#collection" className="transition-colors hover:text-gold">
            {t.watch.breadcrumb.collection}
          </Link>
          <span className="text-gold/50" aria-hidden="true">/</span>
          <span className="text-ivory-soft">{watch.brand}</span>
          <span className="text-gold/50" aria-hidden="true">/</span>
          <span className="text-gold">{refLabel}</span>
        </nav>

        <div className="mt-8 grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Studio Gallery with 2.2x Watchmaker Loupe */}
          <div className="hero-reveal hero-reveal-1 lg:sticky lg:top-28 lg:col-span-6">
            <WatchGallery images={watch.images} title={title} />
          </div>

          {/* Right Purchase & Provenance Panel */}
          <div className="hero-reveal hero-reveal-2 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="h-px w-6 bg-gold/80" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
                {watch.brand}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                  watch.status === "AVAILABLE"
                    ? "border-emerald-400/30 bg-emerald-950/45 text-emerald-300"
                    : watch.status === "RESERVED"
                    ? "border-amber-400/35 bg-amber-950/45 text-amber-200"
                    : "border-white/20 bg-white/5 text-ivory-soft"
                }`}
              >
                {watch.status === "AVAILABLE" && (
                  <span
                    className="status-dot-live h-1.5 w-1.5 rounded-full bg-emerald-400"
                    aria-hidden="true"
                  />
                )}
                {watch.status === "AVAILABLE"
                  ? t.watch.status.available
                  : watch.status === "RESERVED"
                  ? t.watch.status.reserved
                  : t.watch.status.sold}
              </span>
            </div>

            <h1 className="mt-3 break-words font-serif text-4xl font-normal leading-[1.02] text-ivory sm:text-5xl lg:text-[3.5rem]">
              {watch.brand} {watch.model}
              {watch.nickname ? (
                <>
                  {" "}
                  <em className="italic text-gold">“{watch.nickname}”</em>
                </>
              ) : null}
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs uppercase tracking-[0.18em] text-ivory-soft">
                {refLabel} · {watch.condition}
              </p>
              <WatchQuickActions reference={watch.reference} title={title} />
            </div>

            {/* Price & Wire Transparency Block (Bob's Watches / Wrist Aficionado standard) */}
            <div className="mt-6 border-y border-white/10 py-5">
              <div className="flex items-baseline gap-2.5">
                <span className="font-serif text-4xl font-medium text-ivory tabular-nums sm:text-[2.85rem]">
                  {formatUsd(watch.priceUsd)}
                </span>
                <span className="text-xs font-medium uppercase tracking-[0.22em] text-gold/90">
                  USD
                </span>
              </div>
              <p className="mt-1.5 text-xs text-ivory-soft/85">
                {t.watch.priceNote}
              </p>
            </div>

            {/* Included in This Acquisition Checklist */}
            <div className="mt-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
                {t.watch.included.title}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs text-ivory">
                {[
                  t.watch.included.box,
                  fmt(t.watch.included.card, { date: watch.cardDate }),
                  t.watch.included.hangTag,
                  t.watch.included.verified,
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 border border-white/10 bg-obsidian-light/70 px-3 py-2.5 leading-snug"
                  >
                    <Check className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-ivory-soft sm:text-base">
              {watch.description}
            </p>

            {/* Primary Actions */}
            <div id="primary-actions" className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {watch.status === "AVAILABLE" ? (
                <Link
                  href={`/checkout/${watch.slug}`}
                  className="btn-gold-sheen inline-flex min-h-[50px] w-full items-center justify-center whitespace-nowrap bg-gold px-8 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-bright hover:shadow-gold-glow sm:w-auto"
                >
                  {t.watch.actions.buyNow}
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-[50px] w-full cursor-not-allowed items-center justify-center border border-white/15 bg-white/5 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory-soft sm:w-auto"
                >
                  {watch.status === "RESERVED" ? t.watch.status.currentlyReserved : t.watch.status.sold}
                </button>
              )}

              <Link
                href={`/contact?watch=${encodeURIComponent(watch.slug)}`}
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 whitespace-nowrap border border-white/25 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-all hover:border-gold hover:text-gold active:scale-[0.985] sm:w-auto"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t.watch.actions.inquireViewing}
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
                  {t.watch.actions.whatsapp}
                </a>
              </div>
            )}

            {/* Trust Badge Cluster directly beneath CTAs (Wrist Aficionado / Bob's Watches standard) */}
            <div className="mt-6 grid grid-cols-3 gap-2.5 border border-gold/25 bg-obsidian-light/80 p-4 text-center">
              <div className="flex flex-col items-center gap-1.5 px-1">
                <ShieldCheck className="h-4 w-4 text-gold" aria-hidden="true" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory">
                  {t.watch.trust.authenticTitle}
                </span>
                <span className="text-[10px] text-ivory-soft/75">{t.watch.trust.authenticNote}</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 border-x border-white/10 px-1">
                <Truck className="h-4 w-4 text-gold" aria-hidden="true" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory">
                  {t.watch.trust.insuredTitle}
                </span>
                <span className="text-[10px] text-ivory-soft/75">{t.watch.trust.insuredNote}</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 px-1">
                <FileText className="h-4 w-4 text-gold" aria-hidden="true" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory">
                  {t.watch.trust.invoiceTitle}
                </span>
                <span className="text-[10px] text-ivory-soft/75">{t.watch.trust.invoiceNote}</span>
              </div>
            </div>

            {/* Specifications Table */}
            <div className="mt-10">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-gold/75" aria-hidden="true" />
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
                  {t.watch.specs.title}
                </h2>
              </div>

              <dl className="mt-4 divide-y divide-white/10 border-y border-white/15 text-sm">
                {specs.map(([label, value, highlight]) => (
                  <div
                    key={label}
                    className="flex items-baseline justify-between gap-4 py-3.5 transition-all duration-200 hover:bg-white/[0.02] hover:px-2"
                  >
                    <dt className="text-xs uppercase tracking-[0.15em] text-ivory-soft">{label}</dt>
                    <dd
                      className={`text-right ${
                        highlight ? "font-semibold text-gold" : "text-ivory"
                      }`}
                    >
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Provenance document: the photo showing the dated warranty card, framed like an archive print */}
            {cardImage && (
              <figure className="mt-10 border border-white/10 bg-obsidian-light/60 p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="h-px w-6 bg-gold/75" aria-hidden="true" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
                    {t.watch.provenance.eyebrow}
                  </p>
                </div>
                <div className="relative mt-4 border border-gold/25 bg-[#efe9de] p-2 shadow-[0_24px_48px_-28px_rgba(0,0,0,0.9)] sm:p-3">
                  <img
                    src={cardImage.url}
                    alt={cardImage.caption || fmt(t.watch.provenance.cardAlt, { title })}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover object-left"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-4 top-4 border border-obsidian/30 bg-[#efe9de]/90 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-obsidian sm:right-5 sm:top-5"
                  >
                    {fmt(t.watch.provenance.cardStamp, { date: watch.cardDate })}
                  </span>
                </div>
                <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <span className="font-serif text-xl text-ivory">{t.watch.provenance.caption}</span>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-ivory-soft">
                    {refLabel} · {watch.cardDate}
                  </span>
                </figcaption>
              </figure>
            )}

            {/* Editorial Details Accordions (A Collected Man / EWC pattern, zero JS) */}
            <div className="mt-8 divide-y divide-white/10 border-b border-white/15">
              <details className="boutique-accordion group py-4" open>
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:text-gold">
                  <span>{t.watch.details.conditionTitle}</span>
                  <Plus
                    className="accordion-plus h-4 w-4 shrink-0 text-ivory-soft transition-transform duration-300"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ivory-soft">
                  {fmt(t.watch.details.conditionBody, {
                    condition: watch.condition.toLowerCase(),
                    accessories: watch.accessories.toLowerCase(),
                    date: watch.cardDate,
                    entity: settings.legalEntity,
                  })}
                </p>
              </details>

              <details className="boutique-accordion group py-4">
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:text-gold">
                  <span>{t.watch.details.paymentTitle}</span>
                  <Plus
                    className="accordion-plus h-4 w-4 shrink-0 text-ivory-soft transition-transform duration-300"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ivory-soft">
                  {fmt(t.watch.details.paymentBody, {
                    reference: watch.reference,
                    entity: settings.legalEntity,
                  })}
                </p>
              </details>

              <details className="boutique-accordion group py-4">
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:text-gold">
                  <span>{t.watch.details.shippingTitle}</span>
                  <Plus
                    className="accordion-plus h-4 w-4 shrink-0 text-ivory-soft transition-transform duration-300"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ivory-soft">
                  {fmt(t.watch.details.shippingBody, { entity: settings.legalEntity })}
                </p>
              </details>
            </div>
          </div>
        </div>
      </main>

      <PrivateViewingCta imageUrl={watch.images[2]?.url ?? watch.images[0]?.url} />

      {/* Mobile sticky purchase bar */}
      <StickyPurchaseBar watchTargetId="primary-actions">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8">
          <div className="min-w-0">
            <p className="truncate text-[10px] font-medium uppercase tracking-[0.18em] text-gold/90">
              {watch.status === "AVAILABLE"
                ? refLabel
                : watch.status === "RESERVED"
                ? t.watch.status.currentlyReserved
                : t.watch.status.sold}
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
              className="btn-gold-sheen inline-flex min-h-[46px] shrink-0 items-center justify-center bg-gold px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-obsidian hover:bg-gold-bright"
            >
              {t.watch.actions.buyNow}
            </Link>
          ) : (
            <Link
              href={`/contact?watch=${encodeURIComponent(watch.slug)}`}
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center border border-gold/50 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-gold"
            >
              {t.watch.actions.inquire}
            </Link>
          )}
        </div>
      </StickyPurchaseBar>

      <SiteFooter settings={settings} />
      <BackToTop offsetBottom="bottom-24 lg:bottom-6" />
    </div>
  );
}
