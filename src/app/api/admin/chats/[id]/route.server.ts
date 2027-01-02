import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/auth";
import { chats, cleanMessage, toClient } from "@/lib/chat";

type Ctx = { params: Promise<{ id: string }> };
const missing = () => Response.json({ error: "That chat is gone." }, { status: 404 });

/** Opening a chat marks it read. */
export async function GET(req: Request, ctx: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await ctx.params;
  if (!ObjectId.isValid(id)) return missing();
  const chat = await (await chats()).findOneAndUpdate({ _id: new ObjectId(id) }, { $set: { unread: 0 } });
  return chat ? Response.json({ messages: toClient(chat.messages) }) : missing();
}

export async function POST(req: Request, ctx: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await ctx.params;
  if (!ObjectId.isValid(id)) return missing();
  const text = cleanMessage((await req.json().catch(() => ({}))).text);
  if (!text) return Response.json({ error: "Write a reply first." }, { status: 400 });
  const now = new Date();
  const chat = await (await chats()).findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $push: { messages: { from: "admin", text, at: now } }, $set: { lastText: text, lastFrom: "admin", unread: 0, updatedAt: now } },
    { returnDocument: "after" },
  );
  return chat ? Response.json({ messages: toClient(chat.messages) }) : missing();
}

export async function DELETE(req: Request, ctx: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await ctx.params;
  if (!ObjectId.isValid(id)) return missing();
  await (await chats()).deleteOne({ _id: new ObjectId(id) });
  return Response.json({ ok: true });
}
