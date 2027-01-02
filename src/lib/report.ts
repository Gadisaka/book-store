import type { ObjectId } from "mongodb";
import { formatPrice } from "./catalog";
import { getDb } from "./db";
import { notify } from "./telegram";

const DAY = 86400_000;
const ID = "report" as unknown as ObjectId;

/** The latest Monday 09:00 in Addis Ababa (06:00 UTC) that has passed. */
export function reportSlot(now: Date): Date {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 6));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  if (d > now) d.setTime(d.getTime() - 7 * DAY);
  return d;
}

export async function weeklyReport(until: Date): Promise<string> {
  const db = await getDb();
  const since = new Date(until.getTime() - 7 * DAY);
  const range = { $gte: since, $lt: until };
  const [sales, messages, waiting] = await Promise.all([
    db.collection("orders").find({ createdAt: range }).toArray(),
    db.collection("chats").aggregate<{ n: number; people: number }>([
      { $unwind: "$messages" },
      { $match: { "messages.from": "user", "messages.at": range } },
      { $group: { _id: "$_id", n: { $sum: 1 } } },
      { $group: { _id: null, n: { $sum: "$n" }, people: { $sum: 1 } } },
    ]).next(),
    db.collection("chats").countDocuments({ lastFrom: "user" }),
  ]);
  const byBook = new Map<string, number>();
  for (const s of sales) byBook.set(s.bookTitle, (byBook.get(s.bookTitle) ?? 0) + 1);
  const top = [...byBook].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Addis_Ababa" });
  return [
    `📊 Weekly report, ${day(since)} to ${day(until)}`,
    "",
    `Books sold: ${sales.length}`,
    `Income: ${formatPrice(sales.reduce((sum, s) => sum + (s.amountPaid ?? 0), 0))}`,
    ...(top.length ? ["", "Top books:", ...top.map(([t, n]) => `• ${t} (${n})`)] : []),
    "",
    `Messages: ${messages?.n ?? 0} from ${messages?.people ?? 0} visitors`,
    `Chats waiting for a reply: ${waiting}`,
  ].join("\n");
}

/** Sends last week's report once, on or after Monday morning. */
export async function sendReportIfDue(now = new Date()) {
  const slot = reportSlot(now);
  const settings = (await getDb()).collection("settings");
  const doc = await settings.findOne({ _id: ID });
  if (!doc) {
    // First start: the first report goes out next Monday.
    await settings.updateOne({ _id: ID }, { $setOnInsert: { slot } }, { upsert: true });
    return;
  }
  // Claim the week before sending, so it can't go out twice.
  const claim = await settings.updateOne({ _id: ID, slot: { $lt: slot } }, { $set: { slot } });
  if (!claim.modifiedCount) return;
  if (!(await notify(await weeklyReport(slot)))) await settings.updateOne({ _id: ID }, { $set: { slot: doc.slot } });
}
