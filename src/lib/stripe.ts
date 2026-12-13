import crypto from "node:crypto";
import type { OrderStatus } from "./types";

// Minimal Stripe client over fetch (no SDK). Server-only.

const STRIPE_API = "https://api.stripe.com/v1";
const WEBHOOK_TOLERANCE_SECONDS = 5 * 60;

export interface StripePaymentIntent {
  id: string;
  object: "payment_intent";
  status: string;
  amount: number;
  amount_capturable?: number;
  amount_received?: number;
  client_secret?: string;
  metadata?: Record<string, string>;
}

export interface StripeEvent {
  id: string;
  type: string;
  data: { object: Record<string, unknown> };
}

export interface StripeWebhookPatch {
  status: OrderStatus;
  stripePaymentIntentId?: string;
  stripeStatus?: string;
  extendForCardAuthorization?: boolean;
}

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

/** True only when both secret and publishable keys are set, keeping client and server in sync. */
export function isStripeCheckoutEnabled(): boolean {
  return Boolean(
    process.env.STRIPE_SECRET_KEY?.trim() &&
      process.env["NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"]?.trim()
  );
}

/**
 * Resolves the monotonic order state transition for a Stripe webhook event.
 * Returns null if the event is irrelevant or would regress a PAID/SHIPPED/closed order
 * (Stripe webhooks have no delivery ordering guarantee).
 */
export function resolveStripeWebhookPatch(
  event: StripeEvent,
  currentStatus?: OrderStatus
): StripeWebhookPatch | null {
  const object = event.data.object;
  const intentId = object.object === "payment_intent" ? String(object.id) : undefined;
  const stripeStatus = typeof object.status === "string" ? object.status : undefined;

  switch (event.type) {
    case "payment_intent.amount_capturable_updated": {
      if (stripeStatus !== "requires_capture" || !(Number(object.amount_capturable) > 0)) {
        return null;
      }
      if (
        currentStatus === "PAID" ||
        currentStatus === "SHIPPED" ||
        currentStatus === "REFUNDED"
      ) {
        return null;
      }
      return {
        status: "UNDER_REVIEW",
        stripePaymentIntentId: intentId,
        stripeStatus,
        extendForCardAuthorization: true,
      };
    }
    case "payment_intent.succeeded": {
      if (
        currentStatus === "PAID" ||
        currentStatus === "SHIPPED" ||
        currentStatus === "REFUNDED"
      ) {
        return null;
      }
      return { status: "PAID", stripePaymentIntentId: intentId, stripeStatus };
    }
    case "payment_intent.canceled": {
      if (
        currentStatus === "PAID" ||
        currentStatus === "SHIPPED" ||
        currentStatus === "REFUNDED" ||
        currentStatus === "EXPIRED"
      ) {
        return null;
      }
      return { status: "REFUNDED", stripePaymentIntentId: intentId, stripeStatus };
    }
    case "charge.refunded": {
      if (object.refunded !== true) return null;
      if (currentStatus === "REFUNDED" || currentStatus === "EXPIRED") return null;
      return { status: "REFUNDED", stripeStatus: "refunded" };
    }
    default:
      return null;
  }
}

async function stripeRequest<T>(
  path: string,
  params: Record<string, string> = {},
  idempotencyKey?: string
): Promise<T> {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) throw new Error("Stripe is not configured (STRIPE_SECRET_KEY missing).");

  const res = await fetch(`${STRIPE_API}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/x-www-form-urlencoded",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: new URLSearchParams(params).toString(),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: { message?: string } };
  if (!res.ok) {
    throw new Error(`Stripe ${path} failed (${res.status}): ${data.error?.message ?? "unknown error"}`);
  }
  return data;
}

export function createManualCapturePaymentIntent({
  amountUsd,
  orderId,
  orderNumber,
  buyerEmail,
  watchTitle,
}: {
  amountUsd: number;
  orderId: string;
  orderNumber: string;
  buyerEmail: string;
  watchTitle: string;
}): Promise<StripePaymentIntent> {
  return stripeRequest<StripePaymentIntent>(
    "/payment_intents",
    {
      amount: String(Math.round(amountUsd * 100)),
      currency: "usd",
      capture_method: "manual",
      "payment_method_types[]": "card",
      "payment_method_options[card][request_three_d_secure]": "automatic",
      receipt_email: buyerEmail,
      description: `${orderNumber} — ${watchTitle}`.slice(0, 500),
      "metadata[orderId]": orderId,
      "metadata[orderNumber]": orderNumber,
    },
    `pi-create-${orderId}`
  );
}

export function capturePaymentIntent(paymentIntentId: string): Promise<StripePaymentIntent> {
  return stripeRequest<StripePaymentIntent>(
    `/payment_intents/${encodeURIComponent(paymentIntentId)}/capture`
  );
}

export function cancelPaymentIntent(paymentIntentId: string): Promise<StripePaymentIntent> {
  return stripeRequest<StripePaymentIntent>(
    `/payment_intents/${encodeURIComponent(paymentIntentId)}/cancel`
  );
}

/**
 * Checks a `Stripe-Signature` header (`t=<unix>,v1=<hex>[,v1=...]`): HMAC-SHA256 of
 * `${t}.${rawBody}` with the endpoint secret, within a 5-minute window.
 */
export function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string | null | undefined,
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000)
): boolean {
  if (!signatureHeader || !secret) return false;

  let timestamp = NaN;
  const signatures: string[] = [];
  for (const part of signatureHeader.split(",")) {
    const [key, value] = part.trim().split("=", 2);
    if (key === "t") timestamp = Number(value);
    else if (key === "v1" && value) signatures.push(value);
  }
  if (!Number.isInteger(timestamp) || signatures.length === 0) return false;
  if (Math.abs(nowSeconds - timestamp) > WEBHOOK_TOLERANCE_SECONDS) return false;

  const expected = Buffer.from(
    crypto.createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex")
  );
  return signatures.some((sig) => {
    const candidate = Buffer.from(sig);
    return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
  });
}
