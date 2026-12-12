import type { MetadataRoute } from "next";
import { getWatches } from "@/lib/store";

// Rendered per request so new watches appear without a rebuild.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3010").replace(/\/$/, "");
  const watches = await getWatches();
  return [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/contact`, changeFrequency: "monthly", priority: 0.5 },
    ...watches.map((w) => ({
      url: `${siteUrl}/watches/${w.slug}`,
      lastModified: w.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
