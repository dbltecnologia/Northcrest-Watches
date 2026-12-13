import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/store";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Page Not Found | Northcrest Watches",
  robots: { index: false, follow: false },
};

export default async function NotFound() {
  const settings = await getSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 py-20 text-center sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">Error 404</p>
        <h1 className="mt-4 font-serif text-4xl leading-tight text-ivory sm:text-5xl">
          This timepiece could not be found
        </h1>
        <div className="mx-auto mt-6 h-px w-16 bg-gold/60" aria-hidden="true" />
        <p className="mt-6 max-w-xl text-sm leading-relaxed text-ivory-soft sm:text-base">
          The page you are looking for may have moved, or the piece is no longer listed in our
          collection. Our concierge can help you source a similar reference.
        </p>
        <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/#collection"
            className="btn-gold-sheen inline-flex min-h-[48px] items-center justify-center bg-gold px-7 text-xs font-bold uppercase tracking-[0.18em] text-obsidian hover:bg-gold-bright hover:shadow-gold-glow"
          >
            View the Collection
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-[48px] items-center justify-center border border-white/25 px-7 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:border-gold hover:text-gold"
          >
            Contact Concierge
          </Link>
        </div>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
