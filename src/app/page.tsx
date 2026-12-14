import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Check,
} from "lucide-react";
import { readStore } from "@/lib/store";
import { formatUsd, watchDisplayName } from "@/lib/format";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WatchGallery } from "@/components/watch-gallery";
import { Reveal } from "@/components/reveal";
import { CollectionGrid } from "@/components/collection-grid";
import { BackToTop } from "@/components/back-to-top";
import { HeroShowcase } from "@/components/hero-showcase";
import { EditorialCarousel } from "@/components/editorial-carousel";
import { HorologyMarquee } from "@/components/horology-marquee";
import { MaisonManifesto } from "@/components/maison-manifesto";
import { PrivateViewingCta } from "@/components/private-viewing-cta";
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
    title: "Exclusive Allocation",
    body: "Submitting checkout immediately locks your single-piece reference and issues a numbered Pro Forma invoice from Northcrest Trading LLC.",
  },
  {
    roman: "II",
    title: "Verification & Settlement",
    body: "Every high-value order undergoes personal concierge review — via Bank Wire or 3D Secure card authorization — before funds are finalized.",
  },
  {
    roman: "III",
    title: "Insured U.S. Dispatch",
    body: "Once verified, your timepiece ships fully insured overnight across the United States with signature release and official LLC documentation.",
  },
];

