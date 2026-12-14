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
  const [watch, settings] = await Promise.all([getWatchBySlug(slug), getSettings()]);
  if (!watch) notFound();

  const title = watchDisplayName(watch);
  // The photo whose caption mentions the card (e.g. "Watch and dated card"), shown as a provenance document.
  const cardImage = watch.images.find((img) => /\bcard\b/i.test(img.caption ?? ""));
  const waUrl = buildWhatsappUrl(settings.whatsapp, watch);

  const specs: Array<[string, string, boolean?]> = [
    ["Brand", watch.brand],
    ["Model", `${watch.model}${watch.nickname ? ` (“${watch.nickname}”)` : ""}`],
    ["Reference", watch.reference, true],
    ["Condition", watch.condition],
    ["Case", watch.caseMaterial],
    ["Bezel", watch.bezel],
    ["Bracelet", watch.bracelet],
    ["Date on Card", watch.cardDate],
    ["Box & Documents", watch.accessories],
  ];

  return (
    <div className="flex min-h-screen flex-col pb-24 lg:pb-0">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-14">
        {/* Structured breadcrumb (Bob's Watches / 1916 Co. standard) */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory-soft/80"
        >
          <Link href="/" className="transition-colors hover:text-gold">
            Home
          </Link>
          <span className="text-gold/50" aria-hidden="true">/</span>
          <Link href="/#collection" className="transition-colors hover:text-gold">
            Collection
          </Link>
          <span className="text-gold/50" aria-hidden="true">/</span>
          <span className="text-ivory-soft">{watch.brand}</span>
          <span className="text-gold/50" aria-hidden="true">/</span>
          <span className="text-gold">Ref. {watch.reference}</span>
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
                  ? "Available"
                  : watch.status === "RESERVED"
                  ? "Reserved"
                  : "Sold"}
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
                Ref. {watch.reference} · {watch.condition}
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
                Bank Wire / ACH preferred · Card authorization subject to high-value concierge review
              </p>
            </div>

            {/* Included in This Acquisition Checklist */}
            <div className="mt-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
                Included in This Acquisition
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs text-ivory">
                {[
                  "Original Box",
                  `Card (${watch.cardDate})`,
                  "Original Hang Tag",
                  "In-Hand Verified",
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
                  Buy Now
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-[50px] w-full cursor-not-allowed items-center justify-center border border-white/15 bg-white/5 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory-soft sm:w-auto"
                >
                  {watch.status === "RESERVED" ? "Currently Reserved" : "Sold"}
                </button>
              )}

              <Link
                href={`/contact?watch=${encodeURIComponent(watch.slug)}`}
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 whitespace-nowrap border border-white/25 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-all hover:border-gold hover:text-gold active:scale-[0.985] sm:w-auto"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                Inquire / Viewing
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

            {/* Trust Badge Cluster directly beneath CTAs (Wrist Aficionado / Bob's Watches standard) */}
            <div className="mt-6 grid grid-cols-3 gap-2.5 border border-gold/25 bg-obsidian-light/80 p-4 text-center">
              <div className="flex flex-col items-center gap-1.5 px-1">
                <ShieldCheck className="h-4 w-4 text-gold" aria-hidden="true" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory">
                  100% Authentic
                </span>
                <span className="text-[10px] text-ivory-soft/75">In-hand inspected</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 border-x border-white/10 px-1">
                <Truck className="h-4 w-4 text-gold" aria-hidden="true" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory">
                  Insured U.S.
                </span>
                <span className="text-[10px] text-ivory-soft/75">Signature required</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 px-1">
                <FileText className="h-4 w-4 text-gold" aria-hidden="true" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory">
                  LLC Invoice
                </span>
                <span className="text-[10px] text-ivory-soft/75">Single-piece lock</span>
              </div>
            </div>

            {/* Specifications Table */}
            <div className="mt-10">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-gold/75" aria-hidden="true" />
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
                  Timepiece Specifications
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
                    Provenance on File
                  </p>
                </div>
                <div className="relative mt-4 border border-gold/25 bg-[#efe9de] p-2 shadow-[0_24px_48px_-28px_rgba(0,0,0,0.9)] sm:p-3">
                  <img
                    src={cardImage.url}
                    alt={cardImage.caption || `${title} with its dated warranty card`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover object-left"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-4 top-4 border border-obsidian/30 bg-[#efe9de]/90 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-obsidian sm:right-5 sm:top-5"
                  >
                    Card · {watch.cardDate}
                  </span>
                </div>
                <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <span className="font-serif text-xl text-ivory">Dated warranty card</span>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-ivory-soft">
                    Ref. {watch.reference} · {watch.cardDate}
                  </span>
                </figcaption>
              </figure>
            )}

            {/* Editorial Details Accordions (A Collected Man / EWC pattern, zero JS) */}
            <div className="mt-8 divide-y divide-white/10 border-b border-white/15">
              <details className="boutique-accordion group py-4" open>
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:text-gold">
                  <span>Provenance &amp; Condition Report</span>
                  <Plus
                    className="accordion-plus h-4 w-4 shrink-0 text-ivory-soft transition-transform duration-300"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ivory-soft">
                  Presented in {watch.condition.toLowerCase()} condition with{" "}
                  {watch.accessories.toLowerCase()} (card dated {watch.cardDate}). Every piece is
                  individually verified in-hand by {settings.legalEntity} prior to listing and
                  allocated strictly on a single-piece basis.
                </p>
              </details>

              <details className="boutique-accordion group py-4">
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:text-gold">
                  <span>Bank Wire &amp; High-Value Card Review</span>
                  <Plus
                    className="accordion-plus h-4 w-4 shrink-0 text-ivory-soft transition-transform duration-300"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ivory-soft">
                  Submitting checkout immediately reserves Ref. {watch.reference} and generates a
                  numbered Pro Forma invoice from {settings.legalEntity}. Wire transfers are
                  confirmed before insured dispatch; eligible card authorizations use 3D Secure and
                  are only captured after concierge review.
                </p>
              </details>

              <details className="boutique-accordion group py-4">
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:text-gold">
                  <span>Insured U.S. Shipping &amp; Documentation</span>
                  <Plus
                    className="accordion-plus h-4 w-4 shrink-0 text-ivory-soft transition-transform duration-300"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ivory-soft">
                  All U.S. acquisitions ship fully insured with adult signature required upon
                  delivery. Final paid orders receive an official PDF sales invoice from{" "}
                  {settings.legalEntity} along with tracking release from our Florida concierge.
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
              className="btn-gold-sheen inline-flex min-h-[46px] shrink-0 items-center justify-center bg-gold px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-obsidian hover:bg-gold-bright"
            >
              Buy Now
            </Link>
          ) : (
            <Link
              href={`/contact?watch=${encodeURIComponent(watch.slug)}`}
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center border border-gold/50 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-gold"
            >
              Inquire
            </Link>
          )}
        </div>
      </StickyPurchaseBar>

      <SiteFooter settings={settings} />
      <BackToTop offsetBottom="bottom-24 lg:bottom-6" />
    </div>
  );
}
