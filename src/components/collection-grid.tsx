"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Search, X } from "lucide-react";
import type { Watch, WatchStatus } from "@/lib/types";
import { formatUsd, watchDisplayName } from "@/lib/format";
import { SpotlightCard } from "./spotlight-card";
import { TiltWatchCard } from "./tilt-watch-card";
import { Reveal } from "./reveal";
import { fmt } from "@/i18n/config";
import { useMessages } from "@/i18n/provider";

function StatusBadge({ status }: { status: WatchStatus }) {
  const t = useMessages();
  if (status === "AVAILABLE") {
    return (
      <span className="inline-flex items-center gap-1.5 border border-emerald-400/30 bg-emerald-950/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
        <span className="status-dot-live h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
        {t.home.status.available}
      </span>
    );
  }
  if (status === "RESERVED") {
    return (
      <span className="inline-flex items-center gap-1.5 border border-amber-400/35 bg-amber-950/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-200">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
        {t.home.status.reserved}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 border border-white/20 bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory-soft">
      {t.home.status.sold}
    </span>
  );
}

type StatusFilter = "ALL" | WatchStatus;

export function CollectionGrid({ watches }: { watches: Watch[] }) {
  const t = useMessages();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const showControls = watches.length > 1;
  // A single piece takes two columns in a horizontal layout so the grid never shows an empty column.
  const solo = watches.length === 1;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return watches.filter((w) => {
      if (statusFilter !== "ALL" && w.status !== statusFilter) return false;
      if (!q) return true;
      const haystack = `${w.brand} ${w.model} ${w.nickname ?? ""} ${w.reference} ${w.caseMaterial} ${w.bracelet}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [watches, query, statusFilter]);

  return (
    <div>
      {showControls && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-white/10 py-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.home.collection.filterLabel}>
            {(["ALL", "AVAILABLE", "RESERVED", "SOLD"] as StatusFilter[]).map((status) => {
              const active = statusFilter === status;
              const label =
                status === "ALL"
                  ? t.home.collection.filterAll
                  : status === "AVAILABLE"
                  ? t.home.status.available
                  : status === "RESERVED"
                  ? t.home.status.reserved
                  : t.home.status.sold;
              return (
                <button
                  key={status}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(status)}
                  className={`min-h-[36px] border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                    active
                      ? "border-gold bg-gold/15 text-gold"
                      : "border-white/15 text-ivory-soft hover:border-white/35 hover:text-ivory"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ivory-soft/70"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.home.collection.searchPlaceholder}
              aria-label={t.home.collection.searchLabel}
              className="w-full border border-white/15 bg-obsidian py-2 pl-9 pr-8 text-xs text-ivory placeholder:text-ivory-soft/50 focus:border-gold focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t.home.collection.clearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ivory-soft hover:text-gold"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {showControls && filtered.length === 0 ? (
        <div className="mt-10 border border-white/15 bg-obsidian-light/70 p-10 text-center">
          <p className="font-serif text-2xl text-ivory">{t.home.collection.emptyTitle}</p>
          <p className="mt-2 text-sm text-ivory-soft">
            {t.home.collection.emptyBody}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setStatusFilter("ALL");
              }}
              className="border border-white/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:border-gold hover:text-gold"
            >
              {t.home.collection.resetFilters}
            </button>
            <Link
              href="/contact"
              className="btn-gold-sheen bg-gold px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-obsidian hover:bg-gold-bright"
            >
              {t.home.collection.requestSourcing}
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((watch, index) => (
            <Reveal
              key={watch.id}
              delayMs={index * 70}
              className={`h-full ${solo ? "lg:col-span-2" : ""}`}
            >
              <TiltWatchCard
                className="group h-full border border-white/15 bg-obsidian-light hover:border-gold/55 hover:shadow-boutique"
                innerClassName={solo ? "lg:flex-row" : ""}
              >
                <Link
                  href={`/watches/${watch.slug}`}
                  className={`relative block overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#1c2e38_0%,#0e181d_75%)] ${
                    solo ? "lg:w-1/2 lg:shrink-0" : ""
                  }`}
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
                      {t.home.collection.photosSoon}
                    </div>
                  )}
                  {/* Second angle crossfades in on hover (pointer devices only) */}
                  {watch.images[1]?.url && (
                    <img
                      src={watch.images[1].url}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100 [@media(hover:hover)]:block"
                    />
                  )}
                  <span className="pointer-events-none absolute bottom-3 right-3 border border-white/20 bg-obsidian/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:border-gold/60 group-hover:text-gold group-hover:opacity-100">
                    {t.home.collection.inspectPiece}
                  </span>
                </Link>

                <div className={`flex flex-1 flex-col p-6 ${solo ? "lg:p-10" : ""}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                      {watch.brand}
                    </span>
                    <StatusBadge status={watch.status} />
                  </div>
                  <h3
                    className={`mt-2.5 font-serif text-2xl font-normal text-ivory sm:text-[1.75rem] ${
                      solo ? "lg:mt-5 lg:text-[2.6rem] lg:leading-[1.05]" : ""
                    }`}
                  >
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
                    {fmt(t.home.collection.ref, { reference: watch.reference })} · {watch.condition}
                  </p>
                  <p className="mt-1 text-[11px] text-ivory-soft/75">
                    {watch.accessories} · {fmt(t.home.collection.card, { date: watch.cardDate })}
                  </p>
                  {solo && watch.shortDescription && (
                    <p className="mt-6 hidden max-w-[38ch] text-sm leading-relaxed text-ivory-soft lg:block">
                      {watch.shortDescription}
                    </p>
                  )}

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
                        {t.home.collection.viewPiece}
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </div>
              </TiltWatchCard>
            </Reveal>
          ))}

          {/* Private Sourcing Card */}
          <Reveal delayMs={filtered.length * 70} className="h-full">
            <SpotlightCard
              as="article"
              className="group h-full border border-dashed border-gold/35 bg-[radial-gradient(circle_at_top_left,#1a2c36_0%,#0d171c_72%)] p-7 transition-all duration-500 hover:-translate-y-1 hover:border-gold/70 hover:shadow-boutique sm:p-8"
            >
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center border border-gold/45 bg-obsidian/60 text-gold transition-transform duration-500 group-hover:rotate-45">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
                  {t.home.collection.sourcingEyebrow}
                </p>
                <h3 className="mt-2 font-serif text-3xl font-normal leading-tight text-ivory">
                  {t.home.collection.sourcingTitle}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ivory-soft">
                  {t.home.collection.sourcingBody}
                </p>
              </div>

              <div className="mt-auto pt-8">
                <div className="border-t border-white/10 pt-5">
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold transition-colors hover:text-gold-bright"
                  >
                    {t.home.collection.requestSourcing}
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
      )}
    </div>
  );
}
