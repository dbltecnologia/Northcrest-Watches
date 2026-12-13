import { after, NextRequest, NextResponse } from "next/server";
import {
  claimStripeEvent,
  getOrderById,
  getOrderByPaymentIntentId,
  getSettings,
  releaseStripeEvent,
  StoreError,
  updateOrderWithChange,
  type OrderPatch,
} from "@/lib/store";
import { cancelPaymentIntent, verifyStripeWebhookSignature, type StripeEvent } from "@/lib/stripe";
import { notifyOrderChange } from "@/lib/email";
import type { Order } from "@/lib/types";

async function findOrder(object: Record<string, unknown>): Promise<Order | null> {
  const metadata = (object.metadata ?? {}) as Record<string, string>;
  if (metadata.orderId) {
    const order = await getOrderById(metadata.orderId);
    if (order) return order;
  }
  // charge.refunded carries the PaymentIntent id in `payment_intent`.
  const intentId =
    object.object === "payment_intent" ? String(object.id) : String(object.payment_intent ?? "");
  return intentId ? getOrderByPaymentIntentId(intentId) : null;
}

function patchForEvent(event: StripeEvent): OrderPatch | null {
  const object = event.data.object;
  const intentId = object.object === "payment_intent" ? String(object.id) : undefined;
  const stripeStatus = typeof object.status === "string" ? object.status : undefined;
  switch (event.type) {
    case "payment_intent.amount_capturable_updated":
      return {
        status: "UNDER_REVIEW",
        stripePaymentIntentId: intentId,
        stripeStatus,
        extendForCardAuthorization: true,
      };
    case "payment_intent.succeeded":
      return { status: "PAID", stripePaymentIntentId: intentId, stripeStatus };
    case "payment_intent.canceled":
      return { status: "REFUNDED", stripePaymentIntentId: intentId, stripeStatus };
    case "charge.refunded":
      // Also fired for partial refunds; only a full refund closes the order.
      return object.refunded === true ? { status: "REFUNDED", stripeStatus: "refunded" } : null;
    default:
      return null;
  }
}

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    console.error("[stripe/webhook] STRIPE_WEBHOOK_SECRET is not set; refusing event.");
    return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });
  }

  const rawBody = await req.text();
  if (!verifyStripeWebhookSignature(rawBody, req.headers.get("stripe-signature"), secret)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  let event: StripeEvent;
  try {
    event = JSON.parse(rawBody) as StripeEvent;
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
  if (!event?.id || !event.data?.object) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const patch = patchForEvent(event);
  if (!patch) return NextResponse.json({ received: true, ignored: event.type });

  if (!(await claimStripeEvent(event.id))) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    const existing = await findOrder(event.data.object);
    if (!existing) {
      console.warn(`[stripe/webhook] ${event.type} ${event.id}: no matching order.`);
      return NextResponse.json({ received: true, unmatched: true });
    }

    let result: Awaited<ReturnType<typeof updateOrderWithChange>>;
    try {
      result = await updateOrderWithChange(existing.id, patch);
    } catch (err) {
      if (!(err instanceof StoreError)) throw err;
      // Business rule refused the change (e.g. the reservation already expired). Retrying would
      // not help, so acknowledge it; release a late authorization so the buyer is not left on hold.
      console.warn(`[stripe/webhook] ${event.type} for ${existing.orderNumber}: ${err.message}`);
      if (event.type === "payment_intent.amount_capturable_updated" && patch.stripePaymentIntentId) {
        await cancelPaymentIntent(patch.stripePaymentIntentId).catch((cancelErr) =>
          console.error("[stripe/webhook] failed to release late authorization:", cancelErr)
        );
      }
      return NextResponse.json({ received: true, rejected: err.message });
    }

    const { order, previousStatus, previousTrackingNumber } = result;
    const settings = await getSettings();
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).replace(/\/$/, "");
    after(() => notifyOrderChange(order, previousStatus, previousTrackingNumber, settings, siteUrl));

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error(`[stripe/webhook] failed to process ${event.id}:`, err);
    await releaseStripeEvent(event.id).catch(() => undefined);
    return NextResponse.json({ error: "Processing failed." }, { status: 500 });
  }
}
