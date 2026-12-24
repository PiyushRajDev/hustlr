import { timingSafeEqual } from "node:crypto";

/** Vercel sends `Authorization: Bearer <CRON_SECRET>` with each cron request. */
export function isCronAuthorized(
  header: string | null,
  secret: string | undefined
): boolean {
  if (!secret || !header) return false;
  const given = Buffer.from(header);
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
