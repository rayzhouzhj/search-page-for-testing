import { createHash, timingSafeEqual } from "crypto";

/**
 * Timing-safe comparison of a candidate secret against the ADMIN_TOKEN.
 * Returns false when ADMIN_TOKEN is not configured.
 */
export function isAdminTokenValid(candidate: string | undefined | null): boolean {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected || !candidate) return false;

  const a = createHash("sha256").update(expected).digest();
  const b = createHash("sha256").update(candidate).digest();
  return timingSafeEqual(a, b);
}
