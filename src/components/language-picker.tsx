"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Globe } from "lucide-react";
import { LOCALES, LOCALE_COOKIE, LOCALE_LABELS, type Locale } from "@/i18n/config";
import { useLocale, useMessages } from "@/i18n/provider";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/**
 * The language is detected from the browser on the first visit; this menu lets the
 * visitor override it. `fullWidth` is the variant used inside the mobile drawer.
 */
export function LanguagePicker({ fullWidth = false }: { fullWidth?: boolean }) {
  const router = useRouter();
  const locale = useLocale();
  const t = useMessages();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function choose(next: Locale) {
    setOpen(false);
    if (next === locale) return;
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
    router.refresh();
  }

  return (
    <div ref={rootRef} className={`relative ${fullWidth ? "w-full" : ""}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t.chrome.selectLanguage}
        className={`inline-flex min-h-[40px] items-center gap-2 border border-black/15 px-3 text-[11px] font-medium normal-case tracking-[0.06em] text-ivory-soft transition-colors hover:border-gold/70 hover:text-ivory ${
          fullWidth ? "w-full justify-between py-3 text-sm" : ""
        } ${open ? "border-gold/70 text-ivory" : ""}`}
      >
        <span className="inline-flex items-center gap-2">
          <Globe className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          <span lang={locale}>{LOCALE_LABELS[locale]}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-gold transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t.chrome.selectLanguage}
          className={`absolute end-0 top-[calc(100%+8px)] z-50 min-w-[168px] border border-gold/45 bg-obsidian-deep p-1 shadow-[0_18px_40px_rgba(0,0,0,0.16)] ${
            fullWidth ? "w-full" : ""
          }`}
        >
          {LOCALES.map((code) => {
            const selected = code === locale;
            return (
              <button
                key={code}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                lang={code}
                onClick={() => choose(code)}
                className={`flex w-full items-center justify-between gap-4 px-3 py-2.5 text-start text-[13px] normal-case tracking-normal transition-colors hover:bg-black/[0.06] hover:text-gold ${
                  selected ? "text-gold" : "text-ivory"
                }`}
              >
                {LOCALE_LABELS[code]}
                {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
