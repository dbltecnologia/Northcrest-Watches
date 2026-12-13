import Link from "next/link";

function BrandMark() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-5 w-5 shrink-0 text-gold sm:h-[22px] sm:w-[22px]"
    >
      <rect x="2" y="2" width="20" height="20" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      <path
        d="M12 5.2L13.5 10.5L18.8 12L13.5 13.5L12 18.8L10.5 13.5L5.2 12L10.5 10.5L12 5.2Z"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 border-t border-t-gold/25 bg-obsidian/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-8 sm:py-3.5 lg:px-12">
        <Link
          href="/"
          className="group flex min-h-[40px] shrink-0 items-center gap-2.5 whitespace-nowrap transition-opacity hover:opacity-95"
        >
          <BrandMark />
          <span className="font-serif text-[14px] font-medium tracking-[0.14em] text-ivory min-[400px]:text-base sm:text-xl sm:tracking-[0.2em]">
            NORTHCREST&nbsp;<span className="text-gold">WATCHES</span>
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="flex shrink-0 items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-ivory-soft sm:gap-7 sm:text-xs sm:tracking-[0.18em]"
        >
          <Link
            href="/#collection"
            className="inline-flex min-h-[40px] items-center whitespace-nowrap border-b border-transparent px-1.5 transition-colors hover:border-gold/70 hover:text-ivory sm:px-1"
          >
            Collection
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-[40px] items-center whitespace-nowrap border-b border-transparent px-1.5 transition-colors hover:border-gold/70 hover:text-ivory sm:px-1"
          >
            Concierge
          </Link>
        </nav>
      </div>
    </header>
  );
}
