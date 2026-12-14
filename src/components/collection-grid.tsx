"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Search, X } from "lucide-react";
import type { Watch, WatchStatus } from "@/lib/types";
import { formatUsd, watchDisplayName } from "@/lib/format";
import { SpotlightCard } from "./spotlight-card";
import { Reveal } from "./reveal";
import { fmt } from "@/i18n/config";
import { useMessages } from "@/i18n/provider";

const STATUS_TAG: Record<WatchStatus, string> = {
  AVAILABLE: "bg-[#141414] text-white",
  RESERVED: "bg-amber-100 text-amber-900",
  SOLD: "bg-black/10 text-ivory-soft",
};

type StatusFilter = "ALL" | WatchStatus;

export function CollectionGrid({ watches }: { watches: Watch[] }) {
  const t = useMessages();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const showControls = watches.length > 1;
  const statusLabel: Record<WatchStatus, string> = {
    AVAILABLE: t.home.status.available,
    RESERVED: t.home.status.reserved,
    SOLD: t.home.status.sold,
  };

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
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-black/10 py-4">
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
                      : "border-black/15 text-ivory-soft hover:border-black/35 hover:text-ivory"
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
              className="w-full border border-black/15 bg-obsidian py-2 pl-9 pr-8 text-xs text-ivory placeholder:text-ivory-soft/50 focus:border-gold focus:outline-none"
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
        <div className="mt-10 border border-black/15 bg-obsidian-light/70 p-10 text-center">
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
              className="border border-black/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:border-gold hover:text-gold"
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
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((watch, index) => (
            <Reveal key={watch.id} delayMs={index * 50} className="h-full">
              {/* Shop card: square photo, tag, maison, model, reference, price */}
              <Link
                href={`/watches/${watch.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-lg border border-black/10 bg-obsidian transition-shadow duration-300 hover:shadow-boutique"
              >
                <div className="relative aspect-square overflow-hidden bg-obsidian-light">
                  {watch.images[0]?.url ? (
                    <img
                      src={watch.images[0].url}
                      alt={watchDisplayName(watch)}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center px-3 text-center text-[11px] uppercase tracking-[0.18em] text-ivory-soft">
                      {t.home.collection.photosSoon}
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col border-t border-black/10 p-3 sm:p-4">
                  <div className="flex flex-wrap gap-1.5">
                    <span className={`rounded-sm px-2 py-0.5 text-[10px] font-semibold ${STATUS_TAG[watch.status]}`}>
                      {statusLabel[watch.status]}
                    </span>
                    <span className="rounded-sm border border-black/15 px-2 py-0.5 text-[10px] text-ivory-soft">
                      {watch.condition}
                    </span>
                  </div>
                  <p className="mt-2.5 font-serif text-[13px] uppercase tracking-[0.14em] text-ivory">
                    {watch.brand}
                  </p>
                  <h3 className="mt-1 line-clamp-3 text-sm leading-snug text-ivory">
                    {watch.model}
                    {watch.nickname ? ` “${watch.nickname}”` : ""}
                  </h3>
                  <p className="mt-1.5 font-mono text-[11px] text-ivory-soft">
                    {fmt(t.home.collection.ref, { reference: watch.reference })}
                  </p>
                  <p className="mt-auto pt-3 text-base font-bold text-ivory tabular-nums sm:text-lg">
                    {watch.priceUsd > 0 ? (
                      <>
                        {formatUsd(watch.priceUsd)}{" "}
                        <span className="text-[10px] font-normal text-ivory-soft">USD</span>
                      </>
                    ) : (
                      <span className="text-sm">{t.chrome.priceOnRequest}</span>
                    )}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}

          {/* Private Sourcing Card */}
          <Reveal delayMs={filtered.length * 50} className="col-span-2 h-full">
            <SpotlightCard
              as="article"
              className="group h-full rounded-lg border border-dashed border-gold/35 bg-[radial-gradient(circle_at_top_left,#ffffff_0%,#f3f0ea_72%)] p-7 transition-all duration-500 hover:-translate-y-1 hover:border-gold/70 hover:shadow-boutique sm:p-8"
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
                <div className="border-t border-black/10 pt-5">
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
