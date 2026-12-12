import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { deleteWatch, getWatchById, hasOpenOrderForWatch, upsertWatch } from "@/lib/store";
import type { WatchStatus } from "@/lib/types";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const existing = await getWatchById(id);
  if (!existing) return NextResponse.json({ error: "Watch not found." }, { status: 404 });

  const body = (await req.json()) as { status?: WatchStatus; featured?: boolean; priceUsd?: number };
  if (
    body.status === "AVAILABLE" &&
    existing.status !== "AVAILABLE" &&
    (await hasOpenOrderForWatch(id))
  ) {
    return NextResponse.json(
      {
        error:
          "This watch has an open order (Awaiting Payment, Under Review or Paid). Update or expire the order before making the watch Available.",
      },
      { status: 409 }
    );
  }
  const updated = await upsertWatch({
    ...existing,
    status: body.status && ["AVAILABLE", "RESERVED", "SOLD"].includes(body.status) ? body.status : existing.status,
    featured: typeof body.featured === "boolean" ? body.featured : existing.featured,
    priceUsd:
      typeof body.priceUsd === "number" && Number.isFinite(body.priceUsd) && body.priceUsd > 0
        ? Math.round(body.priceUsd)
        : existing.priceUsd,
  });

  return NextResponse.json({ ok: true, watch: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  await deleteWatch(id);
  return NextResponse.json({ ok: true });
}
