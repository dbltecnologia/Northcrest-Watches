import { after, NextRequest, NextResponse } from "next/server";
import { createInquiry, getSettings } from "@/lib/store";
import { consumeRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { sendNewInquiryEmail } from "@/lib/email";
import { INQUIRY_TYPES, type InquiryType } from "@/lib/types";

const MAX_INQUIRIES_PER_HOUR = 10;

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!consumeRateLimit(`inquiries:${ip}`, MAX_INQUIRIES_PER_HOUR, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many messages sent. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;

    // Honeypot: real visitors never see or fill this field.
    if (typeof body.website === "string" && body.website.trim()) {
      return NextResponse.json({ error: "Unable to send inquiry." }, { status: 400 });
    }
    if (!(await verifyTurnstile(body.turnstileToken, ip))) {
      return NextResponse.json(
        { error: "Security check failed. Please refresh the page and try again." },
        { status: 400 }
      );
    }

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const watchTitle = typeof body.watchTitle === "string" ? body.watchTitle.trim() : "";
    const watchReference =
      typeof body.watchReference === "string" ? body.watchReference.trim() : "";
    const message = String(body.message || "").trim();
    const type = INQUIRY_TYPES.includes(body.type as InquiryType) ? (body.type as InquiryType) : "GENERAL";

    if (!name || !email.includes("@") || !message) {
      return NextResponse.json(
        { error: "Please provide your name, a valid email address, and a message." },
        { status: 400 }
      );
    }

    const inquiry = await createInquiry({
      type,
      name,
      email: email.toLowerCase(),
      phone: phone || undefined,
      watchTitle: watchTitle || undefined,
      watchReference: watchReference || undefined,
      message,
    });

    after(async () => {
      try {
        await sendNewInquiryEmail(inquiry, await getSettings());
      } catch (err) {
        console.error("[inquiries] failed to send inquiry email:", err);
      }
    });

    return NextResponse.json({ ok: true, inquiry }, { status: 201 });
  } catch (err) {
    console.error("[inquiries] failed to save inquiry:", err);
    return NextResponse.json({ error: "Unable to send inquiry." }, { status: 500 });
  }
}
