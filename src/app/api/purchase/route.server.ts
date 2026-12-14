import { createHash, randomBytes } from "node:crypto";
import { MongoServerError, ObjectId } from "mongodb";
import { getBookForSale } from "@/lib/books";
import { getDb } from "@/lib/db";
import { emailEnabled } from "@/lib/email";
import { paymentMethods } from "@/lib/payments/methods";
import { checkPayment, cleanReference, PaymentError, referenceKey, verifyPayment } from "@/lib/payments/veripay";
import type { PaymentMethodId } from "@/lib/types";

export const maxDuration = 60;

const hash = (t: string) => createHash("sha256").update(t).digest("hex");

function issue() {
  const token = randomBytes(24).toString("base64url");
  return { token, tokenHash: hash(token) };
}

function result(token: string, expiresAt: Date, limit: number, used: number) {
  return Response.json({
    downloadUrl: `/api/download/${token}`,
    token,
    expiresAt: expiresAt.toISOString(),
    downloadsLeft: Math.max(limit - used, 0),
    canEmail: emailEnabled(),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const bookId = String(body.bookId ?? "");
    const method = String(body.method ?? "") as PaymentMethodId;
    if (!paymentMethods().some((m) => m.id === method)) throw new PaymentError("Please choose how you paid.");
    const item = await getBookForSale(bookId);
    if (!item || !item.pdfFileId) throw new PaymentError("This book isn't available right now.", 404);

    const reference = cleanReference(method, String(body.reference ?? ""));
    const key = referenceKey(method, reference);
    const db = await getDb();
    const orders = db.collection("orders");

    // The same receipt entered again for the same book gives a fresh link (same limits).
    const existing = await orders.findOne({ method, reference: key });
    if (existing) {
      if (String(existing.bookId) !== bookId) throw new PaymentError("That payment was already used for another book.", 409);
      if (existing.expiresAt < new Date() || existing.downloads >= existing.limit) {
        throw new PaymentError("That payment was already used and its download link has run out. Please contact the store.", 409);
      }
      const { token, tokenHash } = issue();
      await orders.updateOne({ _id: existing._id }, { $set: { tokenHash } });
      return result(token, existing.expiresAt, existing.limit, existing.downloads);
    }

    const price = item.book.finalPrice;
    const payment = await verifyPayment(method, reference);
    checkPayment(method, payment, price);

    const limit = Math.max(1, Number(process.env.DOWNLOAD_LIMIT || 5));
    const expiresAt = new Date(Date.now() + Math.max(1, Number(process.env.DOWNLOAD_TTL_HOURS || 48)) * 3600_000);
    const { token, tokenHash } = issue();
    try {
      await orders.insertOne({
        bookId: new ObjectId(bookId),
        bookTitle: item.book.title,
        method,
        reference: key,
        payer: payment.payer ?? null,
        amountPaid: payment.amount,
        price,
        listPrice: item.book.price,
        discountPercent: item.book.discountPercent,
        paidAt: payment.date ?? null,
        tokenHash,
        expiresAt,
        limit,
        downloads: 0,
        createdAt: new Date(),
      });
    } catch (e) {
      if (e instanceof MongoServerError && e.code === 11000) throw new PaymentError("That payment was already used.", 409);
      throw e;
    }
    return result(token, expiresAt, limit, 0);
  } catch (e) {
    if (e instanceof PaymentError) return Response.json({ error: e.message }, { status: e.status });
    console.error("purchase failed", e);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
