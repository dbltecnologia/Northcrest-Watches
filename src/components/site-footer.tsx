import Link from "next/link";
import { Mail, Phone, MessageCircle, Instagram } from "lucide-react";
import type { StoreSettings } from "@/lib/types";
import { buildInstagramUrl, buildWhatsappUrl } from "@/lib/format";

export function SiteFooter({ settings }: { settings: StoreSettings }) {
  const waUrl = buildWhatsappUrl(settings.whatsapp);
  const igUrl = buildInstagramUrl(settings.instagramHandle);

  return (
    <footer className="border-t border-white/15 bg-[#081014] text-ivory-soft">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link href="/" className="font-serif text-lg tracking-[0.18em] text-ivory">
              NORTHCREST <span className="text-gold">WATCHES</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-ivory-soft">
              Curated luxury timepieces for collectors across the United States.
              Every high-value order is individually verified prior to insured dispatch.
            </p>
            <p className="mt-4 text-xs uppercase tracking-[0.14em] text-gold/90">
              {settings.legalEntity}
            </p>
            <p className="mt-1 text-xs text-ivory-soft/80">{settings.legalAddress}</p>
          </div>

          <div className="md:col-span-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Official Contact Channels
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="border border-white/15 bg-obsidian-light p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-gold">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Email</span>
                </div>
                {settings.email ? (
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-2 block break-all text-sm text-ivory hover:text-gold"
                  >
                    {settings.email}
                  </a>
                ) : (
                  <span className="mt-2 block text-xs text-ivory-soft/75">Pending setup</span>
                )}
              </div>

              <div className="border border-white/15 bg-obsidian-light p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-gold">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Phone</span>
                </div>
                {settings.phone ? (
                  <a
                    href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                    className="mt-2 block text-sm text-ivory hover:text-gold"
                  >
                    {settings.phone}
                  </a>
                ) : (
                  <span className="mt-2 block text-xs text-ivory-soft/75">Pending setup</span>
                )}
              </div>

              <div className="border border-white/15 bg-obsidian-light p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-gold">
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>WhatsApp</span>
                </div>
                {waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 block text-sm text-ivory hover:text-gold"
                  >
                    Message Concierge
                  </a>
                ) : (
                  <span className="mt-2 block text-xs text-ivory-soft/75">Pending setup</span>
                )}
              </div>

              <div className="border border-white/15 bg-obsidian-light p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-gold">
                  <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Instagram Direct</span>
                </div>
                {igUrl ? (
                  <a
                    href={igUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 block text-sm text-ivory hover:text-gold"
                  >
                    @{settings.instagramHandle.replace(/^@/, "")}
                  </a>
                ) : (
                  <span className="mt-2 block text-xs text-ivory-soft/75">Pending setup</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-ivory-soft/70">
          <span>
            © {new Date().getFullYear()} {settings.legalEntity}. All rights reserved.
          </span>
          <div className="flex gap-5">
            <Link href="/contact" className="hover:text-gold">
              Contact Us
            </Link>
          </div>
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-ivory-soft/55">
          Northcrest Trading LLC is an independent dealer and is not affiliated with Rolex SA or
          any watch manufacturer.
        </p>
      </div>
    </footer>
  );
}
