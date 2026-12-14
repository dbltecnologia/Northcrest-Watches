import { readStore } from "@/lib/store";
import { OG_SIZE, renderWatchCard } from "@/lib/og-card";

export const alt = "Northcrest Watches — curated luxury timepieces";
export const size = OG_SIZE;
export const contentType = "image/jpeg";
export const dynamic = "force-dynamic";

export default async function Image() {
  const { watches } = await readStore();
  const featured = watches.find((w) => w.featured) ?? watches[0] ?? null;
  return renderWatchCard(featured, "Curated luxury timepieces");
}
