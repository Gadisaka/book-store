import { getDb } from "./db";

/** Steps a browser may report. "paid" and "failed" are only written by the server. */
export const CLIENT_EVENTS = ["view", "search", "checkout", "pay"] as const;
export type EventType = (typeof CLIENT_EVENTS)[number] | "paid" | "failed";

export interface EventDoc {
  visitor: string;
  type: EventType;
  path: string;
  bookId?: string;
  detail?: string;
  source?: string;
  device: "phone" | "computer";
  at: Date;
}

export const KEEP_DAYS = 90;

export const visitorId = (v: unknown) => (typeof v === "string" && /^[a-z0-9-]{16,40}$/i.test(v) ? v : "");

export async function record(req: Request, event: Omit<EventDoc, "at" | "device">) {
  const ua = req.headers.get("user-agent") ?? "";
  // Link previews and crawlers aren't people.
  if (!event.visitor || /bot|crawl|spider|preview|facebookexternalhit|headless/i.test(ua)) return;
  try {
    const device = /mobi|android|iphone|ipad/i.test(ua) ? "phone" : "computer";
    await (await getDb()).collection<EventDoc>("events").insertOne({ ...event, device, at: new Date() });
  } catch (e) {
    // Counting visitors must never break the store.
    console.error("event not recorded", e);
  }
}
