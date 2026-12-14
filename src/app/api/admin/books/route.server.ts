import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/auth";
import { adminListBooks, cleanBookInput } from "@/lib/books";
import { getDb } from "@/lib/db";
import { fileInfo } from "@/lib/storage";

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  return Response.json({ books: await adminListBooks() });
}

export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  try {
    const input = await req.json();
    const doc = cleanBookInput(input);
    if (!input.pdfFileId || !ObjectId.isValid(input.pdfFileId)) throw new Error("Please upload the book's PDF.");
    const pdf = await fileInfo("pdfs", input.pdfFileId);
    if (!pdf) throw new Error("The PDF upload didn't finish. Please upload it again.");
    const cover = input.coverFileId && ObjectId.isValid(input.coverFileId) ? await fileInfo("covers", input.coverFileId) : null;
    const now = new Date();
    const db = await getDb();
    const r = await db.collection("books").insertOne({
      ...doc,
      pdfFileId: pdf._id,
      pdfName: pdf.filename,
      pdfSize: pdf.length,
      coverFileId: cover?._id ?? null,
      createdAt: now,
      updatedAt: now,
    });
    return Response.json({ id: r.insertedId.toHexString() });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
