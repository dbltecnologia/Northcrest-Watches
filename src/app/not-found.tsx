import type { Metadata } from "next";
import Link from "next/link";
import { readStore } from "@/lib/store";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getMessages } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages();
  return {
    title: t.chrome.notFound.metaTitle,
    robots: { index: false, follow: false },
  };
}

export default async function NotFound() {
  const t = await getMessages();
  const { settings, watches } = await readStore();
  const featured = watches.find((w) => w.featured) ?? watches[0];
  const backdrop = featured?.images[2]?.url ?? featured?.images[0]?.url;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="relative isolate flex flex-1 overflow-clip">
        {backdrop && (
          <img
            src={backdrop}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 -z-10 h-full w-full object-cover"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(11,20,24,0.78)_0%,rgba(7,14,17,0.95)_70%)]"
        />
        <div aria-hidden="true" className="film-grain pointer-events-none absolute inset-0 -z-10" />
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 py-24 text-center sm:px-8 lg:py-32">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">{t.chrome.notFound.eyebrow}</p>
        <h1 className="mt-4 font-serif text-4xl leading-tight text-ivory sm:text-5xl">
          {t.chrome.notFound.title}
        </h1>
        <div className="mx-auto mt-6 h-px w-16 bg-gold/60" aria-hidden="true" />
        <p className="mt-6 max-w-xl text-sm leading-relaxed text-ivory-soft sm:text-base">
          {t.chrome.notFound.body}
        </p>
        <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/#collection"
            className="btn-gold-sheen inline-flex min-h-[48px] items-center justify-center bg-gold px-7 text-xs font-bold uppercase tracking-[0.18em] text-obsidian hover:bg-gold-bright hover:shadow-gold-glow"
          >
            {t.chrome.notFound.viewCollection}
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-[48px] items-center justify-center border border-white/25 px-7 text-xs font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:border-gold hover:text-gold"
          >
            {t.chrome.notFound.contactConcierge}
          </Link>
        </div>
        </div>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
