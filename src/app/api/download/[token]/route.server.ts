import { createHash } from "node:crypto";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { fileInfo, openFile } from "@/lib/storage";

export const maxDuration = 60;

function page(message: string, status: number) {
  return new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Download</title>
<body style="font-family:system-ui,'Noto Sans Ethiopic',sans-serif;background:#f4f6f5;color:#1c2321;display:grid;place-items:center;min-height:100vh;margin:0">
<div style="background:#fff;padding:32px;border-radius:16px;max-width:420px;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.08)">
<h1 style="font-size:20px;margin:0 0 8px">${message}</h1><p style="color:#5b6660;margin:0 0 20px">If you paid and need help, contact the store with your transaction number.</p>
<a href="/" style="color:#15803d;font-weight:600">Back to the store</a></div></body>`,
    { status, headers: { "content-type": "text/html; charset=utf-8" } },
  );
}

export async function GET(_req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const db = await getDb();
  const tokenHash = createHash("sha256").update(token).digest("hex");
  // Count the download atomically, only while the link is valid.
  const order = await db.collection("orders").findOneAndUpdate(
    { tokenHash, expiresAt: { $gt: new Date() }, $expr: { $lt: ["$downloads", "$limit"] } },
    { $inc: { downloads: 1 }, $set: { lastDownloadAt: new Date() } },
    { returnDocument: "after" },
  );
  if (!order) return page("This download link has expired or was used up.", 410);
  const book = await db.collection("books").findOne({ _id: new ObjectId(String(order.bookId)) });
  if (!book?.pdfFileId) return page("This book file isn't available right now.", 404);
  const id = book.pdfFileId.toHexString();
  const info = await fileInfo("pdfs", id);
  if (!info) return page("This book file isn't available right now.", 404);
  const name = (book.pdfName as string | undefined)?.replace(/[^\p{L}\p{N} ._-]/gu, "").trim() || "book.pdf";
  return new Response(await openFile("pdfs", id), {
    headers: {
      "content-type": "application/pdf",
      "content-length": String(info.length),
      "content-disposition": `attachment; filename="book.pdf"; filename*=UTF-8''${encodeURIComponent(name.endsWith(".pdf") ? name : `${name}.pdf`)}`,
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex",
    },
  });
}
