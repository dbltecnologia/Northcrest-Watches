"use client";

import Link from "next/link";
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

export function SiteHeader() {
  const t = useMessages();
  return (
    // On sm+ the header sticks at -1.75rem: the assurance strip scrolls away and only the nav stays pinned.
    <header className="sticky top-0 z-40 border-b border-black/10 sm:-top-7 bg-obsidian/95 shadow-[0_12px_32px_-20px_rgba(0,0,0,0.16)] backdrop-blur-md">
      {/* Discreet top boutique assurance bar (Wrist Aficionado / 1916 Co. standard) */}
      <div className="hidden h-7 border-b border-black/[0.07] bg-obsidian-deep/95 text-center text-[10px] font-medium uppercase tracking-[0.22em] text-ivory-soft/80 sm:block">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-center gap-5 px-6">
          <span>{t.chrome.assurance.fullSets}</span>
          <span className="text-gold/50" aria-hidden="true">·</span>
          <span>{t.chrome.assurance.insuredDelivery}</span>
          <span className="text-gold/50" aria-hidden="true">·</span>
          <span>{t.chrome.assurance.wireReview}</span>
          <span className="hidden text-gold/50 md:inline" aria-hidden="true">·</span>
          <span className="hidden md:inline text-gold/90">{t.chrome.assurance.boutique}</span>
        </div>
      </div>

      {/* Main navigation bar — centered Maison wordmark on desktop, crisp single-row on mobile */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-8 sm:py-3.5 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6 lg:px-10 xl:px-12">
        {/* Left desktop links */}
        <nav
          aria-label={t.chrome.nav.primaryLabel}
          className="hidden items-center gap-5 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-soft lg:flex xl:gap-7 xl:tracking-[0.2em]"
        >
          <Link
            href="/#collection"
            className="inline-flex min-h-[40px] items-center border-b border-transparent transition-colors hover:border-gold/80 hover:text-ivory"
          >
            {t.chrome.nav.collection}
          </Link>
          <Link
            href="/#spotlight"
            className="inline-flex min-h-[40px] items-center border-b border-transparent transition-colors hover:border-gold/80 hover:text-ivory"
          >
            {t.chrome.nav.dossier}
          </Link>
          <Link
            href="/#process"
            className="inline-flex min-h-[40px] items-center border-b border-transparent transition-colors hover:border-gold/80 hover:text-ivory"
          >
            {t.chrome.nav.acquisition}
          </Link>
        </nav>

        {/* Centered Maison Wordmark (left-aligned on mobile/tablet) */}
        <Link
          href="/"
          className="group flex min-h-[40px] shrink-0 items-center gap-2.5 whitespace-nowrap transition-opacity hover:opacity-95 lg:justify-center"
        >
          <BrandMark />
          <span className="font-serif text-[14px] font-medium leading-none tracking-[0.14em] text-ivory min-[400px]:text-base sm:text-xl sm:tracking-[0.22em] lg:text-lg lg:tracking-[0.16em] xl:text-xl xl:tracking-[0.22em]">
            NORTHCREST&nbsp;<span className="text-gold">WATCHES</span>
          </span>
        </Link>

        {/* Right links (desktop: Private Sourcing + Concierge; tablet: Collection + Concierge + Menu; mobile <640px: Menu only so 0px overflow) */}
        <nav
          aria-label={t.chrome.nav.conciergeLabel}
          className="flex shrink-0 items-center justify-end gap-2.5 text-[12px] font-medium uppercase tracking-[0.14em] text-ivory-soft sm:gap-5 sm:text-[11px] sm:tracking-[0.2em] lg:gap-5 lg:tracking-[0.16em] xl:gap-7 xl:tracking-[0.2em]"
        >
          <Link
            href="/#collection"
            className="hidden min-h-[40px] items-center whitespace-nowrap border-b border-transparent px-1.5 transition-colors hover:border-gold/80 hover:text-ivory sm:inline-flex lg:hidden"
          >
            {t.chrome.nav.collection}
          </Link>
          <Link
            href="/contact"
            className="hidden min-h-[40px] items-center whitespace-nowrap border-b border-transparent transition-colors hover:border-gold/80 hover:text-ivory xl:inline-flex"
          >
            {t.chrome.nav.privateSourcing}
          </Link>
          <Link
            href="/contact"
            className="hidden min-h-[40px] items-center whitespace-nowrap border border-gold/45 px-4 py-2 text-[11px] text-gold transition-colors hover:border-gold hover:bg-gold/10 hover:text-gold-bright sm:inline-flex"
          >
            {t.chrome.nav.concierge}
          </Link>
          <div className="hidden sm:block">
            <LanguagePicker />
          </div>
          <MobileMenu />
        </nav>
      </div>

      {/* Scroll-driven gold progress hairline (progressive enhancement, compositor-only) */}
      <div
        aria-hidden="true"
        className="scroll-progress-bar pointer-events-none h-[1.5px] w-full bg-gradient-to-r from-gold/40 via-gold to-gold-bright"
      />
    </header>
  );
}
