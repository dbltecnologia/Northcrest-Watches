import { after, NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getSettings, readStore, StoreError, updateOrderWithChange } from "@/lib/store";
import { notifyOrderChange } from "@/lib/email";
import type { OrderStatus } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const store = await readStore();
  return NextResponse.json({ orders: store.orders });
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as {
      id?: string;
      status?: OrderStatus;
      trackingNumber?: string;
      notes?: string;
      releaseWatchIfRefunded?: boolean;
    };
    if (!body.id) {
      return NextResponse.json({ error: "Order id is required." }, { status: 400 });
    }
    const { order, previousStatus, previousTrackingNumber } = await updateOrderWithChange(body.id, {
      status: body.status,
      trackingNumber: body.trackingNumber,
      notes: body.notes,
      releaseWatchIfRefunded: body.releaseWatchIfRefunded,
    });

    const settings = await getSettings();
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).replace(/\/$/, "");
    after(() => notifyOrderChange(order, previousStatus, previousTrackingNumber, settings, siteUrl));

    return NextResponse.json({ ok: true, order });
  } catch (err) {
    if (!(err instanceof StoreError) && !(err instanceof SyntaxError)) {
      console.error("[admin/orders] failed to update order:", err);
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update order." },
      { status: err instanceof StoreError ? err.status : 400 }
    );
  }
}
