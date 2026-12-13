import Link from "next/link";
import { Mail, Phone, MessageCircle, Instagram, ArrowUpRight } from "lucide-react";
import type { StoreSettings } from "@/lib/types";
import { buildInstagramUrl, buildWhatsappUrl } from "@/lib/format";
import { BrandMark } from "./site-header";

export function SiteFooter({ settings }: { settings: StoreSettings }) {
  const waUrl = buildWhatsappUrl(settings.whatsapp);
  const igUrl = buildInstagramUrl(settings.instagramHandle);

  return (
    <footer className="relative border-t border-white/10 bg-obsidian-deep text-ivory-soft">
      <div className="boutique-hairline h-px w-full" aria-hidden="true" />

      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link
              href="/"
              className="group inline-flex items-center gap-2.5 font-serif text-xl font-medium tracking-[0.2em] text-ivory"
            >
              <BrandMark className="h-5 w-5" />
              <span>
                NORTHCREST <span className="text-gold">WATCHES</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-ivory-soft/90">
              Curated luxury timepieces for discerning collectors across the United States.
              Every acquisition undergoes individual verification prior to insured dispatch.
            </p>

            <div className="mt-6 border-l border-gold/45 pl-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                {settings.legalEntity}
              </p>
              <p className="mt-1 text-xs text-ivory-soft/75">{settings.legalAddress}</p>
            </div>
          </div>

          <div className="md:col-span-8">
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-gold/65" aria-hidden="true" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                Official Concierge Channels
              </p>
            </div>

            <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="group border border-white/10 bg-obsidian-light/80 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/45 hover:shadow-gold-soft">
                <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.16em] text-gold">
                  <span className="inline-flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    Email
                  </span>
                  {settings.email && (
                    <ArrowUpRight
                      className="h-3.5 w-3.5 opacity-55 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  )}
                </div>
                {settings.email ? (
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-2.5 block break-all text-sm text-ivory transition-colors hover:text-gold"
                  >
                    {settings.email}
                  </a>
                ) : (
                  <span className="mt-2.5 block text-xs italic text-ivory-soft/65">
                    Pending setup
                  </span>
                )}
              </div>

              <div className="group border border-white/10 bg-obsidian-light/80 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/45 hover:shadow-gold-soft">
                <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.16em] text-gold">
                  <span className="inline-flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    Phone
                  </span>
                  {settings.phone && (
                    <ArrowUpRight
                      className="h-3.5 w-3.5 opacity-55 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  )}
                </div>
                {settings.phone ? (
                  <a
                    href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                    className="mt-2.5 block text-sm text-ivory transition-colors hover:text-gold"
                  >
                    {settings.phone}
                  </a>
                ) : (
                  <span className="mt-2.5 block text-xs italic text-ivory-soft/65">
                    Pending setup
                  </span>
                )}
              </div>

              <div className="group border border-white/10 bg-obsidian-light/80 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/45 hover:shadow-gold-soft">
                <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.16em] text-gold">
                  <span className="inline-flex items-center gap-2">
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    WhatsApp
                  </span>
                  {waUrl && (
                    <ArrowUpRight
                      className="h-3.5 w-3.5 opacity-55 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  )}
                </div>
                {waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2.5 block text-sm text-ivory transition-colors hover:text-gold"
                  >
                    Message Concierge
                  </a>
                ) : (
                  <span className="mt-2.5 block text-xs italic text-ivory-soft/65">
                    Pending setup
                  </span>
                )}
              </div>

              <div className="group border border-white/10 bg-obsidian-light/80 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/45 hover:shadow-gold-soft">
                <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.16em] text-gold">
                  <span className="inline-flex items-center gap-2">
                    <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                    Instagram
                  </span>
                  {igUrl && (
                    <ArrowUpRight
                      className="h-3.5 w-3.5 opacity-55 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  )}
                </div>
                {igUrl ? (
                  <a
                    href={igUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2.5 block text-sm text-ivory transition-colors hover:text-gold"
                  >
                    @{settings.instagramHandle.replace(/^@/, "")}
                  </a>
                ) : (
                  <span className="mt-2.5 block text-xs italic text-ivory-soft/65">
                    Pending setup
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-ivory-soft/70">
          <span>
            © {new Date().getFullYear()} {settings.legalEntity}. All rights reserved.
          </span>
          <div className="flex items-center gap-6 text-[11px] uppercase tracking-[0.16em]">
            <Link href="/#collection" className="transition-colors hover:text-gold">
              Collection
            </Link>
            <Link href="/#process" className="transition-colors hover:text-gold">
              Acquisition
            </Link>
            <Link href="/contact" className="transition-colors hover:text-gold">
              Concierge
            </Link>
          </div>
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-ivory-soft/50">
          Independent luxury watch dealer. Northcrest Watches ({settings.legalEntity}) is not
          affiliated with or an authorized dealer of Rolex S.A. or any other watchmaker featured.
        </p>
      </div>
    </footer>
  );
}
