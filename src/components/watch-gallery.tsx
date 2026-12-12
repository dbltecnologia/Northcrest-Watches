"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn, Camera } from "lucide-react";
import type { WatchImage } from "@/lib/types";

const SWIPE_THRESHOLD_PX = 40;

export function WatchGallery({
  images,
  title,
}: {
  images: WatchImage[];
  title: string;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const count = images.length;
  const current = images[activeIdx] ?? images[0];

  const showPrev = useCallback(() => {
    setActiveIdx((i) => (i - 1 + count) % count);
  }, [count]);
  const showNext = useCallback(() => {
    setActiveIdx((i) => (i + 1) % count);
  }, [count]);

  function closeLightbox() {
    setLightboxOpen(false);
    triggerRef.current?.focus();
  }

  useEffect(() => {
    if (!lightboxOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setLightboxOpen(false);
        triggerRef.current?.focus();
      } else if (e.key === "ArrowLeft") showPrev();
      else if (e.key === "ArrowRight") showNext();
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, showPrev, showNext]);

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }
  function onTouchEnd(e: React.TouchEvent) {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start === null || count < 2) return;
    const delta = (e.changedTouches[0]?.clientX ?? start) - start;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
    if (delta < 0) showNext();
    else showPrev();
  }

  if (count === 0) {
    return (
      <figure className="overflow-hidden border border-white/15 bg-obsidian-light">
        <div className="flex aspect-square w-full flex-col items-center justify-center gap-4 bg-[radial-gradient(circle_at_center,#1a2b34_0%,#111c22_70%)] px-6 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/40">
            <Camera className="h-7 w-7 text-gold/80" aria-hidden="true" />
          </span>
          <p className="font-serif text-xl text-ivory sm:text-2xl">Photos coming soon</p>
          <p className="max-w-xs text-xs uppercase tracking-[0.16em] text-ivory-soft">
            Contact our concierge for a private viewing or additional images.
          </p>
        </div>
        <figcaption className="border-t border-white/10 px-4 py-3 text-sm text-ivory-soft">
          {title}
        </figcaption>
      </figure>
    );
  }

  return (
    <div>
      <figure className="overflow-hidden border border-white/15 bg-obsidian-light">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setLightboxOpen(true)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          aria-label={`Enlarge photo: ${current.caption || title}`}
          className="group relative block aspect-square w-full cursor-zoom-in bg-[#111c22]"
        >
          <img
            src={current.url}
            alt={current.caption || title}
            fetchPriority="high"
            className="h-full w-full object-contain"
          />
          <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 border border-white/20 bg-obsidian/80 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.14em] text-ivory-soft backdrop-blur-sm transition-colors group-hover:text-gold">
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            Zoom
          </span>
          {count > 1 && (
            <span className="pointer-events-none absolute left-3 top-3 border border-white/15 bg-obsidian/70 px-2 py-1 text-[11px] tracking-[0.12em] text-ivory-soft">
              {activeIdx + 1} / {count}
            </span>
          )}
        </button>
        <figcaption
          aria-live="polite"
          className="border-t border-white/10 px-4 py-3 text-sm text-ivory-soft"
        >
          {current.caption}
        </figcaption>
      </figure>

      {count > 1 && (
        <div
          className="mt-3 grid grid-cols-4 gap-2 sm:max-w-md sm:gap-2.5"
          aria-label="Product gallery"
        >
          {images.map((img, idx) => {
            const selected = idx === activeIdx;
            return (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                aria-pressed={selected}
                aria-label={`Show ${img.caption || `photo ${idx + 1}`}`}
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

      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} — photo ${activeIdx + 1} of ${count}`}
          className="fixed inset-0 z-50 flex flex-col bg-black/95"
          onClick={closeLightbox}
        >
          <div className="flex items-center justify-between gap-3 px-4 py-3 text-ivory-soft sm:px-6">
            <span className="text-xs uppercase tracking-[0.16em]">
              {activeIdx + 1} / {count}
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeLightbox}
              aria-label="Close zoom"
              className="inline-flex h-11 w-11 items-center justify-center border border-white/20 text-ivory transition-colors hover:border-gold hover:text-gold"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <img
              src={current.url}
              alt={current.caption || title}
              onClick={(e) => e.stopPropagation()}
              className="max-h-full max-w-full select-none object-contain"
              draggable={false}
            />

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showPrev();
                  }}
                  aria-label="Previous photo"
                  className="absolute left-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-obsidian/70 text-ivory transition-colors hover:border-gold hover:text-gold sm:left-4"
                >
                  <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showNext();
                  }}
                  aria-label="Next photo"
                  className="absolute right-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-obsidian/70 text-ivory transition-colors hover:border-gold hover:text-gold sm:right-4"
                >
                  <ChevronRight className="h-6 w-6" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {current.caption && (
            <p className="px-4 py-4 text-center text-sm text-ivory-soft sm:px-6">
              {current.caption}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
