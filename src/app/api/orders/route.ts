import { after, NextRequest, NextResponse } from "next/server";
import {
  appendEmailLog,
  createOrderAndReserveWatch,
  getSettings,
  StoreError,
  updateOrder,
} from "@/lib/store";
import { signedInvoicePath } from "@/lib/auth";
import { consumeRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { sendNewOrderEmails } from "@/lib/email";
import { createManualCapturePaymentIntent, isStripeCheckoutEnabled } from "@/lib/stripe";
import type { PaymentMethod } from "@/lib/types";

const MAX_ORDERS_PER_HOUR = 5;

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!consumeRateLimit(`orders:${ip}`, MAX_ORDERS_PER_HOUR, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many checkout attempts. Please try again later or contact us directly." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  try {
    // Honeypot: real visitors never see or fill this field.
    if (typeof body.website === "string" && body.website.trim()) {
      return NextResponse.json({ error: "Unable to process order." }, { status: 400 });
    }
    if (!(await verifyTurnstile(body.turnstileToken, ip))) {
      return NextResponse.json(
        { error: "Security check failed. Please refresh the page and try again." },
        { status: 400 }
      );
    }

    const watchId = String(body.watchId || "").trim();
    const buyerName = String(body.buyerName || "").trim();
    const buyerEmail = String(body.buyerEmail || "").trim();
    const buyerPhone = String(body.buyerPhone || "").trim();
    const shippingAddress = String(body.shippingAddress || "").trim();
    const shippingCity = String(body.shippingCity || "").trim();
    const shippingState = String(body.shippingState || "").trim();
    const shippingZip = String(body.shippingZip || "").trim();
    const shippingCountry = String(body.shippingCountry || "United States").trim();
    const paymentMethod = String(body.paymentMethod || "BANK_WIRE") as PaymentMethod;
    const resaleCertificate =
      typeof body.resaleCertificate === "string" ? body.resaleCertificate.trim().slice(0, 80) : "";
    const notes = typeof body.notes === "string" ? body.notes : undefined;

    if (
      !watchId ||
      !buyerName ||
      !buyerEmail.includes("@") ||
      !buyerPhone ||
      !shippingAddress ||
      !shippingCity ||
      !shippingState ||
      !shippingZip
    ) {
      return NextResponse.json(
        { error: "Please complete all required buyer and shipping fields." },
        { status: 400 }
      );
    }

    // With both Stripe keys configured, card preview is disabled and real card authorization applies.
    const stripeOn = isStripeCheckoutEnabled();
    const validMethods: PaymentMethod[] = ["BANK_WIRE", stripeOn ? "CARD_STRIPE" : "CARD_PREVIEW"];
    if (!validMethods.includes(paymentMethod)) {
      return NextResponse.json({ error: "Invalid payment method." }, { status: 400 });
    }

    const settings = await getSettings();
    if (settings.checkoutMode === "WIRE_ONLY" && paymentMethod !== "BANK_WIRE") {
      return NextResponse.json(
        { error: "Only bank wire transfer is currently accepted." },
        { status: 400 }
      );
    }

    let order = await createOrderAndReserveWatch({
      watchId,
      buyerName,
      buyerEmail,
      buyerPhone,
      shippingAddress,
      shippingCity,
      shippingState,
      shippingZip,
      shippingCountry,
      paymentMethod,
      resaleCertificate,
      notes,
    });

    let stripeClientSecret: string | undefined;
    if (paymentMethod === "CARD_STRIPE") {
      try {
        const intent = await createManualCapturePaymentIntent({
          amountUsd: order.totalUsd,
          orderId: order.id,
          orderNumber: order.orderNumber,
          buyerEmail: order.buyerEmail,
          watchTitle: order.watchTitle,
        });
        order = await updateOrder(order.id, {
          stripePaymentIntentId: intent.id,
          stripeStatus: intent.status,
        });
        stripeClientSecret = intent.client_secret;
      } catch (err) {
        console.error("[orders] failed to create Stripe PaymentIntent:", err);
        // Free the piece right away instead of leaving it reserved with no way to pay.
        await updateOrder(order.id, { status: "EXPIRED" });
        return NextResponse.json(
          { error: "Card payment is temporarily unavailable. Please choose Bank Wire Transfer." },
          { status: 502 }
        );
      }
    }

    const invoiceDownloadUrl = signedInvoicePath(order.id);
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).replace(/\/$/, "");
    const placedOrder = order;
    after(() =>
      sendNewOrderEmails(placedOrder, settings, `${siteUrl}${invoiceDownloadUrl}`)
        .then((entries) => appendEmailLog(placedOrder.id, entries))
        .catch((err) => console.error("[orders] failed to send order emails:", err))
    );

    return NextResponse.json(
      { ok: true, order, invoiceDownloadUrl, stripeClientSecret },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof StoreError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[orders] failed to create order:", err);
    return NextResponse.json({ error: "Unable to process order right now." }, { status: 500 });
  }
}
