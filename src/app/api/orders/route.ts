import { NextRequest, NextResponse } from "next/server";
import { createOrderAndReserveWatch } from "@/lib/store";
import type { PaymentMethod } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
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

    return NextResponse.json({ ok: true, order }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to process order.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
