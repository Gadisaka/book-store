import { createHash, randomBytes } from "node:crypto";
import { MongoServerError, ObjectId, type Document, type WithId } from "mongodb";
import { record, visitorId } from "@/lib/analytics";
import { getBookForSale } from "@/lib/books";
import { getDb } from "@/lib/db";
import { formatPrice } from "@/lib/catalog";
import { emailEnabled } from "@/lib/email";
import { notify } from "@/lib/telegram";
import { paymentMethods } from "@/lib/payments/methods";
import { checkPayment, cleanReference, PaymentError, receiptKey, referenceKey, verifyPayment } from "@/lib/payments/veripay";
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
  const body = await req.json().catch(() => ({}));
  const note = (type: "paid" | "failed", detail?: string) => {
    const id = String(body.bookId ?? "");
    const bookId = /^[a-f0-9]{24}$/.test(id) ? id : undefined;
    // Not awaited: the buyer shouldn't wait for this.
    void record(req, { visitor: visitorId(body.visitor), type, path: bookId ? `/books/${bookId}` : "/", ...(bookId && { bookId }), ...(detail && { detail }) });
  };
  try {
    const bookId = String(body.bookId ?? "");
    const method = String(body.method ?? "") as PaymentMethodId;
    const store = (await paymentMethods()).find((m) => m.id === method);
    if (!store) throw new PaymentError("Please choose how you paid.");
    const item = await getBookForSale(bookId);
    if (!item || !item.pdfFileId) throw new PaymentError("This book isn't available right now.", 404);

    const reference = cleanReference(method, String(body.reference ?? ""));
    const db = await getDb();
    const orders = db.collection("orders");

    // The same receipt entered again for the same book gives a fresh link (same limits).
    const reissue = async (existing: WithId<Document>) => {
      if (String(existing.bookId) !== bookId) throw new PaymentError("That payment was already used for another book.", 409);
      if (existing.expiresAt < new Date() || existing.downloads >= existing.limit) {
        throw new PaymentError("That payment was already used and its download link has run out. Please contact the store.", 409);
      }
      const { token, tokenHash } = issue();
      await orders.updateOne({ _id: existing._id }, { $set: { tokenHash } });
      return result(token, existing.expiresAt, existing.limit, existing.downloads);
    };
    const typed = await orders.findOne({ method, reference: referenceKey(method, reference) });
    if (typed) return await reissue(typed);

    const price = item.book.finalPrice;
    const payment = await verifyPayment(store, reference);
    // Orders are stored under the receipt's own number, so a payment counts once
    // even if it is entered a second time in another form.
    const key = receiptKey(method, payment);
    const used = await orders.findOne({ method, reference: key });
    if (used) return await reissue(used);
    checkPayment(store, payment, price);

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
    void notify(`💰 Book sold\n\n${item.book.title}\n${formatPrice(payment.amount)} by ${store.label}${payment.payer ? `\nPayer: ${payment.payer}` : ""}\nReference: ${key}`);
    note("paid", store.label);
    return result(token, expiresAt, limit, 0);
  } catch (e) {
    if (e instanceof PaymentError) {
      note("failed", e.message.slice(0, 120));
      return Response.json({ error: e.message }, { status: e.status });
    }
    console.error("purchase failed", e);
    note("failed", "Something went wrong");
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
