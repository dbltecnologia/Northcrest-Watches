import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getOrderById, getSettings } from "@/lib/store";
import { resendOrderEmail } from "@/lib/email";

/** Resends the buyer the document that matches the order status (pro forma, invoice or credit note). */
export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { orderId?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const orderId = typeof body.orderId === "string" ? body.orderId : "";
  if (!orderId) return NextResponse.json({ error: "orderId is required." }, { status: 400 });

  const order = await getOrderById(orderId);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  const settings = await getSettings();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).replace(/\/$/, "");
  try {
    const entry = await resendOrderEmail(order, settings, siteUrl);
    const updated = await getOrderById(orderId);
    return NextResponse.json({ ok: entry.status !== "failed", entry, order: updated });
  } catch (err) {
    console.error("[admin/orders/resend-email] unexpected error:", err);
    return NextResponse.json({ error: "Unable to resend order email right now." }, { status: 500 });
  }
}
