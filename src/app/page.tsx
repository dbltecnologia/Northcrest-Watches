import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Compass,
  Lock,
  ShieldCheck,
  Truck,
  Check,
} from "lucide-react";
import { readStore } from "@/lib/store";
import { formatUsd, watchDisplayName } from "@/lib/format";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WatchGallery } from "@/components/watch-gallery";
import { Reveal } from "@/components/reveal";
import { SpotlightCard } from "@/components/spotlight-card";
import type { WatchStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

function StatusBadge({ status }: { status: WatchStatus }) {
  if (status === "AVAILABLE") {
    return (
      <span className="inline-flex items-center gap-1.5 border border-emerald-400/30 bg-emerald-950/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
        <span className="status-dot-live h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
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

const ACQUISITION_STEPS = [
  {
    roman: "I",
    icon: Lock,
    title: "Exclusive Allocation",
    body: "Submitting checkout immediately locks your single-piece reference and issues a numbered Pro Forma invoice from Northcrest Trading LLC.",
  },
  {
    roman: "II",
    icon: ShieldCheck,
    title: "Verification & Settlement",
    body: "Every high-value order undergoes personal concierge review — via Bank Wire or 3D Secure card authorization — before funds are finalized.",
  },
  {
    roman: "III",
    icon: Truck,
    title: "Insured U.S. Dispatch",
    body: "Once verified, your timepiece ships fully insured overnight across the United States with signature release and official LLC documentation.",
  },
];

const TRUST_PILLARS = [
  {
    num: "01",
    title: "In-Hand Provenance",
    body: "Every reference is photographed and inspected in-hand with transparent condition notes, dated warranty card, and complete accessories.",
  },
  {
    num: "02",
    title: "Single-Piece Lock",
    body: "Each timepiece is individually reserved at checkout so no reference can ever be allocated twice while high-value verification completes.",
  },
  {
    num: "03",
    title: "Official LLC Invoice",
    body: "Numbered PDF sales invoice issued by Northcrest Trading LLC detailing reference, serial accessories, tax calculation, and payment record.",
  },
  {
    num: "04",
    title: "Insured U.S. Delivery",
    body: "Complimentary insured domestic shipping with adult signature required and immediate concierge tracking updates.",
  },
];

export default async function HomePage() {
  const store = await readStore();
  const { watches, settings } = store;
  const featured = watches.find((w) => w.featured) ?? watches[0] ?? null;
  const editorialFrames = featured ? featured.images.slice(1, 4) : [];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero Section — Editorial Salon (A Collected Man / Audemars Piguet cadence) */}
        {featured ? (
          <section
            aria-labelledby="featured-heading"
            className="relative grid min-h-[620px] overflow-hidden border-b border-white/10 lg:min-h-[78vh] lg:grid-cols-12"
            style={{
              background:
                "radial-gradient(ellipse at 14% 45%, #1d323d 0%, #0b1418 62%, #070e11 100%)",
            }}
          >
            <div aria-hidden="true" className="horology-grid pointer-events-none absolute inset-0" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-gold/[0.06] blur-3xl"
            />

            <div className="relative z-10 flex flex-col justify-center px-5 py-12 sm:px-8 lg:col-span-6 lg:px-14 lg:py-20 xl:px-20">
              <div className="hero-reveal hero-reveal-1 flex flex-wrap items-center gap-3">
                <span className="h-px w-8 bg-gold/80" aria-hidden="true" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
                  Featured Acquisition
                </p>
                <StatusBadge status={featured.status} />
              </div>

              <h1
                id="featured-heading"
                className="hero-reveal hero-reveal-2 mt-5 font-serif text-5xl font-normal leading-[0.94] tracking-[-0.02em] text-ivory sm:text-6xl lg:text-[4.45rem] xl:text-[5rem]"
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

              <p className="hero-reveal hero-reveal-3 mt-6 max-w-[42ch] text-sm leading-relaxed text-ivory-soft sm:text-base">
                {featured.shortDescription}
              </p>

              <div className="hero-reveal hero-reveal-4 mt-7 border-l-2 border-gold/70 pl-4">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-serif text-4xl font-medium tracking-tight text-ivory tabular-nums sm:text-[2.85rem]">
                    {formatUsd(featured.priceUsd)}
                  </span>
                  <span className="text-xs font-medium uppercase tracking-[0.22em] text-gold/90">
                    USD
                  </span>
                </div>
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-ivory-soft/80">
                  Bank Wire Transfer · Insured U.S. Delivery Included
                </p>
              </div>

              <div className="hero-reveal hero-reveal-5 mt-8 flex flex-wrap gap-3.5">
                {featured.status === "AVAILABLE" ? (
                  <Link
                    href={`/checkout/${featured.slug}`}
                    className="btn-gold-sheen inline-flex min-h-[50px] items-center justify-center bg-gold px-8 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-bright hover:shadow-gold-glow"
                  >
                    Acquire This Piece
                  </Link>
                ) : (
                  <Link
                    href={`/contact?watch=${encodeURIComponent(featured.slug)}`}
                    className="btn-gold-sheen inline-flex min-h-[50px] items-center justify-center bg-gold px-8 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-bright"
                  >
                    Inquire About Availability
                  </Link>
                )}

                <Link
                  href={`/watches/${featured.slug}`}
                  className="group inline-flex min-h-[50px] items-center justify-center gap-2 border border-white/25 bg-obsidian/40 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory backdrop-blur-sm transition-all hover:border-gold hover:text-gold active:scale-[0.985]"
                >
                  View Full Dossier
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              {/* Subtle scroll cue (Patek / AP editorial touch) */}
              <a
                href="#editorial-set"
                className="mt-10 hidden w-fit items-center gap-2 text-[10px] font-medium uppercase tracking-[0.24em] text-ivory-soft/65 transition-colors hover:text-gold lg:inline-flex"
              >
                <ChevronDown className="h-3.5 w-3.5 text-gold/80" aria-hidden="true" />
                Scroll to inspect set &amp; specifications
              </a>
            </div>

            <div className="relative min-h-[400px] overflow-hidden bg-obsidian-deep lg:col-span-6 lg:min-h-full">
              <img
                src={featured.images[0]?.url || "/images/watches/batgirl/batgirl-1.webp"}
                alt={featured.images[0]?.caption || watchDisplayName(featured)}
                fetchPriority="high"
                className="hero-watch-settle h-full max-h-[820px] w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/20 lg:bg-gradient-to-r lg:from-[#0c161c] lg:via-[#0c161c]/15 lg:to-transparent"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-5 top-5 hidden h-5 w-5 border-r border-t border-gold/45 lg:block"
              />

              {/* Minimal horological caption plaque */}
              <div className="hero-reveal hero-reveal-5 absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 border border-gold/25 bg-obsidian/80 px-4 py-3 shadow-boutique backdrop-blur-md sm:bottom-6 sm:left-6 sm:right-6">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
                    Ref. {featured.reference}
                  </p>
                  <p className="mt-0.5 text-xs text-ivory-soft">
                    {featured.caseMaterial} · {featured.bracelet}
                  </p>
                </div>
                <div className="text-right">
                  <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-ivory">
                    {featured.condition}
                  </span>
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-ivory-soft/75">
                    Card Dated {featured.cardDate}
                  </span>
                </div>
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

        {/* Editorial Triptych — Provenance & Full Set Showcase (A Collected Man / Patek pattern) */}
        {featured && editorialFrames.length > 0 && (
          <section
            id="editorial-set"
            aria-labelledby="editorial-set-heading"
            className="border-b border-white/10 bg-obsidian-deep/90"
          >
            <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
              <Reveal>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="h-px w-6 bg-gold/75" aria-hidden="true" />
                      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
                        Photographed In-Hand
                      </p>
                    </div>
                    <h2
                      id="editorial-set-heading"
                      className="mt-2 font-serif text-3xl font-normal text-ivory sm:text-4xl"
                    >
                      Inside the Complete Collector’s Set
                    </h2>
                  </div>
                  <p className="max-w-md text-xs leading-relaxed text-ivory-soft">
                    Every photograph on Northcrest Watches depicts the exact timepiece and
                    original accessories you will receive — never stock renderings.
                  </p>
                </div>
              </Reveal>

              <div className="mt-8 grid gap-5 sm:grid-cols-3">
                {editorialFrames.map((frame, i) => (
                  <Reveal key={frame.url} delayMs={i * 90}>
                    <Link
                      href={`/watches/${featured.slug}`}
                      className="group block overflow-hidden border border-white/12 bg-obsidian-light transition-all duration-500 hover:border-gold/50 hover:shadow-boutique"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-obsidian-deep">
                        <img
                          src={frame.url}
                          alt={frame.caption || watchDisplayName(featured)}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-3.5">
                        <span className="text-xs text-ivory-soft transition-colors group-hover:text-ivory">
                          {frame.caption || `Detail 0${i + 2}`}
                        </span>
                        <span className="font-serif text-sm italic text-gold/80 tabular-nums">
                          0{i + 2}
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Featured Dossier Spotlight */}
        {featured && (
          <section
            id="spotlight"
            aria-labelledby="spotlight-heading"
            className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-24"
          >
            <Reveal>
              <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
                <div className="lg:col-span-6">
                  <WatchGallery
                    images={featured.images}
                    title={watchDisplayName(featured)}
                  />
                </div>

                <div className="lg:col-span-6 lg:pt-2">
                  <div className="flex items-center gap-3">
                    <span className="h-px w-6 bg-gold/75" aria-hidden="true" />
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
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

                  {/* Included in Acquisition pills (Bob's Watches / Wrist Aficionado standard) */}
                  <div className="mt-6 flex flex-wrap gap-2">
                    {["Original Box", `Card (${featured.cardDate})`, "Hang Tag", "In-Hand Verified"].map(
                      (item) => (
                        <span
                          key={item}
                          className="inline-flex items-center gap-1.5 border border-gold/25 bg-obsidian-light/80 px-3 py-1.5 text-[11px] font-medium text-ivory"
                        >
                          <Check className="h-3 w-3 text-gold" aria-hidden="true" />
                          {item}
                        </span>
                      )
                    )}
                  </div>

                  <dl className="mt-7 divide-y divide-white/10 border-y border-white/15 text-sm">
                    {[
                      ["Reference", featured.reference, true],
                      ["Case", featured.caseMaterial, false],
                      ["Bezel", featured.bezel, false],
                      ["Bracelet", featured.bracelet, false],
                      ["Condition", featured.condition, false],
                      ["Date on Card", featured.cardDate, false],
                      ["Box & Papers", featured.accessories, false],
                    ].map(([label, value, highlight]) => (
                      <div
                        key={String(label)}
                        className="flex justify-between gap-4 py-3.5 transition-all duration-200 hover:bg-white/[0.02] hover:px-2"
                      >
                        <dt className="text-xs uppercase tracking-[0.15em] text-ivory-soft">
                          {label}
                        </dt>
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
                        className="btn-gold-sheen inline-flex min-h-[48px] items-center justify-center bg-gold px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-obsidian hover:bg-gold-bright hover:shadow-gold-glow"
                      >
                        Buy Now
                      </Link>
                    )}
                    <Link
                      href={`/watches/${featured.slug}`}
                      className="group inline-flex min-h-[48px] items-center gap-2 border border-white/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:border-gold hover:text-gold"
                    >
                      Full Listing &amp; Concierge
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          </section>
        )}

        {/* The Collection Grid (4:5 Editorial Portrait Cards — A Collected Man / 1916 Co. standard) */}
        <section
          id="collection"
          aria-labelledby="collection-heading"
          className="relative border-t border-white/10 bg-obsidian-deep/75"
        >
          <div className="boutique-hairline h-px w-full" aria-hidden="true" />
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="h-px w-6 bg-gold/75" aria-hidden="true" />
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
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
                <p className="text-xs uppercase tracking-[0.2em] text-ivory-soft tabular-nums">
                  {watches.length} {watches.length === 1 ? "Timepiece" : "Timepieces"}
                </p>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {watches.map((watch, index) => (
                <Reveal key={watch.id} delayMs={index * 80} className="h-full">
                  <SpotlightCard
                    as="article"
                    className="group h-full border border-white/15 bg-obsidian-light transition-all duration-500 hover:-translate-y-1 hover:border-gold/55 hover:shadow-boutique"
                  >
                    <Link
                      href={`/watches/${watch.slug}`}
                      className="relative block overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#1c2e38_0%,#0e181d_75%)]"
                    >
                      {watch.images[0]?.url ? (
                        <img
                          src={watch.images[0].url}
                          alt={watchDisplayName(watch)}
                          loading="lazy"
                          className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="flex aspect-[4/5] w-full items-center justify-center text-xs uppercase tracking-[0.18em] text-ivory-soft">
                          Photos Coming Soon
                        </div>
                      )}
                      <span className="pointer-events-none absolute bottom-3 right-3 border border-white/20 bg-obsidian/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:border-gold/60 group-hover:text-gold group-hover:opacity-100">
                        Inspect Piece
                      </span>
                    </Link>

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                          {watch.brand}
                        </span>
                        <StatusBadge status={watch.status} />
                      </div>
                      <h3 className="mt-2.5 font-serif text-2xl font-normal text-ivory sm:text-[1.75rem]">
                        <Link
                          href={`/watches/${watch.slug}`}
                          className="transition-colors hover:text-gold"
                        >
                          {watch.model}
                          {watch.nickname ? (
                            <em className="italic text-gold"> “{watch.nickname}”</em>
                          ) : null}
                        </Link>
                      </h3>
                      <p className="mt-1.5 text-[11px] uppercase tracking-[0.16em] text-ivory-soft">
                        Ref. {watch.reference} · {watch.condition}
                      </p>
                      <p className="mt-1 text-[11px] text-ivory-soft/75">
                        {watch.accessories} · Card {watch.cardDate}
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
                            className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold transition-colors hover:text-gold-bright"
                          >
                            View Piece
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                </Reveal>
              ))}

              {/* Private Sourcing Card */}
              <Reveal delayMs={watches.length * 80} className="h-full">
                <SpotlightCard
                  as="article"
                  className="group h-full border border-dashed border-gold/35 bg-[radial-gradient(circle_at_top_left,#1a2c36_0%,#0d171c_72%)] p-7 transition-all duration-500 hover:-translate-y-1 hover:border-gold/70 hover:shadow-boutique sm:p-8"
                >
                  <div>
                    <span className="inline-flex h-11 w-11 items-center justify-center border border-gold/45 bg-obsidian/60 text-gold transition-transform duration-500 group-hover:rotate-45">
                      <Compass className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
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

                  <div className="mt-auto pt-8">
                    <div className="border-t border-white/10 pt-5">
                      <Link
                        href="/contact"
                        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold transition-colors hover:text-gold-bright"
                      >
                        Request Private Sourcing
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
            </div>
          </div>
        </section>

        {/* The Private Acquisition Process */}
        <section id="process" aria-labelledby="process-heading" className="border-t border-white/10">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="max-w-xl">
                  <div className="flex items-center gap-3">
                    <span className="h-px w-6 bg-gold/75" aria-hidden="true" />
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
                      White-Glove Protocol
                    </p>
                  </div>
                  <h2
                    id="process-heading"
                    className="mt-2 font-serif text-4xl font-normal text-ivory sm:text-5xl"
                  >
                    How Private Acquisition Works
                  </h2>
                </div>
                <p className="max-w-sm text-xs leading-relaxed text-ivory-soft">
                  Designed specifically for five-figure horological transactions — combining
                  immediate online allocation with personal human verification.
                </p>
              </div>
            </Reveal>

            <div className="relative mt-12 grid gap-6 lg:grid-cols-3">
              <div
                aria-hidden="true"
                className="boutique-hairline pointer-events-none absolute left-10 right-10 top-12 hidden h-px lg:block"
              />
              {ACQUISITION_STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <Reveal key={step.roman} delayMs={index * 100} className="h-full">
                    <SpotlightCard className="group h-full border border-white/12 bg-obsidian-light/85 p-7 transition-all duration-300 hover:border-gold/50">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-11 w-11 items-center justify-center border border-gold/45 bg-obsidian text-gold transition-colors group-hover:border-gold group-hover:bg-gold/10">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="font-serif text-3xl italic text-gold/65 transition-colors group-hover:text-gold">
                          {step.roman}
                        </span>
                      </div>
                      <h3 className="mt-6 font-serif text-2xl font-normal text-ivory">
                        {step.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-ivory-soft">{step.body}</p>
                    </SpotlightCard>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* The Northcrest Standard */}
        <section
          aria-labelledby="standard-heading"
          className="border-t border-white/10 bg-obsidian-deep/65"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <Reveal>
              <div className="max-w-xl">
                <div className="flex items-center gap-3">
                  <span className="h-px w-6 bg-gold/75" aria-hidden="true" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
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
            </Reveal>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST_PILLARS.map((pillar, index) => (
                <Reveal key={pillar.num} delayMs={index * 75} className="h-full">
                  <SpotlightCard className="group h-full border border-white/10 bg-obsidian-light/85 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/45">
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[1.5px] origin-center scale-x-0 bg-gradient-to-r from-transparent via-gold to-transparent transition-transform duration-500 group-hover:scale-x-100"
                    />
                    <span className="font-serif text-3xl italic text-gold/85">{pillar.num}</span>
                    <h3 className="mt-4 font-serif text-2xl font-normal text-ivory">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-ivory-soft">{pillar.body}</p>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
