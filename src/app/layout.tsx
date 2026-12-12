import type { Metadata, Viewport } from "next";
import "./globals.css";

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
    <html lang="en">
      <body className="min-h-screen bg-obsidian text-ivory antialiased selection:bg-gold selection:text-obsidian">
        {children}
      </body>
    </html>
  );
}
