import crypto from "node:crypto";
import { cookies } from "next/headers";
import { assertAdminConfig, DEV_ADMIN_PASSWORD } from "./admin-config";

export const SESSION_COOKIE = "nc_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const INVOICE_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const DEV_SESSION_SECRET = "northcrest-local-dev-secret-change-me";
const DEV_ADMIN_EMAIL = "admin@northcrestwatches.com";

function getSecret(): string {
  assertAdminConfig();
  return process.env.ADMIN_SESSION_SECRET?.trim() || DEV_SESSION_SECRET;
}

function getAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || DEV_ADMIN_EMAIL).trim().toLowerCase();
}

/** Constant-time string comparison (hashes first so lengths always match). */
function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

/** ADMIN_PASSWORD_HASH format: scrypt:<salt-hex>:<hash-hex> (64-byte key). */
function verifyScryptHash(password: string, stored: string): boolean {
  const [scheme, salt, hashHex] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  if (expected.length === 0) return false;
  const actual = crypto.scryptSync(password, salt, expected.length);
  return crypto.timingSafeEqual(actual, expected);
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  assertAdminConfig();
  const emailOk = safeEqual(email.trim().toLowerCase(), getAdminEmail());
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const passwordOk = passwordHash
    ? verifyScryptHash(password, passwordHash)
    : safeEqual(password, process.env.ADMIN_PASSWORD || DEV_ADMIN_PASSWORD);
  return emailOk && passwordOk;
}

function signPayload(payload: string): string {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

function signatureMatches(sig: string, expected: string): boolean {
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function createSessionToken(email: string): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(JSON.stringify({ email, exp })).toString("base64url");
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): { email: string } | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  if (!signatureMatches(sig, signPayload(payload))) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8")) as {
      email?: string;
      exp?: number;
    };
    if (!parsed.email || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return { email: parsed.email };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{ email: string } | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export async function requireAdminSession(): Promise<{ email: string }> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("Unauthorized");
  }
  return session;
}

/** Signed, expiring token that lets a buyer download their invoice without logging in. */
export function createInvoiceToken(orderId: string): { token: string; exp: number } {
  const exp = Math.floor(Date.now() / 1000) + INVOICE_TOKEN_TTL_SECONDS;
  return { token: signPayload(`invoice:${orderId}:${exp}`), exp };
}

export function verifyInvoiceToken(
  orderId: string,
  token: string | null | undefined,
  exp: string | number | null | undefined
): boolean {
  const expNum = Number(exp);
  if (!token || !Number.isInteger(expNum) || expNum < Math.floor(Date.now() / 1000)) return false;
  return signatureMatches(token, signPayload(`invoice:${orderId}:${expNum}`));
}

/** Relative URL with a fresh signed token, e.g. for the checkout confirmation screen. */
export function signedInvoicePath(orderId: string): string {
  const { token, exp } = createInvoiceToken(orderId);
  return `/api/orders/${encodeURIComponent(orderId)}/invoice?token=${token}&exp=${exp}`;
}
