import { requireAdmin } from "@/lib/auth";
import { chats } from "@/lib/chat";

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const docs = await (await chats()).find({}, { projection: { messages: 0, tokenHash: 0 } }).sort({ updatedAt: -1 }).limit(100).toArray();
  return Response.json({
    chats: docs.map((c) => ({ id: c._id.toHexString(), lastText: c.lastText, lastFrom: c.lastFrom, unread: c.unread, page: c.page, updatedAt: c.updatedAt.toISOString() })),
  });
}
