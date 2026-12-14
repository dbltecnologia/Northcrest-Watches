"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { useMessages } from "@/i18n/provider";

const MAISONS = [
  "Rolex",
  "Patek Philippe",
  "Audemars Piguet",
  "Vacheron Constantin",
  "Richard Mille",
  "A. Lange & Söhne",
  "Cartier",
  "Omega",
];

export function HorologyMarquee() {
  const t = useMessages();
  const [paused, setPaused] = useState(false);

  return (
    <section
      aria-label={t.home.marquee.label}
      className="relative overflow-hidden border-y border-black/10 bg-obsidian-deep/95 py-4"
    >
      {/* Left/right subtle fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-obsidian-deep to-transparent sm:w-24"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-obsidian-deep via-obsidian-deep/85 to-transparent sm:w-32"
      />

      <div
        className={`horology-marquee-track flex w-max items-center gap-10 ${
          paused ? "horology-marquee-paused" : ""
        }`}
      >
        {[0, 1].map((dup) => (
          <div
            key={dup}
            aria-hidden={dup === 1}
            className="flex shrink-0 items-center gap-10 pr-10"
          >
            {[...MAISONS, t.home.marquee.sourcing].map((name) => (
              <span
                key={`${dup}-${name}`}
                className="inline-flex items-center gap-10 whitespace-nowrap"
              >
                <span className="font-serif text-lg tracking-[0.18em] text-ivory/80 sm:text-xl">
                  {name}
                </span>
                <span className="h-1 w-1 rotate-45 bg-gold/65" aria-hidden="true" />
              </span>
            ))}
          </div>
        ))}
      </div>

      {/* Discreet Pause/Play button (WCAG 2.2.2) */}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? t.home.marquee.resume : t.home.marquee.pause}
        className="absolute right-3 top-1/2 z-20 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center border border-black/15 bg-obsidian/90 text-ivory-soft backdrop-blur-sm transition-colors hover:border-gold hover:text-gold sm:right-5"
      >
        {paused ? (
          <Play className="h-3 w-3" aria-hidden="true" />
        ) : (
          <Pause className="h-3 w-3" aria-hidden="true" />
        )}
      </button>
    </section>
  );
}
