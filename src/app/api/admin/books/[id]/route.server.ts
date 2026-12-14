import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/auth";
import { cleanBookInput } from "@/lib/books";
import { getDb } from "@/lib/db";
import { deleteFile, fileInfo } from "@/lib/storage";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, ctx: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await ctx.params;
  if (!ObjectId.isValid(id)) return Response.json({ error: "Not found." }, { status: 404 });
  try {
    const input = await req.json();
    const doc: Record<string, unknown> = { ...cleanBookInput(input), updatedAt: new Date() };
    const db = await getDb();
    const current = await db.collection("books").findOne({ _id: new ObjectId(id) });
    if (!current) return Response.json({ error: "Not found." }, { status: 404 });

    if (input.pdfFileId && input.pdfFileId !== current.pdfFileId?.toHexString()) {
      const pdf = ObjectId.isValid(input.pdfFileId) ? await fileInfo("pdfs", input.pdfFileId) : null;
      if (!pdf) throw new Error("The PDF upload didn't finish. Please upload it again.");
      Object.assign(doc, { pdfFileId: pdf._id, pdfName: pdf.filename, pdfSize: pdf.length });
    }
    if (input.coverFileId === null) doc.coverFileId = null;
    else if (input.coverFileId && input.coverFileId !== current.coverFileId?.toHexString()) {
      const cover = ObjectId.isValid(input.coverFileId) ? await fileInfo("covers", input.coverFileId) : null;
      if (!cover) throw new Error("The cover upload didn't finish. Please upload it again.");
      doc.coverFileId = cover._id;
    }
    await db.collection("books").updateOne({ _id: current._id }, { $set: doc });
    // Old files are removed once replaced.
    if (doc.pdfFileId && current.pdfFileId) await deleteFile("pdfs", current.pdfFileId.toHexString());
    if ("coverFileId" in doc && current.coverFileId) await deleteFile("covers", current.coverFileId.toHexString());
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}

export async function DELETE(req: Request, ctx: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await ctx.params;
  if (!ObjectId.isValid(id)) return Response.json({ error: "Not found." }, { status: 404 });
  const db = await getDb();
  const book = await db.collection("books").findOneAndDelete({ _id: new ObjectId(id) });
  if (book) {
    await deleteFile("pdfs", book.pdfFileId?.toHexString());
    await deleteFile("covers", book.coverFileId?.toHexString());
  }
  return Response.json({ ok: true });
}
