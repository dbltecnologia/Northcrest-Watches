"use client";

import { useState } from "react";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import type { Watch } from "@/lib/types";
import { formatUsd, watchDisplayName } from "@/lib/format";
import { useMessages } from "@/i18n/provider";

/** Enough copies of a short catalog to fill a wide screen before the loop repeats. */
const MIN_ITEMS_PER_LOOP = 8;

const STATUS_CLASS: Record<Watch["status"], string> = {
  AVAILABLE: "border-emerald-400/50 text-emerald-300",
  RESERVED: "border-amber-400/50 text-amber-200",
  SOLD: "border-white/30 text-white/70",
};

/** Strip under the header that keeps the watches, their prices and availability passing by. */
export function WatchTicker({ watches }: { watches: Watch[] }) {
  const t = useMessages();
  const [paused, setPaused] = useState(false);

  if (watches.length === 0) return null;

  const statusLabel: Record<Watch["status"], string> = {
    AVAILABLE: t.home.status.available,
    RESERVED: t.home.status.reserved,
    SOLD: t.home.status.sold,
  };
  const copies = Math.ceil(MIN_ITEMS_PER_LOOP / watches.length);
  const loop = Array.from({ length: copies }, () => watches).flat();

  return (
    <section
      aria-label={t.home.ticker.label}
      className="relative overflow-hidden bg-[#141414] py-2.5"
    >
      <div
        className={`horology-marquee-track flex w-max items-center ${
          paused ? "horology-marquee-paused" : ""
        }`}
      >
        {[0, 1].map((dup) => (
          <div key={dup} aria-hidden={dup === 1} className="flex shrink-0 items-center">
            {loop.map((watch, index) => (
              <Link
                key={`${dup}-${index}`}
                href={`/watches/${watch.slug}`}
                tabIndex={dup === 1 || index >= watches.length ? -1 : undefined}
                className="group inline-flex items-center gap-3 whitespace-nowrap px-6 text-[12px] text-white/70 transition-colors hover:text-white"
              >
                <span
                  className={`border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] ${STATUS_CLASS[watch.status]}`}
                >
                  {statusLabel[watch.status]}
                </span>
                <span className="font-serif text-[15px] tracking-[0.04em] text-white group-hover:text-[#e3c391]">
                  {watchDisplayName(watch)}
                </span>
                <span className="font-medium tabular-nums text-[#e3c391]">{watch.priceUsd > 0 ? formatUsd(watch.priceUsd) : t.chrome.priceOnRequest}</span>
                <span className="ms-3 h-1 w-1 rotate-45 bg-[#e3c391]/70" aria-hidden="true" />
              </Link>
            ))}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? t.home.ticker.resume : t.home.ticker.pause}
        className="absolute end-2 top-1/2 z-10 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center border border-white/25 bg-[#141414] text-white/70 transition-colors hover:border-white hover:text-white sm:end-4"
      >
        {paused ? <Play className="h-3 w-3" aria-hidden="true" /> : <Pause className="h-3 w-3" aria-hidden="true" />}
      </button>
    </section>
  );
}
