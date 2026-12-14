"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import type { WatchImage } from "@/lib/types";
import { fmt } from "@/i18n/config";
import { useMessages } from "@/i18n/provider";

export function EditorialCarousel({
  images,
  watchSlug,
  watchName,
}: {
  images: WatchImage[];
  watchSlug: string;
  watchName: string;
}) {
  const t = useMessages();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const count = images.length;

  const scrollToIndex = useCallback(
    (nextIdx: number) => {
      const scroller = scrollerRef.current;
      if (!scroller || count === 0) return;
      const clamped = (nextIdx + count) % count;
      const card = scroller.children[clamped] as HTMLElement | undefined;
      if (card) {
        scroller.scrollTo({
          left: card.offsetLeft - scroller.offsetLeft,
          behavior: "smooth",
        });
      }
      setActiveIdx(clamped);
    },
    [count]
  );

  function onScroll() {
    const scroller = scrollerRef.current;
    if (!scroller || count === 0) return;
    const center = scroller.scrollLeft + scroller.clientWidth / 2;
    let closest = 0;
    let bestDist = Infinity;
    for (let i = 0; i < scroller.children.length; i++) {
      const child = scroller.children[i] as HTMLElement;
      const childCenter = child.offsetLeft - scroller.offsetLeft + child.clientWidth / 2;
      const dist = Math.abs(center - childCenter);
      if (dist < bestDist) {
        bestDist = dist;
        closest = i;
      }
    }
    setActiveIdx(closest);
  }

  if (count === 0) return null;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="h-px w-6 bg-gold/75" aria-hidden="true" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
              {t.home.editorial.eyebrow}
            </p>
          </div>
          <h2
            id="editorial-set-heading"
            className="mt-2 font-serif text-3xl font-normal text-ivory sm:text-4xl lg:text-[2.6rem]"
          >
            {t.home.editorial.title}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium tracking-[0.22em] text-gold tabular-nums">
            {String(activeIdx + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollToIndex(activeIdx - 1)}
              aria-label={t.home.editorial.prev}
              className="inline-flex h-10 w-10 items-center justify-center border border-black/15 bg-obsidian-light text-ivory transition-colors hover:border-gold hover:text-gold active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIdx + 1)}
              aria-label={t.home.editorial.next}
              className="inline-flex h-10 w-10 items-center justify-center border border-black/15 bg-obsidian-light text-ivory transition-colors hover:border-gold hover:text-gold active:scale-95"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal scroll-snap lookbook with CSS view(inline) depth scaling */}
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        role="region"
        aria-label={t.home.editorial.carouselLabel}
        tabIndex={0}
        className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto overflow-y-hidden overscroll-x-contain pb-2"
      >
        {images.map((frame, i) => (
          <article
            key={`${frame.url}-${i}`}
            className="lookbook-slide group relative w-[86%] shrink-0 snap-center overflow-hidden border border-black/15 bg-obsidian-light transition-colors duration-300 hover:border-gold/55 sm:w-[58%] lg:w-[42%]"
          >
            <Link href={`/watches/${watchSlug}`} className="block">
              <div className="relative aspect-[4/3] overflow-hidden bg-obsidian-deep">
                <img
                  src={frame.url}
                  alt={frame.caption || watchName}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent"
                />
                <span className="absolute left-3.5 top-3.5 border border-gold/35 bg-obsidian/75 px-2.5 py-1 font-serif text-xs italic text-gold backdrop-blur-sm tabular-nums">
                  0{i + 1}
                </span>
                <span className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1 border border-black/20 bg-obsidian/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory backdrop-blur-sm transition-colors group-hover:border-gold group-hover:text-gold">
                  {t.home.editorial.inspect}
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </div>

              <div className="border-t border-black/10 p-5">
                <p className="font-serif text-xl font-normal text-ivory transition-colors group-hover:text-gold">
                  {frame.caption || fmt(t.home.editorial.detail, { n: `0${i + 1}` })}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-ivory-soft/85">
                  {t.home.editorial.subtitles[i] ?? t.home.editorial.subtitleFallback}
                </p>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
