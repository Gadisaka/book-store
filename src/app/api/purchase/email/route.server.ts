import { createHash } from "node:crypto";
import { getDb } from "@/lib/db";
import { emailEnabled, sendDownloadEmail } from "@/lib/email";
import { siteUrl } from "@/lib/config";

export async function POST(req: Request) {
  if (!emailEnabled()) return Response.json({ error: "Email isn't available." }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const token = String(body.token ?? "");
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  const db = await getDb();
  const order = await db.collection("orders").findOne({ tokenHash: createHash("sha256").update(token).digest("hex") });
  if (!order || order.expiresAt < new Date()) return Response.json({ error: "This link has expired." }, { status: 404 });
  if ((order.emailsSent ?? 0) >= 3) return Response.json({ error: "This link was already emailed." }, { status: 429 });
  try {
    await sendDownloadEmail(email, order.bookTitle, `${siteUrl()}/api/download/${token}`, order.expiresAt, order.limit);
  } catch {
    return Response.json({ error: "We couldn't send the email. Please download now instead." }, { status: 502 });
  }
  await db.collection("orders").updateOne({ _id: order._id }, { $set: { email }, $inc: { emailsSent: 1 } });
  return Response.json({ ok: true });
}
