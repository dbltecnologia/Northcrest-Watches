import { getWatchBySlug } from "@/lib/store";
import { OG_SIZE, renderWatchCard } from "@/lib/og-card";

export const alt = "Northcrest Watches timepiece";
export const size = OG_SIZE;
export const contentType = "image/jpeg";
export const dynamic = "force-dynamic";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const watch = await getWatchBySlug(slug);
  return renderWatchCard(watch, "Curated luxury timepieces");
}
