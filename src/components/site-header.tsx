"use client";

import Link from "next/link";
import { Compass, MessageCircle, Watch } from "lucide-react";
import { useMessages } from "@/i18n/provider";
import { LanguagePicker } from "./language-picker";
import { MobileMenu } from "./mobile-menu";

export function BrandMark({ className = "h-5 w-5 sm:h-[22px] sm:w-[22px]" }: { className?: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 text-gold ${className}`}
    >
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      <path
        d="M12 5.2L13.5 10.5L18.8 12L13.5 13.5L12 18.8L10.5 13.5L5.2 12L10.5 10.5L12 5.2Z"
        stroke="currentColor"
        strokeWidth="1.15"
        className="origin-center transition-transform duration-700 ease-out group-hover:rotate-45"
      />
      <circle cx="12" cy="12" r="1.25" fill="currentColor" />
    </svg>
  );
}

const NAV_LINK =
  "inline-flex min-h-[44px] items-center border-b border-transparent transition-colors hover:border-ivory hover:text-ivory";
const ICON_LINK =
  "hidden min-w-[52px] flex-col items-center gap-1 text-[10px] text-ivory-soft transition-colors hover:text-ivory sm:inline-flex";

/**
 * Storefront header: black announcement bar, white row with the centred wordmark, and a nav row.
 * `announcement` replaces the default assurance messages in the black bar (the home page puts the watch ticker there).
 */
export function SiteHeader({ announcement }: { announcement?: React.ReactNode }) {
  const t = useMessages();
  return (
    <>
      {/* Requested by the client: nobody should take the site for an open shop yet */}
      <div role="status" className="bg-[#f5c400] px-4 py-3 text-center text-[#141414]">
        <p className="text-lg font-extrabold uppercase leading-tight tracking-[0.12em] sm:text-2xl">
          {t.chrome.construction.title}
        </p>
        <p className="mt-0.5 text-xs font-medium sm:text-sm">{t.chrome.construction.note}</p>
      </div>
      {announcement ?? (
        <div className="bg-[#141414] text-[11px] tracking-[0.08em] text-white/80">
          <div className="mx-auto flex min-h-[34px] max-w-7xl items-center justify-center gap-4 px-4 text-center">
            <span>{t.chrome.assurance.fullSets}</span>
            <span className="text-white/35" aria-hidden="true">·</span>
            <span>{t.chrome.assurance.insuredDelivery}</span>
            <span className="hidden text-white/35 md:inline" aria-hidden="true">·</span>
            <span className="hidden md:inline">{t.chrome.assurance.wireReview}</span>
            <span className="hidden text-white/35 lg:inline" aria-hidden="true">·</span>
            <span className="hidden lg:inline">{t.chrome.assurance.boutique}</span>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-black/10 bg-obsidian/95 backdrop-blur-md">
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-3 sm:px-8 lg:px-10">
          <div className="flex items-center">
            <div className="hidden sm:block">
              <LanguagePicker />
            </div>
          </div>

          <Link
            href="/"
            className="flex min-h-[44px] flex-col items-center justify-center whitespace-nowrap text-center transition-opacity hover:opacity-80"
          >
            <span className="text-[15px] font-medium leading-none tracking-[0.3em] text-ivory min-[400px]:text-lg sm:text-2xl">
              NORTHCREST
            </span>
            <span className="mt-1.5 text-[9px] font-medium leading-none tracking-[0.42em] text-ivory-soft sm:text-[10px]">
              — WATCHES —
            </span>
          </Link>

          <nav aria-label={t.chrome.nav.conciergeLabel} className="flex items-center justify-end gap-1 sm:gap-3">
            <Link href="/#collection" className={ICON_LINK}>
              <Watch className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              {t.chrome.nav.collection}
            </Link>
            <Link href="/contact" className={ICON_LINK}>
              <Compass className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              {t.chrome.nav.privateSourcing}
            </Link>
            <Link href="/contact" className={ICON_LINK}>
              <MessageCircle className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              {t.chrome.nav.concierge}
            </Link>
            <MobileMenu />
          </nav>
        </div>

        <nav
          aria-label={t.chrome.nav.primaryLabel}
          className="hidden border-t border-black/[0.07] bg-obsidian-deep lg:block"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-10 px-6 text-[13px] tracking-[0.08em] text-ivory-soft">
            <Link href="/#collection" className={NAV_LINK}>{t.chrome.nav.collection}</Link>
            <Link href="/#spotlight" className={NAV_LINK}>{t.chrome.nav.dossier}</Link>
            <Link href="/#process" className={NAV_LINK}>{t.chrome.nav.acquisition}</Link>
            <Link href="/contact" className={NAV_LINK}>{t.chrome.nav.privateSourcing}</Link>
            <Link href="/contact" className={`${NAV_LINK} font-semibold text-gold`}>{t.chrome.nav.concierge}</Link>
          </div>
        </nav>
      </header>
    </>
  );
}
