import Link from "next/link";
import { ShieldCheck, FileText, Lock, Truck, ArrowRight } from "lucide-react";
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
      <span className="inline-flex items-center gap-1.5 border border-emerald-400/35 bg-emerald-950/50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
        Available
      </span>
    );
  }
  if (status === "RESERVED") {
    return (
      <span className="inline-flex items-center gap-1.5 border border-amber-400/40 bg-amber-950/50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-200">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
        Reserved
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 border border-white/20 bg-white/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ivory-soft">
      Sold
    </span>
  );
}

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
            className="grid min-h-[580px] border-b border-white/15 lg:grid-cols-2"
            style={{
              background:
                "radial-gradient(ellipse at 15% 55%, #20323b 0%, #0c151b 68%)",
            }}
          >
            <div className="flex flex-col justify-center px-5 py-12 sm:px-8 lg:px-16 lg:py-16">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                  Featured Timepiece
                </p>
                <StatusBadge status={featured.status} />
              </div>

              <h1
                id="featured-heading"
                className="mt-4 font-serif text-5xl leading-[0.98] tracking-[-0.04em] text-ivory sm:text-6xl xl:text-7xl"
              >
                {featured.brand}
                <br />
                {featured.model}
                {featured.nickname && (
                  <>
                    <br />
                    <em className="italic text-gold">“{featured.nickname}”</em>
                  </>
                )}
              </h1>

              <p className="mt-5 max-w-[38ch] text-base leading-relaxed text-ivory-soft">
                {featured.shortDescription}
              </p>

              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-serif text-3xl text-ivory">
                  {formatUsd(featured.priceUsd)}
                </span>
                <span className="text-xs uppercase tracking-[0.18em] text-ivory-soft">
                  USD
                </span>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                {featured.status === "AVAILABLE" ? (
                  <Link
                    href={`/checkout/${featured.slug}`}
                    className="inline-flex items-center justify-center bg-gold px-6 py-3.5 text-sm font-bold uppercase tracking-[0.14em] text-obsidian transition-colors hover:bg-gold-bright"
                  >
                    Buy Now
                  </Link>
                ) : (
                  <Link
                    href={`/contact?watch=${encodeURIComponent(featured.slug)}`}
                    className="inline-flex items-center justify-center bg-gold px-6 py-3.5 text-sm font-bold uppercase tracking-[0.14em] text-obsidian transition-colors hover:bg-gold-bright"
                  >
                    Inquire About Availability
                  </Link>
                )}

                <Link
                  href={`/watches/${featured.slug}`}
                  className="inline-flex items-center justify-center border border-white/25 px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-ivory transition-colors hover:border-gold hover:text-gold"
                >
                  Explore the Watch
                </Link>
              </div>
            </div>

            <div className="relative min-h-[360px] bg-[#0e191f] lg:min-h-full">
              <img
                src={featured.images[0]?.url || "/images/watches/batgirl/batgirl-1.webp"}
                alt={featured.images[0]?.caption || watchDisplayName(featured)}
                fetchPriority="high"
                className="h-full max-h-[680px] w-full object-cover object-center"
              />
            </div>
          </section>
        ) : (
          <section className="mx-auto max-w-4xl px-5 py-20 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-gold">Northcrest Watches</p>
            <h1 className="mt-3 font-serif text-4xl text-ivory sm:text-5xl">
              Curated Luxury Timepieces
            </h1>
            <p className="mt-4 text-ivory-soft">
              New acquisitions are being prepared. Contact our concierge for private sourcing.
            </p>
          </section>
        )}

        {/* Featured Spotlight Details (matching preview layout) */}
        {featured && (
          <section
            id="spotlight"
            aria-labelledby="spotlight-heading"
            className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-20"
          >
            <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
              <WatchGallery
                images={featured.images}
                title={watchDisplayName(featured)}
              />

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                  Featured Specifications
                </p>
                <h2
                  id="spotlight-heading"
                  className="mt-2 font-serif text-3xl tracking-tight text-ivory sm:text-4xl"
                >
                  {watchDisplayName(featured)}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-ivory-soft sm:text-base">
                  {featured.description}
                </p>

                <dl className="mt-6 divide-y divide-white/15 border-y border-white/15 text-sm">
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-ivory-soft">Reference</dt>
                    <dd className="text-right font-medium text-ivory">{featured.reference}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-ivory-soft">Case</dt>
                    <dd className="text-right text-ivory">{featured.caseMaterial}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-ivory-soft">Bezel</dt>
                    <dd className="text-right text-ivory">{featured.bezel}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-ivory-soft">Bracelet</dt>
                    <dd className="text-right text-ivory">{featured.bracelet}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-ivory-soft">Condition</dt>
                    <dd className="text-right text-ivory">{featured.condition}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-ivory-soft">Date on Card</dt>
                    <dd className="text-right text-ivory">{featured.cardDate}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-ivory-soft">Box &amp; Papers</dt>
                    <dd className="text-right text-ivory">{featured.accessories}</dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="font-serif text-3xl text-ivory">
                      {formatUsd(featured.priceUsd)}
                    </span>{" "}
                    <span className="text-xs uppercase tracking-[0.18em] text-ivory-soft">
                      USD
                    </span>
                  </div>
                  <StatusBadge status={featured.status} />
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  {featured.status === "AVAILABLE" && (
                    <Link
                      href={`/checkout/${featured.slug}`}
                      className="inline-flex items-center justify-center bg-gold px-6 py-3 text-sm font-bold uppercase tracking-[0.14em] text-obsidian transition-colors hover:bg-gold-bright"
                    >
                      Buy Now
                    </Link>
                  )}
                  <Link
                    href={`/watches/${featured.slug}`}
                    className="inline-flex items-center gap-2 border border-white/25 px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ivory transition-colors hover:border-gold hover:text-gold"
                  >
                    Full Listing &amp; Contact
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* The Collection Grid */}
        <section
          id="collection"
          aria-labelledby="collection-heading"
          className="border-t border-white/15 bg-[#091115]"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                  Curated Inventory
                </p>
                <h2
                  id="collection-heading"
                  className="mt-2 font-serif text-3xl text-ivory sm:text-4xl"
                >
                  The Collection
                </h2>
              </div>
              <p className="text-sm text-ivory-soft">
                {watches.length} {watches.length === 1 ? "timepiece" : "timepieces"} listed
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {watches.map((watch) => (
                <article
                  key={watch.id}
                  className="group flex flex-col overflow-hidden border border-white/15 bg-obsidian-light transition-colors hover:border-gold/50"
                >
                  <Link href={`/watches/${watch.slug}`} className="block overflow-hidden bg-[#101a20]">
                    <img
                      src={watch.images[0]?.url || "/images/watches/batgirl/batgirl-1.webp"}
                      alt={watchDisplayName(watch)}
                      loading="lazy"
                      className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs uppercase tracking-[0.18em] text-gold">
                        {watch.brand}
                      </span>
                      <StatusBadge status={watch.status} />
                    </div>
                    <h3 className="mt-2 font-serif text-2xl text-ivory">
                      <Link href={`/watches/${watch.slug}`} className="hover:text-gold">
                        {watch.model}
                        {watch.nickname ? ` “${watch.nickname}”` : ""}
                      </Link>
                    </h3>
                    <p className="mt-1 text-xs uppercase tracking-wider text-ivory-soft">
                      Ref. {watch.reference} · {watch.condition}
                    </p>
                    <p className="mt-3 line-clamp-2 text-sm text-ivory-soft">
                      {watch.shortDescription}
                    </p>

                    <div className="mt-auto pt-6">
                      <div className="flex items-baseline justify-between border-t border-white/10 pt-4">
                        <span className="font-serif text-2xl text-ivory">
                          {formatUsd(watch.priceUsd)}{" "}
                          <span className="font-sans text-xs uppercase tracking-widest text-ivory-soft">
                            USD
                          </span>
                        </span>
                        <Link
                          href={`/watches/${watch.slug}`}
                          className="text-xs font-semibold uppercase tracking-[0.14em] text-gold hover:underline"
                        >
                          View Details →
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Boutique Trust Pillars */}
        <section aria-label="Client assurances" className="border-t border-white/15">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <div className="border border-white/15 bg-obsidian-light p-6">
                <ShieldCheck className="h-6 w-6 text-gold" aria-hidden="true" />
                <h3 className="mt-4 font-serif text-xl text-ivory">Verified Provenance</h3>
                <p className="mt-2 text-sm text-ivory-soft">
                  Every timepiece is inspected and documented with full reference, card date,
                  and accessories disclosed upfront.
                </p>
              </div>
              <div className="border border-white/15 bg-obsidian-light p-6">
                <Lock className="h-6 w-6 text-gold" aria-hidden="true" />
                <h3 className="mt-4 font-serif text-xl text-ivory">High-Value Review</h3>
                <p className="mt-2 text-sm text-ivory-soft">
                  Pieces are reserved immediately upon checkout while Northcrest Trading LLC
                  verifies payment and identity prior to dispatch.
                </p>
              </div>
              <div className="border border-white/15 bg-obsidian-light p-6">
                <FileText className="h-6 w-6 text-gold" aria-hidden="true" />
                <h3 className="mt-4 font-serif text-xl text-ivory">Official LLC Invoice</h3>
                <p className="mt-2 text-sm text-ivory-soft">
                  Downloadable PDF sales invoice issued by {settings.legalEntity} with
                  reference number, total paid, and tracking record.
                </p>
              </div>
              <div className="border border-white/15 bg-obsidian-light p-6">
                <Truck className="h-6 w-6 text-gold" aria-hidden="true" />
                <h3 className="mt-4 font-serif text-xl text-ivory">Insured U.S. Delivery</h3>
                <p className="mt-2 text-sm text-ivory-soft">
                  Direct concierge coordination with full tracking details provided immediately
                  upon insured shipment.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
