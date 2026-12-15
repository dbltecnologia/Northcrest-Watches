import { Mail, Phone, MessageCircle, Instagram, ArrowUpRight, Clock } from "lucide-react";
import { getSettings, getWatchBySlug } from "@/lib/store";
import { buildInstagramUrl, buildWhatsappUrl, priceText, watchDisplayName } from "@/lib/format";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ContactForm } from "@/components/contact-form";
import { INQUIRY_TYPES } from "@/lib/types";
import { SpotlightCard } from "@/components/spotlight-card";
import { fmt } from "@/i18n/config";
import { getLocale, getMessages } from "@/i18n/server";
import { localizeWatch } from "@/i18n/watch-data";

export const dynamic = "force-dynamic";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ watch?: string; type?: string }>;
}) {
  const { watch: watchSlug, type: typeParam } = await searchParams;
  const defaultType = INQUIRY_TYPES.find((v) => v === typeParam?.toUpperCase());
  const [settings, rawWatch, messages, locale] = await Promise.all([
    getSettings(),
    watchSlug ? getWatchBySlug(watchSlug) : Promise.resolve(null),
    getMessages(),
    getLocale(),
  ]);
  const watch = rawWatch && localizeWatch(rawWatch, locale);
  const t = messages.contact;

  // Same wa.me link as buildWhatsappUrl, with the prefilled message in the visitor's language.
  const waBase = buildWhatsappUrl(settings.whatsapp);
  const waUrl =
    waBase &&
    `${waBase.split("?")[0]}?text=${encodeURIComponent(
      watch && watch.priceUsd > 0
        ? fmt(t.cards.whatsappMessageWatch, {
            watch: watchDisplayName(watch),
            reference: watch.reference,
            price: priceText(watch.priceUsd, ""),
          })
        : t.cards.whatsappMessage
    )}`;
  const igUrl = buildInstagramUrl(settings.instagramHandle);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <div className="hero-reveal hero-reveal-1 flex items-center gap-3">
          <span className="h-px w-8 bg-gold/80" aria-hidden="true" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
            {t.eyebrow}
          </p>
        </div>

        <h1 className="hero-reveal hero-reveal-2 mt-3 font-serif text-4xl font-normal text-ivory sm:text-5xl lg:text-6xl">
          {t.title}
        </h1>
        <p className="hero-reveal hero-reveal-3 mt-4 max-w-2xl text-sm leading-relaxed text-ivory-soft sm:text-base">
          {fmt(t.intro, { store: settings.storeName, entity: settings.legalEntity })}
        </p>

        <div className="hero-reveal hero-reveal-4 mt-10 grid gap-8 lg:grid-cols-12">
          <div className="grid content-start gap-4 sm:grid-cols-2 lg:sticky lg:top-32 lg:col-span-5 lg:grid-cols-1 lg:self-start">
            {settings.email && (
              <SpotlightCard className="group border border-black/15 bg-obsidian-light/90 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/45">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                  <span className="inline-flex items-center gap-2">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    {t.cards.email}
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 opacity-60 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </div>
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-2.5 block break-all text-base text-ivory transition-colors hover:text-gold"
                >
                  {settings.email}
                </a>
              </SpotlightCard>
            )}

            {settings.phone && (
              <SpotlightCard className="group border border-black/15 bg-obsidian-light/90 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/45">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                  <span className="inline-flex items-center gap-2">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    {t.cards.phone}
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 opacity-60 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </div>
                <a
                  href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                  className="mt-2.5 block text-base text-ivory transition-colors hover:text-gold"
                >
                  {settings.phone}
                </a>
              </SpotlightCard>
            )}

            {waUrl && (
              <SpotlightCard className="group border border-black/15 bg-obsidian-light/90 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/45">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                  <span className="inline-flex items-center gap-2">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    WhatsApp
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 opacity-60 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </div>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-gold-sheen mt-3 inline-block bg-gold px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-obsidian hover:bg-gold-bright"
                >
                  {t.cards.openWhatsapp}
                </a>
              </SpotlightCard>
            )}

            {igUrl && (
              <SpotlightCard className="group border border-black/15 bg-obsidian-light/90 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/45">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                  <span className="inline-flex items-center gap-2">
                    <Instagram className="h-4 w-4" aria-hidden="true" />
                    Instagram Direct
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 opacity-60 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </div>
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2.5 block text-base text-ivory transition-colors hover:text-gold"
                >
                  @{settings.instagramHandle.replace(/^@/, "")}
                </a>
              </SpotlightCard>
            )}

            <div className="flex items-start gap-3 border border-gold/20 bg-obsidian-deep/75 p-4 text-xs text-ivory-soft sm:col-span-2 lg:col-span-1">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <div>
                <p className="font-semibold uppercase tracking-[0.16em] text-ivory">
                  {t.cards.hoursTitle}
                </p>
                <p className="mt-1 leading-relaxed text-ivory-soft/85">
                  {fmt(t.cards.hoursBody, { entity: settings.legalEntity })}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm
              defaultType={defaultType}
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
