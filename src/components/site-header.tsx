import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/15 bg-obsidian/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="font-serif text-base tracking-[0.18em] text-ivory transition-opacity hover:opacity-90 sm:text-lg"
        >
          NORTHCREST <span className="text-gold">WATCHES</span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-6 text-sm text-ivory-soft">
          <Link href="/#collection" className="transition-colors hover:text-gold">
            The Collection
          </Link>
          <Link href="/contact" className="transition-colors hover:text-gold">
            Contact Us
          </Link>
          <Link
            href="/admin"
            className="rounded border border-white/15 px-3 py-1.5 text-xs uppercase tracking-[0.14em] text-ivory-soft transition-colors hover:border-gold hover:text-gold"
          >
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
