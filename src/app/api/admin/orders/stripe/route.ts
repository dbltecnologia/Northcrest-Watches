import { after, NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getOrderById, getSettings, StoreError, updateOrderWithChange } from "@/lib/store";
import { cancelPaymentIntent, capturePaymentIntent } from "@/lib/stripe";
import { notifyOrderChange } from "@/lib/email";

/** Admin review of a card authorization: capture the held funds or release the hold. */
export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { orderId?: unknown; action?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const orderId = typeof body.orderId === "string" ? body.orderId : "";
  const action = body.action;
  if (!orderId || (action !== "capture" && action !== "cancel")) {
    return NextResponse.json(
      { error: 'orderId and action ("capture" or "cancel") are required.' },
      { status: 400 }
    );
  }

  const existing = await getOrderById(orderId);
  if (!existing) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (!existing.stripePaymentIntentId) {
    return NextResponse.json({ error: "This order has no card payment." }, { status: 400 });
  }
  if (existing.status !== "UNDER_REVIEW") {
    return NextResponse.json(
      { error: "Only card payments under review can be captured or released." },
      { status: 400 }
    );
  }

  try {
    const intent =
      action === "capture"
        ? await capturePaymentIntent(existing.stripePaymentIntentId)
        : await cancelPaymentIntent(existing.stripePaymentIntentId);

    const { order, previousStatus, previousTrackingNumber } = await updateOrderWithChange(orderId, {
      status: action === "capture" ? "PAID" : "REFUNDED",
      stripeStatus: intent.status,
    });

    const settings = await getSettings();
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).replace(/\/$/, "");
    after(() => notifyOrderChange(order, previousStatus, previousTrackingNumber, settings, siteUrl));

    return NextResponse.json({ ok: true, order });
  } catch (err) {
    if (err instanceof StoreError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error(`[admin/orders/stripe] ${action} failed for ${orderId}:`, err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Stripe request failed." },
      { status: 502 }
    );
  }
}
