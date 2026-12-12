// In-memory, per-process rate limiting (fixed window). Good enough for a single container.

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

function getBucket(key: string, windowMs: number): Bucket {
  const now = Date.now();
  if (buckets.size > 10_000) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  }
  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }
  return bucket;
}

/** True when `key` already used `limit` attempts in the current window (does not count). */
export function isRateLimited(key: string, limit: number, windowMs: number): boolean {
  return getBucket(key, windowMs).count >= limit;
}

/** Counts one attempt for `key`. */
export function recordAttempt(key: string, windowMs: number): void {
  getBucket(key, windowMs).count += 1;
}

/** Counts one attempt; returns false (blocked) once `limit` attempts were already used. */
export function consumeRateLimit(key: string, limit: number, windowMs: number): boolean {
  if (isRateLimited(key, limit, windowMs)) return false;
  recordAttempt(key, windowMs);
  return true;
}

export function resetRateLimit(key: string): void {
  buckets.delete(key);
}

/** Client IP as seen by the reverse proxy (first X-Forwarded-For entry). */
export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}
