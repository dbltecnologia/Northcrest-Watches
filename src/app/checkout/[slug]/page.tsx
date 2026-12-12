import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getSettings, getWatchBySlug } from "@/lib/store";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CheckoutClient } from "@/components/checkout-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Secure Checkout | Northcrest Watches",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [watch, settings] = await Promise.all([getWatchBySlug(slug), getSettings()]);
  if (!watch) notFound();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <Link
          href={`/watches/${watch.slug}`}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-ivory-soft hover:text-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Timepiece
        </Link>

        <div className="mt-6">
          <CheckoutClient
            watch={watch}
            settings={settings}
            turnstileSiteKey={process.env.TURNSTILE_SITE_KEY}
          />
        </div>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
