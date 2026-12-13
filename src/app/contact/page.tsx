import { Mail, Phone, MessageCircle, Instagram, ArrowUpRight, Clock } from "lucide-react";
import { getSettings, getWatchBySlug } from "@/lib/store";
import { buildInstagramUrl, buildWhatsappUrl, watchDisplayName } from "@/lib/format";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ContactForm } from "@/components/contact-form";
import { SpotlightCard } from "@/components/spotlight-card";

export const dynamic = "force-dynamic";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ watch?: string }>;
}) {
  const { watch: watchSlug } = await searchParams;
  const [settings, watch] = await Promise.all([
    getSettings(),
    watchSlug ? getWatchBySlug(watchSlug) : Promise.resolve(null),
  ]);

  const waUrl = buildWhatsappUrl(settings.whatsapp, watch ?? undefined);
  const igUrl = buildInstagramUrl(settings.instagramHandle);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <div className="hero-reveal hero-reveal-1 flex items-center gap-3">
          <span className="h-px w-8 bg-gold/80" aria-hidden="true" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
            Private Concierge
          </p>
        </div>

        <h1 className="hero-reveal hero-reveal-2 mt-3 font-serif text-4xl font-normal text-ivory sm:text-5xl lg:text-6xl">
          Contact Us
        </h1>
        <p className="hero-reveal hero-reveal-3 mt-4 max-w-2xl text-sm leading-relaxed text-ivory-soft sm:text-base">
          Connect directly with {settings.storeName} ({settings.legalEntity}) regarding provenance,
          private sourcing, wire transfer verification, or insured U.S. shipping.
        </p>

        <div className="hero-reveal hero-reveal-4 mt-10 grid gap-8 lg:grid-cols-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            <SpotlightCard className="group border border-white/15 bg-obsidian-light/90 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/45">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                <span className="inline-flex items-center gap-2">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Email
                </span>
                {settings.email && (
                  <ArrowUpRight
                    className="h-4 w-4 opacity-60 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                )}
              </div>
              {settings.email ? (
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-2.5 block break-all text-base text-ivory transition-colors hover:text-gold"
                >
                  {settings.email}
                </a>
              ) : (
                <p className="mt-2 text-sm italic text-ivory-soft/75">
                  Official email pending setup.
                </p>
              )}
            </SpotlightCard>

            <SpotlightCard className="group border border-white/15 bg-obsidian-light/90 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/45">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                <span className="inline-flex items-center gap-2">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Phone
                </span>
                {settings.phone && (
                  <ArrowUpRight
                    className="h-4 w-4 opacity-60 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                )}
              </div>
              {settings.phone ? (
                <a
                  href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                  className="mt-2.5 block text-base text-ivory transition-colors hover:text-gold"
                >
                  {settings.phone}
                </a>
              ) : (
                <p className="mt-2 text-sm italic text-ivory-soft/75">
                  Official U.S. phone pending setup.
                </p>
              )}
            </SpotlightCard>

            <SpotlightCard className="group border border-white/15 bg-obsidian-light/90 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/45">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                <span className="inline-flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp
                </span>
                {waUrl && (
                  <ArrowUpRight
                    className="h-4 w-4 opacity-60 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                )}
              </div>
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-gold-sheen mt-3 inline-block bg-gold px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-obsidian hover:bg-gold-bright"
                >
                  Open WhatsApp Chat
                </a>
              ) : (
                <p className="mt-2 text-sm italic text-ivory-soft/75">
                  Official WhatsApp number pending setup.
                </p>
              )}
            </SpotlightCard>

            <SpotlightCard className="group border border-white/15 bg-obsidian-light/90 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/45">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                <span className="inline-flex items-center gap-2">
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                  Instagram Direct
                </span>
                {igUrl && (
                  <ArrowUpRight
                    className="h-4 w-4 opacity-60 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                )}
              </div>
              {igUrl ? (
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2.5 block text-base text-ivory transition-colors hover:text-gold"
                >
                  @{settings.instagramHandle.replace(/^@/, "")}
                </a>
              ) : (
                <p className="mt-2 text-sm italic text-ivory-soft/75">
                  Official Instagram profile pending setup.
                </p>
              )}
            </SpotlightCard>

            <div className="flex items-start gap-3 border border-gold/20 bg-obsidian-deep/75 p-4 text-xs text-ivory-soft sm:col-span-2 lg:col-span-1">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <div>
                <p className="font-semibold uppercase tracking-[0.16em] text-ivory">
                  Concierge Hours (EST)
                </p>
                <p className="mt-1 leading-relaxed text-ivory-soft/85">
                  Private consultations and high-value order reviews are handled directly from
                  Florida by {settings.legalEntity}.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm
              defaultWatchTitle={watch ? watchDisplayName(watch) : undefined}
              defaultWatchReference={watch?.reference}
              turnstileSiteKey={process.env.TURNSTILE_SITE_KEY}
            />
          </div>
        </div>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
