import { after, NextRequest, NextResponse } from "next/server";
import { createOrderAndReserveWatch, getSettings, StoreError } from "@/lib/store";
import { signedInvoicePath } from "@/lib/auth";
import { consumeRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { sendNewOrderEmails } from "@/lib/email";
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
    const paymentMethod = String(body.paymentMethod || "CARD_PREVIEW") as PaymentMethod;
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

    if (paymentMethod !== "CARD_PREVIEW" && paymentMethod !== "BANK_WIRE") {
      return NextResponse.json({ error: "Invalid payment method." }, { status: 400 });
    }

    const settings = await getSettings();
    if (settings.checkoutMode === "WIRE_ONLY" && paymentMethod !== "BANK_WIRE") {
      return NextResponse.json(
        { error: "Only bank wire transfer is currently accepted." },
        { status: 400 }
      );
    }

    const order = await createOrderAndReserveWatch({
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
      notes,
    });

    const invoiceDownloadUrl = signedInvoicePath(order.id);
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).replace(/\/$/, "");
    after(() =>
      sendNewOrderEmails(order, settings, `${siteUrl}${invoiceDownloadUrl}`).catch((err) =>
        console.error("[orders] failed to send order emails:", err)
      )
    );

    return NextResponse.json({ ok: true, order, invoiceDownloadUrl }, { status: 201 });
  } catch (err) {
    if (err instanceof StoreError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[orders] failed to create order:", err);
    return NextResponse.json({ error: "Unable to process order right now." }, { status: 500 });
  }
}
