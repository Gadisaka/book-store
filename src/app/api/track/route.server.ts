import { CLIENT_EVENTS, record, visitorId } from "@/lib/analytics";
import { tooMany } from "@/lib/rate-limit";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const done = new Response(null, { status: 204 });
  // Phone networks put many people behind one address, so the limit is generous.
  if (tooMany(req, "track", 2000, 10 * 60_000)) return done;
  const body = await req.json().catch(() => ({}));
  const type = CLIENT_EVENTS.find((t) => t === body.type);
  const path = text(body.path, 200);
  if (!type || !path.startsWith("/") || path.startsWith("/admin")) return done;
  const bookId = /^\/books\/([a-f0-9]{24})/.exec(path)?.[1];
  await record(req, {
    visitor: visitorId(body.visitor),
    type,
    path,
    ...(bookId && { bookId }),
    ...(text(body.detail, 80) && { detail: text(body.detail, 80) }),
    ...(text(body.source, 60) && { source: text(body.source, 60) }),
  });
  return done;
}
