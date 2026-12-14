"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";
import { LOCALES, LOCALE_COOKIE, LOCALE_LABELS, type Locale } from "@/i18n/config";
import { useLocale, useMessages } from "@/i18n/provider";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/** Simplified flags (viewBox 36x24), one per language. */
const FLAGS: Record<Locale, React.ReactNode> = {
  en: (
    <>
      <rect width="36" height="24" fill="#fff" />
      <path fill="#b22234" d="M0 0h36v2H0zm0 4h36v2H0zm0 4h36v2H0zm0 4h36v2H0zm0 4h36v2H0zm0 4h36v2H0z" />
      <rect width="16" height="12" fill="#3c3b6e" />
    </>
  ),
  pt: (
    <>
      <rect width="36" height="24" fill="#229e45" />
      <path fill="#ffdf00" d="m18 3 14 9-14 9L4 12z" />
      <circle cx="18" cy="12" r="5" fill="#2453a4" />
    </>
  ),
  es: (
    <>
      <rect width="36" height="24" fill="#c60b1e" />
      <rect y="6" width="36" height="12" fill="#ffc400" />
    </>
  ),
  fr: (
    <>
      <rect width="36" height="24" fill="#fff" />
      <rect width="12" height="24" fill="#0055a4" />
      <rect x="24" width="12" height="24" fill="#ef4135" />
    </>
  ),
  it: (
    <>
      <rect width="36" height="24" fill="#fff" />
      <rect width="12" height="24" fill="#009246" />
      <rect x="24" width="12" height="24" fill="#ce2b37" />
    </>
  ),
  ar: (
    <>
      <rect width="36" height="8" fill="#00732f" />
      <rect y="8" width="36" height="8" fill="#fff" />
      <rect y="16" width="36" height="8" fill="#000" />
      <rect width="9" height="24" fill="#ff0000" />
    </>
  ),
  zh: (
    <>
      <rect width="36" height="24" fill="#de2910" />
      <path fill="#ffde00" d="m7 3.5 1.2 3.6H12L8.9 9.3l1.2 3.6L7 10.7l-3.1 2.2 1.2-3.6L2 7.1h3.8z" />
    </>
  ),
};

function Flag({ locale }: { locale: Locale }) {
  return (
    <svg
      viewBox="0 0 36 24"
      className="h-3.5 w-[21px] shrink-0 rounded-[2px] ring-1 ring-black/15"
      aria-hidden="true"
    >
      {FLAGS[locale]}
    </svg>
  );
}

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
          <Flag locale={locale} />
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
                <span className="inline-flex items-center gap-2.5">
                  <Flag locale={code} />
                  {LOCALE_LABELS[code]}
                </span>
                {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
