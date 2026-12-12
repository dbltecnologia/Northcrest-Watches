import { Mail, Phone, MessageCircle, Instagram } from "lucide-react";
import { getSettings, getWatchBySlug } from "@/lib/store";
import { buildInstagramUrl, buildWhatsappUrl, watchDisplayName } from "@/lib/format";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ContactForm } from "@/components/contact-form";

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
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Private Concierge
        </p>
        <h1 className="mt-2 font-serif text-4xl text-ivory sm:text-5xl">Contact Us</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ivory-soft sm:text-base">
          Reach {settings.storeName} ({settings.legalEntity}) through any of our official
          channels or send a private inquiry below.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            <div className="border border-white/15 bg-obsidian-light p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Email</span>
              </div>
              {settings.email ? (
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-2 block break-all text-base text-ivory hover:text-gold"
                >
                  {settings.email}
                </a>
              ) : (
                <p className="mt-2 text-sm text-ivory-soft/80">
                  Official email pending setup (configurable in Admin → Settings).
                </p>
              )}
            </div>

            <div className="border border-white/15 bg-obsidian-light p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Phone</span>
              </div>
              {settings.phone ? (
                <a
                  href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                  className="mt-2 block text-base text-ivory hover:text-gold"
                >
                  {settings.phone}
                </a>
              ) : (
                <p className="mt-2 text-sm text-ivory-soft/80">
                  Official U.S. phone pending setup.
                </p>
              )}
            </div>

            <div className="border border-white/15 bg-obsidian-light p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </div>
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block bg-gold px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-obsidian hover:bg-gold-bright"
                >
                  Open WhatsApp Chat
                </a>
              ) : (
                <p className="mt-2 text-sm text-ivory-soft/80">
                  Official WhatsApp number pending setup.
                </p>
              )}
            </div>

            <div className="border border-white/15 bg-obsidian-light p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                <Instagram className="h-4 w-4" aria-hidden="true" />
                <span>Instagram Direct</span>
              </div>
              {igUrl ? (
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 block text-base text-ivory hover:text-gold"
                >
                  @{settings.instagramHandle.replace(/^@/, "")}
                </a>
              ) : (
                <p className="mt-2 text-sm text-ivory-soft/80">
                  Official Instagram profile pending setup.
                </p>
              )}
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
