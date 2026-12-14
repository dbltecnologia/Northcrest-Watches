"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut, Camera, Eye } from "lucide-react";
import type { WatchImage } from "@/lib/types";
import { fmt } from "@/i18n/config";
import { useMessages } from "@/i18n/provider";

const SWIPE_THRESHOLD_PX = 40;
const LOUPE_SIZE = 156;
const LOUPE_ZOOM = 2.25;

export function WatchGallery({
  images,
  title,
}: {
  images: WatchImage[];
  title: string;
}) {
  const t = useMessages().watch.gallery;
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const [loupeEnabled, setLoupeEnabled] = useState(true);
  const [loupe, setLoupe] = useState<{
    visible: boolean;
    x: number;
    y: number;
    width: number;
    height: number;
  }>({ visible: false, x: 0, y: 0, width: 0, height: 0 });

  const touchStartX = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLButtonElement>(null);

  const count = images.length;
  const current = images[activeIdx] ?? images[0];

  const showPrev = useCallback(() => {
    setLightboxZoomed(false);
    setActiveIdx((i) => (i - 1 + count) % count);
  }, [count]);

  const showNext = useCallback(() => {
    setLightboxZoomed(false);
    setActiveIdx((i) => (i + 1) % count);
  }, [count]);

  function closeLightbox() {
    setLightboxOpen(false);
    setLightboxZoomed(false);
    triggerRef.current?.focus();
  }

  useEffect(() => {
    if (!lightboxOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setLightboxOpen(false);
        setLightboxZoomed(false);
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

  function onStagePointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (!loupeEnabled || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setLoupe({ visible: true, x, y, width: rect.width, height: rect.height });
  }

  function onStagePointerLeave() {
    setLoupe((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  }

  if (count === 0) {
    return (
      <figure className="overflow-hidden border border-black/15 bg-obsidian-light shadow-boutique">
        <div className="flex aspect-square w-full flex-col items-center justify-center gap-4 bg-[radial-gradient(circle_at_center,#ffffff_0%,#f3f0ea_72%)] px-6 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-obsidian/40">
            <Camera className="h-7 w-7 text-gold/85" aria-hidden="true" />
          </span>
          <p className="font-serif text-2xl text-ivory sm:text-3xl">{t.emptyTitle}</p>
          <p className="max-w-xs text-xs uppercase tracking-[0.18em] text-ivory-soft">
            {t.emptyBody}
          </p>
        </div>
        <figcaption className="border-t border-black/10 px-4 py-3 text-xs uppercase tracking-[0.14em] text-ivory-soft">
          {title}
        </figcaption>
      </figure>
    );
  }

  const counterText = `${String(activeIdx + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;

  return (
    <div>
      <figure className="relative overflow-hidden border border-black/15 bg-obsidian-light shadow-boutique">
        {/* Subtle horological corner brackets (top corners only so bottom controls never collide) */}
        <span aria-hidden="true" className="pointer-events-none absolute left-2.5 top-2.5 z-20 h-3 w-3 border-l border-t border-gold/55" />
        <span aria-hidden="true" className="pointer-events-none absolute right-2.5 top-2.5 z-20 h-3 w-3 border-r border-t border-gold/55" />

        <div className="relative bg-[radial-gradient(circle_at_50%_42%,#ffffff_0%,#f3f0ea_74%)]">
          <button
            ref={(node) => {
              triggerRef.current = node;
              stageRef.current = node;
            }}
            type="button"
            onClick={() => setLightboxOpen(true)}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            onPointerMove={onStagePointerMove}
            onPointerLeave={onStagePointerLeave}
            aria-label={fmt(t.enlarge, { caption: current.caption || title })}
            className="group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden sm:aspect-square"
          >
            <img
              key={current.url}
              src={current.url}
              alt={current.caption || title}
              fetchPriority="high"
              className="gallery-image-fade h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />

            {/* Precision Watchmaker Loupe (desktop hover only, decorative zoom) */}
            {loupeEnabled && loupe.visible && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute hidden overflow-hidden rounded-full border border-gold/80 bg-[#f3f0ea] shadow-[0_14px_38px_rgba(0,0,0,0.16),inset_0_0_0_1px_rgba(255,255,255,0.2)] sm:block"
                style={{
                  width: LOUPE_SIZE,
                  height: LOUPE_SIZE,
                  left: loupe.x - LOUPE_SIZE / 2,
                  top: loupe.y - LOUPE_SIZE / 2,
                }}
              >
                {/* Same photo, same crop as the stage, scaled up and centred on the pointer */}
                <img
                  src={current.url}
                  alt=""
                  className="absolute max-w-none object-cover"
                  style={{
                    width: loupe.width * LOUPE_ZOOM,
                    height: loupe.height * LOUPE_ZOOM,
                    left: LOUPE_SIZE / 2 - loupe.x * LOUPE_ZOOM,
                    top: LOUPE_SIZE / 2 - loupe.y * LOUPE_ZOOM,
                  }}
                />
              </span>
            )}

            <span className="pointer-events-none absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 border border-black/20 bg-obsidian/85 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-soft backdrop-blur-sm transition-colors group-hover:border-gold/70 group-hover:text-gold">
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              {t.fullInspect}
            </span>
          </button>

          {/* Desktop loupe toggle */}
          <button
            type="button"
            onClick={() => {
              setLoupeEnabled((v) => !v);
              setLoupe((prev) => ({ ...prev, visible: false }));
            }}
            aria-pressed={loupeEnabled}
            className={`absolute left-3.5 top-3.5 z-20 hidden items-center gap-1.5 border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur-sm transition-colors sm:inline-flex ${
              loupeEnabled
                ? "border-gold/55 bg-obsidian/85 text-gold"
                : "border-black/15 bg-obsidian/70 text-ivory-soft hover:border-black/35 hover:text-ivory"
            }`}
          >
            <Eye className="h-3 w-3" aria-hidden="true" />
            {fmt(t.loupe, { state: loupeEnabled ? "2.2×" : t.loupeOff })}
          </button>

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={showPrev}
                aria-label={t.previous}
                className="absolute left-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center border border-black/15 bg-obsidian/80 text-ivory backdrop-blur-sm transition-all hover:border-gold hover:text-gold active:scale-95 sm:inline-flex"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={showNext}
                aria-label={t.next}
                className="absolute right-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center border border-black/15 bg-obsidian/80 text-ivory backdrop-blur-sm transition-all hover:border-gold hover:text-gold active:scale-95 sm:inline-flex"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        <figcaption
          aria-live="polite"
          className="flex items-center justify-between gap-4 border-t border-black/10 bg-obsidian-deep/80 px-4 py-3 text-xs sm:px-5"
        >
          <span className="text-ivory-soft">{current.caption}</span>
          {count > 1 && (
            <span className="shrink-0 font-medium tracking-[0.18em] text-gold tabular-nums">
              {counterText}
            </span>
          )}
        </figcaption>
      </figure>

      {count > 1 && (
        <div
          className="mt-3.5 grid grid-cols-4 gap-2.5 sm:max-w-md"
          aria-label={t.thumbnails}
        >
          {images.map((img, idx) => {
            const selected = idx === activeIdx;
            return (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                aria-pressed={selected}
                aria-label={fmt(t.show, { caption: img.caption || fmt(t.photoN, { n: idx + 1 }) })}
                onClick={() => setActiveIdx(idx)}
                className={`group overflow-hidden border bg-obsidian-light p-1 transition-all duration-300 ${
                  selected
                    ? "border-gold opacity-100 ring-1 ring-gold/60"
                    : "border-black/15 opacity-60 hover:border-gold/45 hover:opacity-100"
                }`}
              >
                <img
                  src={img.url}
                  alt=""
                  loading="lazy"
                  className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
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
          aria-label={fmt(t.dialog, { title, n: activeIdx + 1, total: count })}
          className="fixed inset-0 z-50 flex flex-col bg-[#ffffff]/95 backdrop-blur-md"
          onClick={closeLightbox}
        >
          <div className="flex items-center justify-between gap-3 border-b border-black/10 px-4 py-3.5 text-ivory-soft sm:px-8">
            <div className="min-w-0">
              <p className="truncate font-serif text-base text-ivory sm:text-lg">{title}</p>
              <p className="text-[11px] uppercase tracking-[0.18em] text-gold tabular-nums">
                {counterText}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxZoomed((z) => !z);
                }}
                aria-pressed={lightboxZoomed}
                aria-label={lightboxZoomed ? t.resetZoom : t.zoomIn}
                className="inline-flex h-11 items-center gap-1.5 border border-black/20 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory transition-colors hover:border-gold hover:text-gold"
              >
                {lightboxZoomed ? (
                  <>
                    <ZoomOut className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">1×</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">2×</span>
                  </>
                )}
              </button>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeLightbox}
                aria-label={t.closeZoom}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-black/20 text-ivory transition-colors hover:border-gold hover:text-gold"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            className="relative flex min-h-0 flex-1 items-center justify-center overflow-auto px-3 py-4 sm:px-16"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <img
              key={current.url}
              src={current.url}
              alt={current.caption || title}
              onClick={(e) => {
                e.stopPropagation();
                setLightboxZoomed((z) => !z);
              }}
              className={`gallery-image-fade select-none object-contain transition-transform duration-500 ease-out ${
                lightboxZoomed
                  ? "max-h-none max-w-none scale-150 cursor-zoom-out sm:scale-[1.85]"
                  : "max-h-full max-w-full cursor-zoom-in"
              }`}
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
                  aria-label={t.previous}
                  className="fixed left-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-black/20 bg-obsidian/85 text-ivory transition-colors hover:border-gold hover:text-gold sm:left-5"
                >
                  <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showNext();
                  }}
                  aria-label={t.next}
                  className="fixed right-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-black/20 bg-obsidian/85 text-ivory transition-colors hover:border-gold hover:text-gold sm:right-5"
                >
                  <ChevronRight className="h-6 w-6" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          <div
            className="border-t border-black/10 bg-obsidian-deep/90 px-4 py-3.5 sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            {current.caption && (
              <p className="text-center text-xs text-ivory-soft sm:text-sm">{current.caption}</p>
            )}
            {count > 1 && (
              <div className="mt-3 flex justify-center gap-2">
                {images.map((img, idx) => (
                  <button
                    key={`lb-${img.url}-${idx}`}
                    type="button"
                    onClick={() => {
                      setLightboxZoomed(false);
                      setActiveIdx(idx);
                    }}
                    aria-label={fmt(t.viewPhoto, { n: idx + 1 })}
                    className={`h-12 w-12 overflow-hidden border p-0.5 transition-all ${
                      idx === activeIdx
                        ? "border-gold opacity-100"
                        : "border-black/15 opacity-55 hover:opacity-100"
                    }`}
                  >
                    <img src={img.url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
