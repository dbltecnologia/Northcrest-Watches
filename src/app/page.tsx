import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  Handshake,
  Search,
  ShieldCheck,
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
import { WatchTicker } from "@/components/watch-ticker";
import { MaisonManifesto } from "@/components/maison-manifesto";
import { PrivateViewingCta } from "@/components/private-viewing-cta";
import type { WatchStatus } from "@/lib/types";
import { fmt } from "@/i18n/config";
import { getLocale, getMessages } from "@/i18n/server";
import { localizeWatch } from "@/i18n/watch-data";
import type { Messages } from "@/i18n/messages";

export const dynamic = "force-dynamic";

function StatusBadge({
  status,
  labels,
}: {
  status: WatchStatus;
  labels: Messages["home"]["status"];
}) {
  if (status === "AVAILABLE") {
    return (
      <span className="inline-flex items-center gap-1.5 border border-emerald-600/30 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
        <span className="status-dot-live h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
        {labels.available}
      </span>
    );
  }
  if (status === "RESERVED") {
    return (
      <span className="inline-flex items-center gap-1.5 border border-amber-600/35 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-800">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
        {labels.reserved}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 border border-black/20 bg-black/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory-soft">
      {labels.sold}
    </span>
  );
}

const STEP_NUMERALS = ["I", "II", "III"];

export default async function HomePage() {
  const [t, locale] = await Promise.all([getMessages(), getLocale()]);
  const store = await readStore();
  const { settings } = store;
  const watches = store.watches.map((w) => localizeWatch(w, locale));
  const featured = watches.find((w) => w.featured) ?? watches[0] ?? null;

  return (
    <div className="flex min-h-screen flex-col">
      {/* Storefront layout: announcement ticker, header, maisons, hero, then the collection with prices */}
      <SiteHeader announcement={<WatchTicker watches={watches} />} />

      <main className="flex-1">
        <HorologyMarquee />
        {/* Hero Section — Editorial Salon (A Collected Man / Audemars Piguet cadence) */}
        {featured ? (
          <section
            aria-labelledby="featured-heading"
            className="relative grid min-h-[520px] overflow-clip border-b border-black/10 lg:min-h-[540px] lg:grid-cols-12"
            style={{
              background:
                "radial-gradient(ellipse at 14% 45%, #ffffff 0%, #f7f4ee 62%, #efeae0 100%)",
            }}
          >
            <div aria-hidden="true" className="horology-grid pointer-events-none absolute inset-0" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-gold/[0.06] blur-3xl"
            />

            <div className="relative z-10 flex flex-col justify-center px-5 py-8 sm:px-8 sm:py-10 lg:col-span-6 lg:px-14 lg:py-12 xl:px-20">
              <div className="hero-reveal hero-reveal-1 flex flex-wrap items-center gap-3">
                <span className="h-px w-8 bg-gold/80" aria-hidden="true" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
                  {t.home.hero.eyebrow}
                </p>
                <StatusBadge status={featured.status} labels={t.home.status} />
              </div>

              <h1
                id="featured-heading"
                className="hero-reveal hero-reveal-2 mt-5 font-serif text-[2.6rem] font-normal leading-[0.96] tracking-[-0.02em] text-ivory sm:text-5xl lg:text-[3.6rem] xl:text-[4rem]"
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
                  {t.home.hero.payment}
                </p>
              </div>

              <div className="hero-reveal hero-reveal-5 mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-3.5">
                {featured.status === "AVAILABLE" ? (
                  <Link
                    href={`/checkout/${featured.slug}`}
                    className="btn-gold-sheen inline-flex min-h-[50px] w-full items-center justify-center bg-gold px-8 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-bright hover:shadow-gold-glow sm:w-auto"
                  >
                    {t.home.hero.acquire}
                  </Link>
                ) : (
                  <Link
                    href={`/contact?watch=${encodeURIComponent(featured.slug)}`}
                    className="btn-gold-sheen inline-flex min-h-[50px] w-full items-center justify-center bg-gold px-8 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-bright sm:w-auto"
                  >
                    {t.home.hero.inquire}
                  </Link>
                )}

                <Link
                  href={`/watches/${featured.slug}`}
                  className="group inline-flex min-h-[50px] w-full items-center justify-center gap-2 border border-black/25 bg-obsidian/40 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory backdrop-blur-sm transition-all hover:border-gold hover:text-gold active:scale-[0.985] sm:w-auto"
                >
                  {t.home.hero.viewDossier}
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              {/* Subtle scroll cue (Patek / AP editorial touch) */}
              <a
                href="#collection"
                className="mt-10 hidden w-fit items-center gap-2 text-[10px] font-medium uppercase tracking-[0.24em] text-ivory-soft/65 transition-colors hover:text-gold lg:inline-flex"
              >
                <ChevronDown className="h-3.5 w-3.5 text-gold/80" aria-hidden="true" />
                {t.home.hero.scrollCue}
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
              {t.home.hero.emptyTitle}
            </h1>
            <p className="mt-4 text-ivory-soft">
              {t.home.hero.emptyBody}
            </p>
          </section>
        )}

        {/* Shop-first home: the collection with prices sits right under the hero.
            The Collection Grid (4:5 Editorial Portrait Cards — A Collected Man / 1916 Co. standard) */}
        <section
          id="collection"
          aria-labelledby="collection-heading"
          className="relative border-t border-black/10 bg-obsidian-deep/75"
        >
          <div className="boutique-hairline h-px w-full" aria-hidden="true" />
          <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
            <Reveal>
              <div className="text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-ivory-soft">
                  {t.home.collection.eyebrow}
                </p>
                <h2
                  id="collection-heading"
                  className="mt-2 font-serif text-4xl font-normal text-ivory sm:text-5xl"
                >
                  {t.home.collection.title}
                </h2>
                <span className="mx-auto mt-4 block h-px w-12 bg-ivory" aria-hidden="true" />
                <p className="mt-4 text-xs uppercase tracking-[0.2em] text-ivory-soft tabular-nums">
                  {fmt(
                    watches.length === 1 ? t.home.collection.countOne : t.home.collection.countOther,
                    { n: watches.length },
                  )}
                </p>
              </div>
            </Reveal>

            <CollectionGrid watches={watches} />
          </div>
        </section>

        {/* Maison manifesto + figures (scroll-driven word reveal) */}
        <MaisonManifesto />

        {/* Editorial Lookbook Carousel — Provenance & Full Set Showcase (Patek / AP pattern).
            Hidden while the catalog holds a single piece: the hero and the dossier already show its photos. */}
        {featured && featured.images.length > 0 && watches.length > 1 && (
          <section
            id="editorial-set"
            aria-labelledby="editorial-set-heading"
            className="border-b border-black/10 bg-obsidian-deep/90"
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
                      {t.home.spotlight.eyebrow}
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
                    {[
                      t.home.spotlight.pills.box,
                      fmt(t.home.spotlight.pills.card, { date: featured.cardDate }),
                      t.home.spotlight.pills.hangTag,
                      t.home.spotlight.pills.verified,
                    ].map(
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

                  <dl className="mt-7 divide-y divide-black/10 border-y border-black/15 text-sm">
                    {[
                      [t.home.spotlight.specs.reference, featured.reference, true],
                      [t.home.spotlight.specs.case, featured.caseMaterial, false],
                      [t.home.spotlight.specs.bezel, featured.bezel, false],
                      [t.home.spotlight.specs.bracelet, featured.bracelet, false],
                      [t.home.spotlight.specs.condition, featured.condition, false],
                      [t.home.spotlight.specs.cardDate, featured.cardDate, false],
                      [t.home.spotlight.specs.boxPapers, featured.accessories, false],
                    ].map(([label, value, highlight]) => (
                      <div
                        key={String(label)}
                        className="flex items-baseline justify-between gap-4 py-3.5 transition-all duration-200 hover:bg-black/[0.02] hover:px-2"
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
                    <StatusBadge status={featured.status} labels={t.home.status} />
                  </div>

                  <div className="mt-7 flex flex-wrap gap-3.5">
                    {featured.status === "AVAILABLE" && (
                      <Link
                        href={`/checkout/${featured.slug}`}
                        className="btn-gold-sheen inline-flex min-h-[48px] items-center justify-center bg-gold px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-obsidian hover:bg-gold-bright hover:shadow-gold-glow"
                      >
                        {t.home.spotlight.buyNow}
                      </Link>
                    )}
                    <Link
                      href={`/watches/${featured.slug}`}
                      className="group inline-flex min-h-[48px] items-center gap-2 border border-black/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:border-gold hover:text-gold"
                    >
                      {t.home.spotlight.fullListing}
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

        {/* Private client services: the house also buys, sources and takes watches on consignment */}
        <section id="services" aria-labelledby="services-heading" className="border-t border-black/10 bg-obsidian-deep">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
            <Reveal>
              <div className="text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-ivory-soft">
                  {t.home.services.eyebrow}
                </p>
                <h2 id="services-heading" className="mt-3 font-serif text-3xl text-ivory sm:text-4xl">
                  {t.home.services.title}
                </h2>
                <span className="mx-auto mt-4 block h-px w-12 bg-ivory" aria-hidden="true" />
              </div>
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  [ArrowLeftRight, t.home.services.buySell, "sell"],
                  [Search, t.home.services.sourcing, "source"],
                  [Handshake, t.home.services.consignment, "consignment"],
                  [ShieldCheck, t.home.services.care, "general"],
                ] as const
              ).map(([Icon, item, type], index) => (
                <Reveal key={type} delayMs={index * 60} className="h-full">
                  <Link
                    href={`/contact?type=${type}`}
                    className="group flex h-full flex-col rounded-lg border border-black/10 bg-obsidian p-6 transition-shadow duration-300 hover:shadow-boutique"
                  >
                    <Icon className="h-6 w-6 text-gold" strokeWidth={1.5} aria-hidden="true" />
                    <h3 className="mt-4 font-serif text-xl text-ivory">{item.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ivory-soft">{item.body}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-ivory">
                      {item.link}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* The Private Acquisition Process — editorial timeline */}
        <section id="process" aria-labelledby="process-heading" className="border-t border-black/10">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:px-12 lg:py-32">
            <Reveal>
              <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
                <div className="lg:col-span-7">
                  <div className="flex items-center gap-3">
                    <span className="h-px w-6 bg-gold/75" aria-hidden="true" />
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
                      {t.home.process.eyebrow}
                    </p>
                  </div>
                  <h2
                    id="process-heading"
                    className="mt-3 font-serif text-4xl font-normal leading-[1.05] text-ivory sm:text-5xl"
                  >
                    {t.home.process.title}
                  </h2>
                </div>
                <p className="max-w-[44ch] text-sm leading-relaxed text-ivory-soft lg:col-span-5 lg:justify-self-end">
                  {t.home.process.intro}
                </p>
              </div>
            </Reveal>

            <div className="relative mt-14 lg:mt-20">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-7 right-0 top-7 hidden h-px bg-gradient-to-r from-gold/50 via-gold/25 to-transparent lg:block"
              />
              <ol className="relative lg:grid lg:grid-cols-3 lg:gap-12">
              {t.home.process.steps.map((step, index) => (
                <li key={STEP_NUMERALS[index]} className="relative pb-12 last:pb-0 lg:pb-0">
                  {index < t.home.process.steps.length - 1 && (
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
                      {STEP_NUMERALS[index]}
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
          className="border-t border-black/10 bg-obsidian-deep/65"
        >
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12 lg:py-32">
            <Reveal className="lg:col-span-5">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-gold/75" aria-hidden="true" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
                  {t.home.standard.eyebrow}
                </p>
              </div>
              <h2
                id="standard-heading"
                className="mt-3 font-serif text-4xl font-normal leading-[1.05] text-ivory sm:text-5xl"
              >
                {t.home.standard.titleBefore}
                <em className="italic text-gold">{t.home.standard.titleEm}</em>
                {t.home.standard.titleAfter}
              </h2>
              <p className="mt-6 max-w-[42ch] text-sm leading-relaxed text-ivory-soft sm:text-base">
                {t.home.standard.body}
              </p>
            </Reveal>

            <Reveal delayMs={120} className="lg:col-span-7 lg:pt-10">
              <ul className="border-t border-black/10">
                {t.home.standard.pillars.map((pillar) => (
                  <li
                    key={pillar.title}
                    className="grid gap-2 border-b border-black/10 py-6 sm:grid-cols-[minmax(0,14rem)_1fr] sm:gap-8 sm:py-7"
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
