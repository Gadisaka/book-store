import { ObjectId } from "mongodb";
import type { EventDoc } from "@/lib/analytics";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { VisitorReport, VisitorRow, VisitorStage } from "@/lib/types";

const ADDIS = 3 * 3600_000;
const dayOf = (d: Date) => new Date(d.getTime() + ADDIS).toISOString().slice(0, 10);
const LIMIT = 50_000;
const ORDER: VisitorStage[] = ["browsed", "checkout", "tried", "bought"];
const STAGE_OF: Partial<Record<EventDoc["type"], VisitorStage>> = { checkout: "checkout", pay: "tried", failed: "tried", paid: "bought" };

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const days = Math.min(Math.max(Number(new URL(req.url).searchParams.get("days")) || 7, 1), 90);
  // Whole days in Ethiopian time, today included.
  const today = Math.floor((Date.now() + ADDIS) / 864e5) * 864e5 - ADDIS;
  const since = new Date(today - (days - 1) * 864e5);

  const db = await getDb();
  const events = await db.collection<EventDoc>("events").find({ at: { $gte: since } }).sort({ at: -1 }).limit(LIMIT).toArray();
  events.reverse();

  const ids = [...new Set(events.flatMap((e) => (e.bookId && ObjectId.isValid(e.bookId) ? [e.bookId] : [])))];
  const found = await db.collection("books").find({ _id: { $in: ids.map((i) => new ObjectId(i)) } }, { projection: { title: 1 } }).toArray();
  const titles = new Map(found.map((b) => [b._id.toHexString(), String(b.title)]));

  const people = new Map<string, VisitorRow>();
  const daily = new Map<string, Set<string>>();
  for (let i = 0; i < days; i++) daily.set(dayOf(new Date(since.getTime() + i * 864e5)), new Set());
  const books = new Map<string, { viewed: Set<string>; checkout: Set<string>; bought: Set<string> }>();
  let views = 0;

  for (const e of events) {
    let p = people.get(e.visitor);
    if (!p) {
      p = { id: e.visitor, first: e.at.toISOString(), last: "", source: "Direct", device: e.device, stage: "browsed", books: [], steps: [] };
      people.set(e.visitor, p);
    }
    p.last = e.at.toISOString();
    if (e.source && p.source === "Direct") p.source = e.source;
    const stage = STAGE_OF[e.type];
    if (stage && ORDER.indexOf(stage) > ORDER.indexOf(p.stage)) p.stage = stage;
    const title = e.bookId ? titles.get(e.bookId) : undefined;
    if (title && !p.books.includes(title)) p.books.push(title);
    p.steps.push({ type: e.type, path: e.path, book: title, detail: e.detail, at: p.last });

    daily.get(dayOf(e.at))?.add(e.visitor);
    if (e.type === "view") views++;
    if (title) {
      let b = books.get(title);
      if (!b) books.set(title, (b = { viewed: new Set(), checkout: new Set(), bought: new Set() }));
      b.viewed.add(e.visitor);
      if (stage) b.checkout.add(e.visitor);
      if (e.type === "paid") b.bought.add(e.visitor);
    }
  }

  const all = [...people.values()];
  const reached = (s: VisitorStage) => all.filter((p) => ORDER.indexOf(p.stage) >= ORDER.indexOf(s)).length;
  // Newest first. Everyone who started checkout is kept, browsers only up to a point.
  all.sort((a, b) => b.last.localeCompare(a.last));
  const rows = [...all.filter((p) => p.stage !== "browsed").slice(0, 300), ...all.filter((p) => p.stage === "browsed").slice(0, 200)]
    .sort((a, b) => b.last.localeCompare(a.last))
    .map((p) => ({ ...p, steps: p.steps.slice(-60) }));

  const report: VisitorReport = {
    totals: { visitors: all.length, views, checkout: reached("checkout"), tried: reached("tried"), bought: reached("bought") },
    daily: [...daily].map(([day, set]) => ({ day, visitors: set.size })),
    books: [...books].map(([title, b]) => ({ title, viewed: b.viewed.size, checkout: b.checkout.size, bought: b.bought.size }))
      .sort((a, b) => b.viewed - a.viewed),
    visitors: rows,
    capped: events.length === LIMIT,
  };
  return Response.json(report, { headers: { "cache-control": "no-store" } });
}
