import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const db = await getDb();
  const docs = await db.collection("orders").find({}).sort({ createdAt: -1 }).limit(200).toArray();
  return Response.json({
    orders: docs.map((o) => ({
      id: o._id.toHexString(),
      bookTitle: o.bookTitle,
      method: o.method,
      reference: o.reference,
      payer: o.payer,
      amountPaid: o.amountPaid,
      price: o.price,
      downloads: o.downloads,
      limit: o.limit,
      email: o.email ?? null,
      createdAt: o.createdAt,
    })),
  });
}
