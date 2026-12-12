"use client";

import { useState } from "react";
import type { WatchImage } from "@/lib/types";

export function WatchGallery({
  images,
  title,
}: {
  images: WatchImage[];
  title: string;
}) {
  const safeImages =
    images.length > 0
      ? images
      : [{ url: "/images/watches/batgirl/batgirl-1.webp", caption: title }];

  const [activeIdx, setActiveIdx] = useState(0);
  const current = safeImages[activeIdx] ?? safeImages[0];

  return (
    <div>
      <figure className="overflow-hidden border border-white/15 bg-obsidian-light">
        <div className="aspect-square w-full bg-[#111c22]">
          <img
            src={current.url}
            alt={current.caption || title}
            fetchPriority="high"
            className="h-full w-full object-contain"
          />
        </div>
        <figcaption
          aria-live="polite"
          className="border-t border-white/10 px-4 py-3 text-sm text-ivory-soft"
        >
          {current.caption}
        </figcaption>
      </figure>

      {safeImages.length > 1 && (
        <div
          className="mt-3 grid grid-cols-4 gap-2.5 sm:max-w-md"
          aria-label="Product gallery"
        >
          {safeImages.map((img, idx) => {
            const selected = idx === activeIdx;
            return (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                aria-pressed={selected}
                aria-label={`Show ${img.caption}`}
                onClick={() => setActiveIdx(idx)}
                className={`overflow-hidden border bg-obsidian-light p-1 transition-colors ${
                  selected
                    ? "border-gold ring-1 ring-gold"
                    : "border-white/15 hover:border-white/40"
                }`}
              >
                <img
                  src={img.url}
                  alt=""
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
