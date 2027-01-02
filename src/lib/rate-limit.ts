/** Slows password guessing: 8 wrong tries, then a 15-minute wait. Kept in memory (one server process). */
const MAX = 8;
const WINDOW = 15 * 60_000;
const tries = new Map<string, { n: number; until: number }>();

/** nginx sets X-Real-IP itself, so a visitor can't fake it. */
const who = (req: Request) => req.headers.get("x-real-ip") ?? "local";

/**
 * Counts this try before the password is checked, so many at once can't slip
 * through. Returns a response when there have been too many.
 */
export function guardPassword(req: Request): Response | null {
  const now = Date.now();
  if (tries.size > 5000) for (const [k, v] of tries) if (v.until < now) tries.delete(k);
  const t = tries.get(who(req));
  if (!t || t.until < now) {
    tries.set(who(req), { n: 1, until: now + WINDOW });
    return null;
  }
  if (t.n >= MAX) return Response.json({ error: "Too many wrong passwords. Please wait 15 minutes." }, { status: 429 });
  t.n++;
  return null;
}

export function passwordOk(req: Request) {
  tries.delete(who(req));
}

const hits = new Map<string, { n: number; until: number }>();

/** True once this visitor has done `what` more than `max` times in the window. */
export function tooMany(req: Request, what: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.until < now) hits.delete(k);
  const key = `${what}:${who(req)}`;
  const t = hits.get(key);
  if (!t || t.until < now) {
    hits.set(key, { n: 1, until: now + windowMs });
    return false;
  }
  return ++t.n > max;
}
