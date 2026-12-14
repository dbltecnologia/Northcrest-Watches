"use client";

import { useEffect } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { fmt } from "@/i18n/config";
import { useMessages } from "@/i18n/provider";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useMessages();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 py-20 text-center sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
          {t.chrome.error.eyebrow}
        </p>
        <h1 className="mt-4 font-serif text-4xl leading-tight text-ivory sm:text-5xl">
          {t.chrome.error.title}
        </h1>
        <div className="mx-auto mt-6 h-px w-16 bg-gold/60" aria-hidden="true" />
        <p className="mt-6 max-w-xl text-sm leading-relaxed text-ivory-soft sm:text-base">
          {t.chrome.error.body}
        </p>
        <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[48px] items-center justify-center bg-gold px-7 text-sm font-bold uppercase tracking-[0.14em] text-obsidian transition-colors hover:bg-gold-bright"
          >
            {t.chrome.error.tryAgain}
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[48px] items-center justify-center border border-black/25 px-7 text-sm font-semibold uppercase tracking-[0.14em] text-ivory transition-colors hover:border-gold hover:text-gold"
          >
            {t.chrome.error.returnHome}
          </Link>
        </div>
        {error.digest && (
          <p className="mt-8 text-[11px] tracking-[0.12em] text-ivory-soft/60">
            {fmt(t.chrome.error.reference, { digest: error.digest })}
          </p>
        )}
      </main>
    </div>
  );
}
