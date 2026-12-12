import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, SESSION_COOKIE, verifyAdminCredentials } from "@/lib/auth";
import { getClientIp, isRateLimited, recordAttempt, resetRateLimit } from "@/lib/rate-limit";

const MAX_FAILED_ATTEMPTS = 5;
const FAILED_WINDOW_MS = 15 * 60 * 1000;

export async function POST(req: NextRequest) {
  const limitKey = `login:${getClientIp(req)}`;
  if (isRateLimited(limitKey, MAX_FAILED_ATTEMPTS, FAILED_WINDOW_MS)) {
    return NextResponse.json(
      { error: "Too many login attempts. Try again in 15 minutes." },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!verifyAdminCredentials(email, password)) {
      recordAttempt(limitKey, FAILED_WINDOW_MS);
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    resetRateLimit(limitKey);
    const token = createSessionToken(email);
    const res = NextResponse.json({ ok: true, email });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return res;
  } catch (err) {
    if (!(err instanceof SyntaxError)) {
      console.error("[login] unexpected error:", err);
      return NextResponse.json({ error: "Login is temporarily unavailable." }, { status: 500 });
    }
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
