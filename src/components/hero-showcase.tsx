"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { WatchImage } from "@/lib/types";
import { fmt } from "@/i18n/config";
import { useMessages } from "@/i18n/provider";

const SLIDE_DURATION_MS = 6500;
const SWIPE_THRESHOLD_PX = 40;

export function HeroShowcase({
  images,
  title,
  reference,
  caseMaterial,
  bracelet,
  condition,
  cardDate,
}: {
  images: WatchImage[];
  title: string;
  reference: string;
  caseMaterial: string;
  bracelet: string;
  condition: string;
  cardDate: string;
}) {
  const t = useMessages();
  const slides =
    images.length > 0
      ? images
      : [{ url: "/images/watches/batgirl/batgirl-1.webp", caption: title }];
  const count = slides.length;

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const goNext = useCallback(() => {
    setActive((i) => (i + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    setActive((i) => (i - 1 + count) % count);
  }, [count]);

  const isAutoPlaying = count > 1 && !paused && !prefersReduced;

  useEffect(() => {
    if (!isAutoPlaying) return;
    const id = window.setTimeout(goNext, SLIDE_DURATION_MS);
    return () => window.clearTimeout(id);
  }, [active, isAutoPlaying, goNext]);

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(e: React.TouchEvent) {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start === null || count < 2) return;
    const delta = (e.changedTouches[0]?.clientX ?? start) - start;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
    if (delta < 0) goNext();
    else goPrev();
  }

  const current = slides[active] ?? slides[0];

  return (
    <div
      className="relative order-first min-h-[380px] overflow-clip bg-obsidian-deep lg:order-none lg:col-span-6 lg:min-h-full"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Crossfading Ken Burns slides inside scroll-driven parallax stage */}
      <div className="hero-parallax-layer absolute inset-0">
        {slides.map((slide, idx) => {
          const isCurrent = idx === active;
          return (
            <div
              key={`${slide.url}-${idx}`}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                isCurrent ? "z-10 opacity-100" : "z-0 opacity-0"
              }`}
            >
              <img
                key={isCurrent ? `active-${idx}-${active}` : `idle-${idx}`}
                src={slide.url}
                alt={slide.caption || title}
                fetchPriority={idx === 0 ? "high" : "auto"}
                className={`h-full w-full object-cover object-center ${
                  isCurrent && !paused ? "hero-ken-burns" : ""
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Seamless studio vignette blending photography into obsidian */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-obsidian via-obsidian/15 to-obsidian/25 lg:bg-gradient-to-r lg:from-[#f5f3ee] lg:via-[#f5f3ee]/15 lg:to-transparent"
      />

      {/* Studio vignette + analogue grain for a photographed-in-salon finish */}
      <div aria-hidden="true" className="studio-vignette pointer-events-none absolute inset-0 z-20" />
      <div aria-hidden="true" className="film-grain pointer-events-none absolute inset-0 z-20" />

      {/* Subtle horological corner bracket */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-5 top-5 z-20 hidden h-5 w-5 border-r border-t border-gold/50 lg:block"
      />

      {/* Top-right slide controls (Prev / Next / Pause-Play for WCAG 2.2.2) */}
      {count > 1 && (
        <div className="absolute right-4 top-4 z-30 flex items-center gap-1.5 sm:right-6 sm:top-6">
          <button
            type="button"
            onClick={goPrev}
            aria-label={t.home.showcase.prev}
            className="inline-flex h-9 w-9 items-center justify-center border border-black/20 bg-obsidian/70 text-ivory backdrop-blur-md transition-colors hover:border-gold hover:text-gold"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label={t.home.showcase.next}
            className="inline-flex h-9 w-9 items-center justify-center border border-black/20 bg-obsidian/70 text-ivory backdrop-blur-md transition-colors hover:border-gold hover:text-gold"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? t.home.showcase.play : t.home.showcase.pause}
            className="inline-flex h-9 w-9 items-center justify-center border border-black/20 bg-obsidian/70 text-gold backdrop-blur-md transition-colors hover:border-gold hover:bg-obsidian/90"
          >
            {paused ? (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      )}

      {/* Horological plaque + synchronized slide progress bars */}
      <div className="hero-reveal hero-reveal-5 absolute bottom-4 left-4 right-4 z-30 border border-gold/30 bg-obsidian/90 p-4 shadow-boutique backdrop-blur-md sm:bottom-6 sm:left-6 sm:right-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
              {fmt(t.home.showcase.ref, { reference })}
              {current.caption ? (
                <span className="font-normal text-ivory-soft/80"> · {current.caption}</span>
              ) : null}
            </p>
            <p className="mt-0.5 text-xs text-ivory-soft">
              {caseMaterial} · {bracelet}
            </p>
          </div>
          <div className="text-right">
            <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-ivory">
              {condition}
            </span>
            <span className="block text-[10px] uppercase tracking-[0.16em] text-ivory-soft/75">
              {fmt(t.home.showcase.cardDated, { date: cardDate })}
            </span>
          </div>
        </div>

        {/* Synchronized gold progress segments (Audemars Piguet / Vacheron style) */}
        {count > 1 && (
          <div
            className="mt-3.5 grid gap-2"
            style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
            role="tablist"
            aria-label={t.home.showcase.slidesLabel}
          >
            {slides.map((slide, idx) => {
              const isCurrent = idx === active;
              const isPast = idx < active;
              return (
                <button
                  key={`seg-${slide.url}-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={fmt(t.home.showcase.viewAngle, { n: idx + 1, caption: slide.caption || title })}
                  onClick={() => setActive(idx)}
                  className="group py-1.5 text-left"
                >
                  <span className="relative block h-[2px] w-full overflow-hidden bg-black/15">
                    {isPast && <span className="absolute inset-0 bg-gold/75" />}
                    {isCurrent && (
                      <span
                        key={`prog-${active}-${paused ? "p" : "r"}`}
                        style={{ ["--slide-duration" as string]: `${SLIDE_DURATION_MS}ms` }}
                        className={`absolute inset-0 bg-gold ${
                          isAutoPlaying
                            ? "hero-progress-fill"
                            : paused
                            ? "hero-progress-fill hero-progress-paused"
                            : ""
                        }`}
                      />
                    )}
                  </span>
                  <span
                    className={`mt-1 block text-[9px] font-semibold tracking-[0.2em] tabular-nums transition-colors ${
                      isCurrent ? "text-gold" : "text-ivory-soft/55 group-hover:text-ivory"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
