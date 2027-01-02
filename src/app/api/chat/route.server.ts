import { randomBytes } from "node:crypto";
import { chats, cleanMessage, hashToken, MAX_THREAD, toClient } from "@/lib/chat";
import { siteUrl } from "@/lib/config";
import { tooMany } from "@/lib/rate-limit";
import { notify } from "@/lib/telegram";

const tokenOf = (req: Request) => {
  const t = req.headers.get("x-chat") ?? "";
  return /^[\w-]{32}$/.test(t) ? t : "";
};

const noStore = { headers: { "cache-control": "no-store" } };

export async function GET(req: Request) {
  const token = tokenOf(req);
  const chat = token ? await (await chats()).findOne({ tokenHash: hashToken(token) }) : null;
  return Response.json({ messages: toClient(chat?.messages) }, noStore);
}

export async function POST(req: Request) {
  // A JSON content type can't be sent from another website without permission.
  if (!req.headers.get("content-type")?.startsWith("application/json")) return Response.json({ error: "Bad request." }, { status: 400 });
  const body = await req.json().catch(() => ({}));
  const text = cleanMessage(body.text);
  if (!text) return Response.json({ error: "Write a message first." }, { status: 400 });
  const slow = () => Response.json({ error: "Too many messages. Please wait a few minutes." }, { status: 429 });
  if (tooMany(req, "message", 20, 10 * 60_000)) return slow();

  const page = typeof body.page === "string" && body.page.startsWith("/") ? body.page.slice(0, 200) : "/";
  const col = await chats();
  const now = new Date();
  const message = { from: "user" as const, text, at: now };
  let token = tokenOf(req);
  let chat = token
    ? await col.findOneAndUpdate(
        { tokenHash: hashToken(token), [`messages.${MAX_THREAD - 1}`]: { $exists: false } },
        { $push: { messages: message }, $set: { lastText: text, lastFrom: "user", page, updatedAt: now }, $inc: { unread: 1 } },
        { returnDocument: "after" },
      )
    : null;
  if (!chat) {
    if (tooMany(req, "new-chat", 5, 60 * 60_000)) return slow();
    token = randomBytes(24).toString("base64url");
    chat = { tokenHash: hashToken(token), page, messages: [message], lastText: text, lastFrom: "user", unread: 1, createdAt: now, updatedAt: now } as never;
    await col.insertOne(chat!);
  }
  // Not awaited: the visitor shouldn't wait for Telegram.
  void notify(`💬 New message on the store\n\n${text}\n\nPage: ${siteUrl()}${page}\nReply: ${siteUrl()}/admin`);
  return Response.json({ token, messages: toClient(chat!.messages) }, noStore);
}
