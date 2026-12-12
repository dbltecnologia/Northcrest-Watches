import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Northcrest Watches | Luxury Timepieces",
  description:
    "Curated luxury timepieces in the United States. Authenticated watches, insured delivery, and high-value concierge checkout by Northcrest Trading LLC.",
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
