import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** Full-bleed closing invitation before the footer (cinematic photo, film grain, centered copy). */
export function PrivateViewingCta({ imageUrl }: { imageUrl?: string }) {
  return (
    <section
      aria-labelledby="private-viewing-heading"
      className="relative isolate overflow-clip border-t border-white/10"
    >
      {imageUrl && (
        <img
          src={imageUrl}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-center"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(11,20,24,0.72)_0%,rgba(7,14,17,0.94)_70%)]"
      />
      <div aria-hidden="true" className="film-grain pointer-events-none absolute inset-0 -z-10" />

      <div className="mx-auto flex min-h-[520px] max-w-3xl flex-col items-center justify-center px-5 py-20 text-center sm:px-8 lg:min-h-[600px] lg:py-28">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-gold/70" aria-hidden="true" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">
            By Appointment
          </p>
          <span className="h-px w-8 bg-gold/70" aria-hidden="true" />
        </div>
        <h2
          id="private-viewing-heading"
          className="mt-6 font-serif text-4xl font-normal leading-[1.05] text-ivory sm:text-6xl"
        >
          Arrange a <em className="italic text-gold">private viewing</em>
        </h2>
        <p className="mt-5 max-w-[46ch] text-sm leading-relaxed text-ivory-soft sm:text-base">
          Speak with our concierge about a piece in the collection, a reference you are seeking,
          or the details of a high-value acquisition.
        </p>
        <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/contact"
            className="btn-gold-sheen inline-flex min-h-[50px] items-center justify-center bg-gold px-8 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-bright hover:shadow-gold-glow"
          >
            Contact the Concierge
          </Link>
          <Link
            href="/#collection"
            className="group inline-flex min-h-[50px] items-center justify-center gap-2 border border-white/25 bg-obsidian/40 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory backdrop-blur-sm transition-colors hover:border-gold hover:text-gold"
          >
            Explore the Collection
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
