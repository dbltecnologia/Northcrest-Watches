import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { RTL_LOCALES } from "@/i18n/config";
import { MESSAGES } from "@/i18n/messages";
import { I18nProvider } from "@/i18n/provider";
import { getLocale, getMessages } from "@/i18n/server";

// Self-hosted (latin, variable weight) so builds never depend on fetching Google Fonts.
// Files from Fontsource 5.3.1, SIL Open Font License 1.1 (see ./fonts/OFL-*.txt).
const cormorant = localFont({
  src: [
    { path: "./fonts/cormorant-garamond-latin-wght-normal.woff2", weight: "300 700", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-wght-italic.woff2", weight: "300 700", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
});

const jakarta = localFont({
  src: [{ path: "./fonts/plus-jakarta-sans-latin-wght-normal.woff2", weight: "200 800", style: "normal" }],
  variable: "--font-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages();
  const siteTitle = t.chrome.meta.title;
  const siteDescription = t.chrome.meta.description;
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3010"),
    title: siteTitle,
    description: siteDescription,
    openGraph: {
      type: "website",
      siteName: "Northcrest Watches",
      locale: t.chrome.meta.ogLocale,
      title: siteTitle,
      description: siteDescription,
      url: "/",
      // Preview image comes from src/app/opengraph-image.tsx
    },
    twitter: {
      card: "summary_large_image",
      title: siteTitle,
      description: siteDescription,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0b1418",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  return (
    <html
      lang={locale}
      dir={RTL_LOCALES.includes(locale) ? "rtl" : "ltr"}
      className={`${cormorant.variable} ${jakarta.variable}`}
    >
      <body className="min-h-screen bg-obsidian font-sans text-ivory antialiased selection:bg-gold selection:text-obsidian">
        <I18nProvider locale={locale} messages={MESSAGES[locale]}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
