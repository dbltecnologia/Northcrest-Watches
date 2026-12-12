import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readStore, updateOrder } from "@/lib/store";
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
    const order = await updateOrder(body.id, {
      status: body.status,
      trackingNumber: body.trackingNumber,
      notes: body.notes,
      releaseWatchIfRefunded: body.releaseWatchIfRefunded,
    });
    return NextResponse.json({ ok: true, order });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update order." },
      { status: 400 }
    );
  }
}
