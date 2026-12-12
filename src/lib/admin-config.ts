// No Node-only imports here: this module is also loaded by src/instrumentation.ts.

export const DEV_ADMIN_PASSWORD = "northcrest2026";

function isPlaceholder(value: string): boolean {
  return /^(change-me|change-this|northcrest-local-dev)/i.test(value) || value === DEV_ADMIN_PASSWORD;
}

/**
 * Throws a clear error in production when admin credentials are missing or still
 * set to the placeholder values from .env.example / the old README.
 */
export function assertAdminConfig(): void {
  if (process.env.NODE_ENV !== "production") return;
  const problems: string[] = [];
  const secret = process.env.ADMIN_SESSION_SECRET?.trim() || "";
  const password = process.env.ADMIN_PASSWORD || "";
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim() || "";

  if (!secret || isPlaceholder(secret)) {
    problems.push("ADMIN_SESSION_SECRET is missing or still a placeholder");
  }
  if (!passwordHash && (!password || isPlaceholder(password))) {
    problems.push("ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH) is missing or still a placeholder");
  }
  if (problems.length > 0) {
    throw new Error(
      `[auth] Refusing to run in production: ${problems.join("; ")}. Set them in .env before starting.`
    );
  }
}
