// Runs once when the server starts: in production, refuse to boot without real admin credentials.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  const { assertAdminConfig } = await import("./lib/admin-config");
  try {
    assertAdminConfig();
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    // A thrown error only logs "Failed to prepare server" and keeps the process alive.
    process.exit(1);
  }
}
