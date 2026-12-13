import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { readStore } from "@/lib/store";
import { formatUsd, watchDisplayName } from "@/lib/format";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WatchGallery } from "@/components/watch-gallery";
import type { WatchStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

function StatusBadge({ status }: { status: WatchStatus }) {
  if (status === "AVAILABLE") {
    return (
      <span className="inline-flex items-center gap-1.5 border border-emerald-400/30 bg-emerald-950/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
        Available
      </span>
    );
  }
  if (status === "RESERVED") {
    return (
      <span className="inline-flex items-center gap-1.5 border border-amber-400/35 bg-amber-950/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-200">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
        Reserved
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 border border-white/20 bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory-soft">
      Sold
    </span>
  );
}

const TRUST_PILLARS = [
  {
    num: "01",
    title: "Verified Provenance",
    body: "Every timepiece is inspected in-hand and presented with transparent reference, card date, condition, and original accessories.",
  },
  {
    num: "02",
    title: "Exclusive Reservation",
    body: "Each reference is individually locked upon checkout so no watch can ever be allocated twice while high-value verification completes.",
  },
  {
    num: "03",
    title: "Official LLC Documentation",
    body: "Numbered PDF sales invoice issued by Northcrest Trading LLC with complete reference details, tax breakdown, and payment record.",
  },
  {
    num: "04",
    title: "Insured U.S. Delivery",
    body: "White-glove concierge coordination with full tracking details released immediately upon insured domestic shipment.",
  },
];

export default async function HomePage() {
  const store = await readStore();
  const { watches, settings } = store;
  const featured = watches.find((w) => w.featured) ?? watches[0] ?? null;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero Section */}
        {featured ? (
          <section
            aria-labelledby="featured-heading"
            className="relative grid min-h-[600px] overflow-hidden border-b border-white/10 lg:min-h-[680px] lg:grid-cols-12"
            style={{
              background:
                "radial-gradient(ellipse at 12% 45%, #1d313b 0%, #0b1418 65%, #070e11 100%)",
            }}
          >
            <div className="relative z-10 flex flex-col justify-center px-5 py-12 sm:px-8 lg:col-span-6 lg:px-14 lg:py-20 xl:px-20">
              <div className="flex flex-wrap items-center gap-3">
                <span className="h-px w-8 bg-gold/75" aria-hidden="true" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
                  Featured Acquisition
                </p>
                <StatusBadge status={featured.status} />
              </div>

              <h1
                id="featured-heading"
                className="mt-5 font-serif text-5xl font-normal leading-[0.95] tracking-[-0.02em] text-ivory sm:text-6xl lg:text-[4.25rem] xl:text-[4.75rem]"
              >
                {featured.brand}
                <br />
                {featured.model}
                {featured.nickname && (
                  <>
                    <br />
                    <em className="font-normal italic text-gold">“{featured.nickname}”</em>
                  </>
                )}
              </h1>

              <p className="mt-6 max-w-[40ch] text-sm leading-relaxed text-ivory-soft sm:text-base">
                {featured.shortDescription}
              </p>

              <div className="mt-7 flex items-baseline gap-2.5 border-l-2 border-gold/60 pl-4">
                <span className="font-serif text-4xl font-medium tracking-tight text-ivory tabular-nums sm:text-[2.6rem]">
                  {formatUsd(featured.priceUsd)}
                </span>
                <span className="text-xs font-medium uppercase tracking-[0.22em] text-gold/90">
                  USD
                </span>
              </div>

              <div className="mt-8 flex flex-wrap gap-3.5">
                {featured.status === "AVAILABLE" ? (
                  <Link
                    href={`/checkout/${featured.slug}`}
                    className="inline-flex min-h-[48px] items-center justify-center bg-gold px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-obsidian transition-all hover:bg-gold-bright hover:shadow-gold-glow"
                  >
                    Buy Now
                  </Link>
                ) : (
                  <Link
                    href={`/contact?watch=${encodeURIComponent(featured.slug)}`}
                    className="inline-flex min-h-[48px] items-center justify-center bg-gold px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-obsidian transition-all hover:bg-gold-bright"
                  >
                    Inquire About Availability
                  </Link>
                )}

                <Link
                  href={`/watches/${featured.slug}`}
                  className="group inline-flex min-h-[48px] items-center justify-center gap-2 border border-white/25 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:border-gold hover:text-gold"
                >
                  Explore the Watch
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            <div className="relative min-h-[380px] bg-obsidian-deep lg:col-span-6 lg:min-h-full">
              <img
                src={featured.images[0]?.url || "/images/watches/batgirl/batgirl-1.webp"}
                alt={featured.images[0]?.caption || watchDisplayName(featured)}
                fetchPriority="high"
                className="h-full max-h-[720px] w-full object-cover object-center"
              />
              {/* Seamless studio vignette blending photo into obsidian */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#0c161c] lg:via-[#0c161c]/15 lg:to-transparent"
              />

              {/* Subtle horological plaque */}
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 border border-white/15 bg-obsidian/80 px-4 py-3 backdrop-blur-md sm:bottom-6 sm:left-6 sm:right-6">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                    Ref. {featured.reference}
                  </p>
                  <p className="mt-0.5 text-xs text-ivory-soft">
                    {featured.caseMaterial} · {featured.bracelet}
                  </p>
                </div>
                <span className="text-[11px] uppercase tracking-[0.16em] text-ivory/90">
                  {featured.condition}
                </span>
              </div>
            </div>
          </section>
        ) : (
          <section className="mx-auto max-w-4xl px-5 py-24 text-center">
            <p className="text-xs uppercase tracking-[0.24em] text-gold">Northcrest Watches</p>
            <h1 className="mt-4 font-serif text-5xl text-ivory sm:text-6xl">
              Curated Luxury Timepieces
            </h1>
            <p className="mt-4 text-ivory-soft">
              New acquisitions are being prepared. Contact our concierge for private sourcing.
            </p>
          </section>
        )}

        {/* Horological Credibility Strip */}
        <section aria-label="Boutique assurances" className="border-b border-white/10 bg-obsidian-deep/90">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-white/10 text-center lg:grid-cols-4 lg:divide-y-0">
            <div className="px-4 py-4 sm:py-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                Provenance
              </p>
              <p className="mt-1 text-xs text-ivory-soft">Authenticated Full Sets</p>
            </div>
            <div className="px-4 py-4 sm:py-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                Settlement
              </p>
              <p className="mt-1 text-xs text-ivory-soft">USD Wire &amp; High-Value Review</p>
            </div>
            <div className="px-4 py-4 sm:py-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                Documentation
              </p>
              <p className="mt-1 text-xs text-ivory-soft">{settings.legalEntity}</p>
            </div>
            <div className="px-4 py-4 sm:py-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                Fulfillment
              </p>
              <p className="mt-1 text-xs text-ivory-soft">Insured U.S. Delivery</p>
            </div>
          </div>
        </section>

        {/* Featured Dossier Spotlight */}
        {featured && (
          <section
            id="spotlight"
            aria-labelledby="spotlight-heading"
            className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-24"
          >
            <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-6">
                <WatchGallery
                  images={featured.images}
                  title={watchDisplayName(featured)}
                />
              </div>

              <div className="lg:col-span-6 lg:pt-2">
                <div className="flex items-center gap-3">
                  <span className="h-px w-6 bg-gold/70" aria-hidden="true" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                    Timepiece Dossier
                  </p>
                </div>

                <h2
                  id="spotlight-heading"
                  className="mt-3 font-serif text-4xl font-normal leading-tight text-ivory sm:text-5xl"
                >
                  {watchDisplayName(featured)}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-ivory-soft sm:text-base">
                  {featured.description}
                </p>

                <dl className="mt-8 divide-y divide-white/10 border-y border-white/15 text-sm">
                  <div className="flex justify-between gap-4 py-3.5">
                    <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">Reference</dt>
                    <dd className="text-right font-medium text-ivory">{featured.reference}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3.5">
                    <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">Case</dt>
                    <dd className="text-right text-ivory">{featured.caseMaterial}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3.5">
                    <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">Bezel</dt>
                    <dd className="text-right text-ivory">{featured.bezel}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3.5">
                    <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">Bracelet</dt>
                    <dd className="text-right text-ivory">{featured.bracelet}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3.5">
                    <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">Condition</dt>
                    <dd className="text-right text-ivory">{featured.condition}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3.5">
                    <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">Date on Card</dt>
                    <dd className="text-right text-ivory">{featured.cardDate}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3.5">
                    <dt className="text-xs uppercase tracking-[0.14em] text-ivory-soft">Box &amp; Papers</dt>
                    <dd className="text-right text-ivory">{featured.accessories}</dd>
                  </div>
                </dl>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="font-serif text-4xl font-medium text-ivory tabular-nums">
                      {formatUsd(featured.priceUsd)}
                    </span>{" "}
                    <span className="text-xs uppercase tracking-[0.2em] text-gold/90">
                      USD
                    </span>
                  </div>
                  <StatusBadge status={featured.status} />
                </div>

                <div className="mt-7 flex flex-wrap gap-3.5">
                  {featured.status === "AVAILABLE" && (
                    <Link
                      href={`/checkout/${featured.slug}`}
                      className="inline-flex min-h-[46px] items-center justify-center bg-gold px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-obsidian transition-all hover:bg-gold-bright hover:shadow-gold-glow"
                    >
                      Buy Now
                    </Link>
                  )}
                  <Link
                    href={`/watches/${featured.slug}`}
                    className="group inline-flex min-h-[46px] items-center gap-2 border border-white/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:border-gold hover:text-gold"
                  >
                    Full Listing &amp; Concierge
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* The Collection Grid + Private Sourcing */}
        <section
          id="collection"
          aria-labelledby="collection-heading"
          className="border-t border-white/10 bg-obsidian-deep/70"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <span className="h-px w-6 bg-gold/70" aria-hidden="true" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                    Curated Inventory
                  </p>
                </div>
                <h2
                  id="collection-heading"
                  className="mt-2 font-serif text-4xl font-normal text-ivory sm:text-5xl"
                >
                  The Collection
                </h2>
              </div>
              <p className="text-xs uppercase tracking-[0.18em] text-ivory-soft tabular-nums">
                {watches.length} {watches.length === 1 ? "Timepiece" : "Timepieces"}
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {watches.map((watch) => (
                <article
                  key={watch.id}
                  className="group flex flex-col overflow-hidden border border-white/15 bg-obsidian-light transition-all hover:border-gold/55 hover:shadow-boutique"
                >
                  <Link
                    href={`/watches/${watch.slug}`}
                    className="relative block overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#1a2a33_0%,#0e181d_75%)]"
                  >
                    {watch.images[0]?.url ? (
                      <img
                        src={watch.images[0].url}
                        alt={watchDisplayName(watch)}
                        loading="lazy"
                        className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex aspect-square w-full items-center justify-center text-xs uppercase tracking-[0.18em] text-ivory-soft">
                        Photos Coming Soon
                      </div>
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                        {watch.brand}
                      </span>
                      <StatusBadge status={watch.status} />
                    </div>
                    <h3 className="mt-2.5 font-serif text-2xl font-normal text-ivory sm:text-[1.75rem]">
                      <Link href={`/watches/${watch.slug}`} className="transition-colors hover:text-gold">
                        {watch.model}
                        {watch.nickname ? (
                          <em className="italic text-gold"> “{watch.nickname}”</em>
                        ) : null}
                      </Link>
                    </h3>
                    <p className="mt-1.5 text-[11px] uppercase tracking-[0.16em] text-ivory-soft">
                      Ref. {watch.reference} · {watch.condition}
                    </p>
                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ivory-soft/90">
                      {watch.shortDescription}
                    </p>

                    <div className="mt-auto pt-6">
                      <div className="flex items-baseline justify-between border-t border-white/10 pt-4">
                        <span className="font-serif text-2xl font-medium text-ivory tabular-nums">
                          {formatUsd(watch.priceUsd)}{" "}
                          <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-ivory-soft">
                            USD
                          </span>
                        </span>
                        <Link
                          href={`/watches/${watch.slug}`}
                          className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold transition-colors hover:text-gold-bright"
                        >
                          View Piece →
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))}

              {/* Private Sourcing Card (keeps grid balanced even with 1–2 watches) */}
              <article className="flex flex-col justify-between border border-dashed border-gold/30 bg-[radial-gradient(circle_at_top_left,#182831_0%,#0d171c_70%)] p-7 sm:p-8">
                <div>
                  <span className="inline-flex h-11 w-11 items-center justify-center border border-gold/40 text-gold">
                    <Compass className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                    Private Sourcing
                  </p>
                  <h3 className="mt-2 font-serif text-3xl font-normal leading-tight text-ivory">
                    Seeking a Specific Reference?
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ivory-soft">
                    Share the model, dial, and condition you are looking for. Our Florida concierge
                    sources authenticated full-set pieces directly for U.S. collectors.
                  </p>
                </div>

                <div className="mt-8 border-t border-white/10 pt-5">
                  <Link
                    href="/contact"
                    className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold transition-colors hover:text-gold-bright"
                  >
                    Request Private Sourcing
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* The Northcrest Standard */}
        <section aria-labelledby="standard-heading" className="border-t border-white/10">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <div className="max-w-xl">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-gold/70" aria-hidden="true" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                  The Northcrest Standard
                </p>
              </div>
              <h2
                id="standard-heading"
                className="mt-2 font-serif text-4xl font-normal text-ivory sm:text-5xl"
              >
                Built for High-Value Confidence
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST_PILLARS.map((pillar) => (
                <div
                  key={pillar.num}
                  className="group relative border border-white/10 bg-obsidian-light/80 p-6 transition-colors hover:border-gold/45"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-px bg-gold/0 transition-colors group-hover:bg-gold/60"
                  />
                  <span className="font-serif text-3xl italic text-gold/85">{pillar.num}</span>
                  <h3 className="mt-4 font-serif text-2xl font-normal text-ivory">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ivory-soft">
                    {pillar.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
