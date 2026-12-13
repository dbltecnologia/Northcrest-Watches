import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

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

const siteTitle = "Northcrest Watches | Luxury Timepieces";
const siteDescription =
  "Curated luxury timepieces in the United States. Authenticated watches, insured delivery, and high-value concierge checkout by Northcrest Trading LLC.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3010"),
  title: siteTitle,
  description: siteDescription,
  openGraph: {
    type: "website",
    siteName: "Northcrest Watches",
    locale: "en_US",
    title: siteTitle,
    description: siteDescription,
    url: "/",
    images: [
      {
        url: "/images/watches/batgirl/batgirl-1.webp",
        alt: "Northcrest Watches — curated luxury timepieces",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
};

export const viewport: Viewport = {
  themeColor: "#0b1418",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-obsidian font-sans text-ivory antialiased selection:bg-gold selection:text-obsidian">
        {children}
      </body>
    </html>
  );
}
