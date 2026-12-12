import { NextRequest, NextResponse } from "next/server";
import { createInquiry } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const watchTitle = typeof body.watchTitle === "string" ? body.watchTitle.trim() : "";
    const watchReference =
      typeof body.watchReference === "string" ? body.watchReference.trim() : "";
    const message = String(body.message || "").trim();

    if (!name || !email.includes("@") || !message) {
      return NextResponse.json(
        { error: "Please provide your name, a valid email address, and a message." },
        { status: 400 }
      );
    }

    const inquiry = await createInquiry({
      name,
      email: email.toLowerCase(),
      phone: phone || undefined,
      watchTitle: watchTitle || undefined,
      watchReference: watchReference || undefined,
      message,
    });

    return NextResponse.json({ ok: true, inquiry }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to send inquiry." }, { status: 500 });
  }
}
