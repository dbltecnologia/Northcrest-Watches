import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getWatchById, hasOpenOrderForWatch, readStore, setConsignment, upsertWatch } from "@/lib/store";
import { slugify } from "@/lib/format";
import type { Consignment, WatchImage, WatchStatus } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const store = await readStore();
  return NextResponse.json({ watches: store.watches, consignments: store.consignments ?? {} });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const brand = String(body.brand || "").trim();
    const model = String(body.model || "").trim();
    const nickname = typeof body.nickname === "string" ? body.nickname.trim() : "";
    const reference = String(body.reference || "").trim();
    const priceUsd = Number(body.priceUsd);

    if (!brand || !model || !reference || !Number.isFinite(priceUsd) || priceUsd <= 0) {
      return NextResponse.json(
        { error: "Brand, model, reference, and a positive USD price are required." },
        { status: 400 }
      );
    }

    const status = (["AVAILABLE", "RESERVED", "SOLD"].includes(String(body.status))
      ? String(body.status)
      : "AVAILABLE") as WatchStatus;

    const editingId = typeof body.id === "string" && body.id.trim() ? body.id.trim() : undefined;
    if (editingId && status === "AVAILABLE") {
      const existing = await getWatchById(editingId);
      if (existing && existing.status !== "AVAILABLE" && (await hasOpenOrderForWatch(editingId))) {
        return NextResponse.json(
          {
            error:
              "This watch has an open order (Awaiting Payment, Under Review or Paid). Update or expire the order before making the watch Available.",
          },
          { status: 409 }
        );
      }
    }

    const rawImages = Array.isArray(body.images) ? body.images : [];
    const images: WatchImage[] = rawImages
      .filter((item): item is { url: string; caption?: string } => !!item && typeof item.url === "string" && item.url.trim().length > 0)
      .map((item) => ({
        url: item.url.trim(),
        caption: String(item.caption || `${brand} ${model}`).trim(),
      }));

    const slugSource =
      typeof body.slug === "string" && body.slug.trim()
        ? body.slug.trim()
        : slugify(`${brand}-${model}-${nickname}-${reference}`);

    const watch = await upsertWatch({
      id: editingId,
      slug: slugSource,
      brand,
      model,
      nickname: nickname || undefined,
      reference,
      caseMaterial: String(body.caseMaterial || "").trim() || "—",
      bezel: String(body.bezel || "").trim() || "—",
      bracelet: String(body.bracelet || "").trim() || "—",
      condition: String(body.condition || "").trim() || "Pre-owned / Excellent",
      cardDate: String(body.cardDate || "").trim() || "—",
      accessories: String(body.accessories || "").trim() || "Box and papers",
      shortDescription:
        String(body.shortDescription || "").trim() || `${brand} ${model} Ref. ${reference}`,
      description:
        String(body.description || "").trim() || `${brand} ${model} Ref. ${reference}`,
      priceUsd: Math.round(priceUsd),
      status,
      featured: Boolean(body.featured),
      images,
    });

    // Consignment record: absent or null means owned stock.
    const c = body.consignment as Record<string, unknown> | null | undefined;
    const consignment: Consignment | null = c
      ? {
          ownerName: String(c.ownerName || "").trim(),
          ownerContact: String(c.ownerContact || "").trim(),
          ownerPayoutUsd: Math.max(0, Math.round(Number(c.ownerPayoutUsd) || 0)),
          commissionPercent: Math.min(100, Math.max(0, Number(c.commissionPercent) || 0)),
          receivedDate: String(c.receivedDate || "").trim(),
          agreementRef: String(c.agreementRef || "").trim(),
        }
      : null;
    await setConsignment(watch.id, consignment);

    return NextResponse.json({ ok: true, watch });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save watch." },
      { status: 400 }
    );
  }
}