/** What documents each acquisition (single-piece lock and insured delivery live in the manifesto and the process above). */
const TRUST_PILLARS = [
  {
    title: "Official LLC Invoice",
    body: "A numbered PDF sales invoice issued by Northcrest Trading LLC, detailing the reference, serial accessories, tax calculation, and payment record.",
  },
  {
    title: "In-Hand Condition Notes",
    body: "Every reference is photographed and inspected in-hand, with transparent condition notes.",
  },
  {
    title: "Warranty Card & Accessories",
    body: "A dated warranty card and complete accessories accompany the piece.",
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
        {/* Hero Section — Editorial Salon (A Collected Man / Audemars Piguet cadence) */}
        {featured ? (
          <section
            aria-labelledby="featured-heading"
            className="relative grid min-h-[620px] overflow-clip border-b border-white/10 lg:min-h-[78vh] lg:grid-cols-12"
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

            <div className="relative z-10 flex flex-col justify-center px-5 py-9 sm:px-8 sm:py-12 lg:col-span-6 lg:px-14 lg:py-20 xl:px-20">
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

              <div className="hero-reveal hero-reveal-5 mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-3.5">
                {featured.status === "AVAILABLE" ? (
                  <Link
                    href={`/checkout/${featured.slug}`}
                    className="btn-gold-sheen inline-flex min-h-[50px] w-full items-center justify-center bg-gold px-8 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-bright hover:shadow-gold-glow sm:w-auto"
                  >
                    Acquire This Piece
                  </Link>
                ) : (
                  <Link
                    href={`/contact?watch=${encodeURIComponent(featured.slug)}`}
                    className="btn-gold-sheen inline-flex min-h-[50px] w-full items-center justify-center bg-gold px-8 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-bright sm:w-auto"
                  >
                    Inquire About Availability
                  </Link>
                )}

                <Link
                  href={`/watches/${featured.slug}`}
                  className="group inline-flex min-h-[50px] w-full items-center justify-center gap-2 border border-white/25 bg-obsidian/40 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory backdrop-blur-sm transition-all hover:border-gold hover:text-gold active:scale-[0.985] sm:w-auto"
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
                href={watches.length > 1 ? "#editorial-set" : "#spotlight"}
                className="mt-10 hidden w-fit items-center gap-2 text-[10px] font-medium uppercase tracking-[0.24em] text-ivory-soft/65 transition-colors hover:text-gold lg:inline-flex"
              >
                <ChevronDown className="h-3.5 w-3.5 text-gold/80" aria-hidden="true" />
                Scroll to inspect set &amp; specifications
              </a>
            </div>

            <HeroShowcase
              images={featured.images}
              title={watchDisplayName(featured)}
              reference={featured.reference}
              caseMaterial={featured.caseMaterial}
              bracelet={featured.bracelet}
              condition={featured.condition}
              cardDate={featured.cardDate}
            />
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

        {/* Sourced Maisons Editorial Marquee */}
        <HorologyMarquee />

        {/* Maison manifesto + figures (scroll-driven word reveal) */}
        <MaisonManifesto />

        {/* Editorial Lookbook Carousel — Provenance & Full Set Showcase (Patek / AP pattern).
            Hidden while the catalog holds a single piece: the hero and the dossier already show its photos. */}
        {featured && featured.images.length > 0 && watches.length > 1 && (
          <section
            id="editorial-set"
            aria-labelledby="editorial-set-heading"
            className="border-b border-white/10 bg-obsidian-deep/90"
          >
            <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
              <Reveal>
                <EditorialCarousel
                  images={featured.images}
                  watchSlug={featured.slug}
                  watchName={watchDisplayName(featured)}
                />
              </Reveal>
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
                        className="flex items-baseline justify-between gap-4 py-3.5 transition-all duration-200 hover:bg-white/[0.02] hover:px-2"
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

            <CollectionGrid watches={watches} />
          </div>
        </section>

        {/* The Private Acquisition Process — editorial timeline */}
        <section id="process" aria-labelledby="process-heading" className="border-t border-white/10">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:px-12 lg:py-32">
            <Reveal>
              <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
                <div className="lg:col-span-7">
                  <div className="flex items-center gap-3">
                    <span className="h-px w-6 bg-gold/75" aria-hidden="true" />
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
                      White-Glove Protocol
                    </p>
                  </div>
                  <h2
                    id="process-heading"
                    className="mt-3 font-serif text-4xl font-normal leading-[1.05] text-ivory sm:text-5xl"
                  >
                    How Private Acquisition Works
                  </h2>
                </div>
                <p className="max-w-[44ch] text-sm leading-relaxed text-ivory-soft lg:col-span-5 lg:justify-self-end">
                  Designed specifically for five-figure horological transactions — combining
                  immediate online allocation with personal human verification.
                </p>
              </div>
            </Reveal>

            <div className="relative mt-14 lg:mt-20">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-7 right-0 top-7 hidden h-px bg-gradient-to-r from-gold/50 via-gold/25 to-transparent lg:block"
              />
              <ol className="relative lg:grid lg:grid-cols-3 lg:gap-12">
              {ACQUISITION_STEPS.map((step, index) => (
                <li key={step.roman} className="relative pb-12 last:pb-0 lg:pb-0">
                  {index < ACQUISITION_STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-7 top-14 w-px bg-gradient-to-b from-gold/45 to-gold/10 lg:hidden"
                    />
                  )}
                  <Reveal delayMs={index * 120} className="flex gap-6 lg:block">
                    <span
                      aria-hidden="true"
                      className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-obsidian font-serif text-xl italic text-gold"
                    >
                      {step.roman}
                    </span>
                    <div className="pt-2.5 lg:mt-8 lg:pt-0">
                      <h3 className="font-serif text-2xl font-normal leading-tight text-ivory sm:text-[1.7rem]">
                        {step.title}
                      </h3>
                      <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-ivory-soft">
                        {step.body}
                      </p>
                    </div>
                  </Reveal>
                </li>
              ))}
              </ol>
            </div>
          </div>
        </section>

        {/* The Northcrest Standard — documentation statement */}
        <section
          aria-labelledby="standard-heading"
          className="border-t border-white/10 bg-obsidian-deep/65"
        >
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12 lg:py-32">
            <Reveal className="lg:col-span-5">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-gold/75" aria-hidden="true" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
                  The Northcrest Standard
                </p>
              </div>
              <h2
                id="standard-heading"
                className="mt-3 font-serif text-4xl font-normal leading-[1.05] text-ivory sm:text-5xl"
              >
                Provenance, <em className="italic text-gold">on paper</em>.
              </h2>
              <p className="mt-6 max-w-[42ch] text-sm leading-relaxed text-ivory-soft sm:text-base">
                Every reference is inspected in-hand before it is offered, and every acquisition is
                recorded in writing by Northcrest Trading LLC — so the piece arrives with its
                documentation, not merely a description.
              </p>
            </Reveal>

            <Reveal delayMs={120} className="lg:col-span-7 lg:pt-10">
              <ul className="border-t border-white/10">
                {TRUST_PILLARS.map((pillar) => (
                  <li
                    key={pillar.title}
                    className="grid gap-2 border-b border-white/10 py-6 sm:grid-cols-[minmax(0,14rem)_1fr] sm:gap-8 sm:py-7"
                  >
                    <h3 className="font-serif text-xl font-normal leading-snug text-ivory sm:text-2xl">
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-ivory-soft sm:pt-1">{pillar.body}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* Closing invitation (full-bleed, by appointment) */}
        <PrivateViewingCta imageUrl={featured?.images[2]?.url ?? featured?.images[0]?.url} />
      </main>

      <SiteFooter settings={settings} />
      <BackToTop />
    </div>
  );
}
