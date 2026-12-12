import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/15 bg-obsidian/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-8 sm:py-3 lg:px-12">
        <Link
          href="/"
          className="flex min-h-[40px] shrink-0 items-center whitespace-nowrap font-serif text-[12px] tracking-[0.1em] text-ivory transition-opacity hover:opacity-90 min-[400px]:text-sm sm:text-lg sm:tracking-[0.18em]"
        >
          NORTHCREST&nbsp;<span className="text-gold">WATCHES</span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="flex shrink-0 items-center gap-1 text-[13px] text-ivory-soft sm:gap-4 sm:text-sm"
        >
          <Link
            href="/#collection"
            className="inline-flex min-h-[40px] items-center whitespace-nowrap px-1.5 transition-colors hover:text-gold sm:px-2"
          >
            Collection
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-[40px] items-center whitespace-nowrap px-1.5 transition-colors hover:text-gold sm:px-2"
          >
            Contact
          </Link>
        </nav>
      </div>
    </header>
  );
}
