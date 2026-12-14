import { Binary, GridFSBucket, ObjectId } from "mongodb";
import { Readable } from "node:stream";
import { getDb } from "./db";

/**
 * Files live in MongoDB GridFS (private, never in a public folder).
 *
 * Proxies such as nginx limit request bodies, so the admin page uploads a
 * file in 3 MB pieces. Each piece is written straight into GridFS's chunk
 * collection; when all have arrived, the GridFS file record is written. The
 * result is an ordinary GridFS file.
 */
export const CHUNK_SIZE = 3 * 1024 * 1024;
export type Bucket = "pdfs" | "covers";
export const MAX_SIZE: Record<Bucket, number> = { pdfs: 300 * 1024 * 1024, covers: 8 * 1024 * 1024 };

export async function startUpload(bucket: Bucket, filename: string, length: number, contentType: string) {
  if (!Number.isInteger(length) || length <= 0 || length > MAX_SIZE[bucket]) throw new Error("File is too large or empty.");
  if (bucket === "pdfs" && contentType !== "application/pdf") throw new Error("Please choose a PDF file.");
  if (bucket === "covers" && !/^image\/(jpeg|png|webp|avif)$/.test(contentType)) throw new Error("Cover must be JPG, PNG, WebP or AVIF.");
  const db = await getDb();
  const _id = new ObjectId();
  await db.collection("uploads").insertOne({
    _id,
    bucket,
    filename: filename.slice(0, 200),
    length,
    contentType,
    chunkSize: CHUNK_SIZE,
    chunks: Math.ceil(length / CHUNK_SIZE),
    done: false,
    createdAt: new Date(),
  });
  return { fileId: _id.toHexString(), chunkSize: CHUNK_SIZE, chunks: Math.ceil(length / CHUNK_SIZE) };
}

export async function putChunk(fileId: string, n: number, data: Uint8Array) {
  const db = await getDb();
  const upload = await db.collection("uploads").findOne({ _id: new ObjectId(fileId) });
  if (!upload || upload.done) throw new Error("Upload not found.");
  if (!Number.isInteger(n) || n < 0 || n >= upload.chunks) throw new Error("Bad chunk number.");
  const isLast = n === upload.chunks - 1;
  const expected = isLast ? upload.length - CHUNK_SIZE * (upload.chunks - 1) : CHUNK_SIZE;
  if (data.byteLength !== expected) throw new Error(`Chunk ${n} should be ${expected} bytes.`);
  await db.collection(`${upload.bucket}.chunks`).replaceOne(
    { files_id: upload._id, n },
    { files_id: upload._id, n, data: new Binary(Buffer.from(data)) },
    { upsert: true },
  );
}

export async function finishUpload(fileId: string) {
  const db = await getDb();
  const _id = new ObjectId(fileId);
  const upload = await db.collection("uploads").findOne({ _id });
  if (!upload) throw new Error("Upload not found.");
  if (upload.done) return { fileId, length: upload.length, filename: upload.filename };
  const count = await db.collection(`${upload.bucket}.chunks`).countDocuments({ files_id: _id });
  if (count !== upload.chunks) throw new Error(`Only ${count} of ${upload.chunks} pieces arrived. Please try again.`);
  if (upload.bucket === "pdfs") {
    const first = await db.collection("pdfs.chunks").findOne({ files_id: _id, n: 0 });
    const head = Buffer.from((first?.data as Binary).buffer).subarray(0, 5).toString("latin1");
    if (head !== "%PDF-") {
      await db.collection("pdfs.chunks").deleteMany({ files_id: _id });
      await db.collection("uploads").deleteOne({ _id });
      throw new Error("That file is not a valid PDF.");
    }
  }
  await db.collection(`${upload.bucket}.files`).insertOne({
    _id,
    length: upload.length,
    chunkSize: upload.chunkSize,
    uploadDate: new Date(),
    filename: upload.filename,
    metadata: { contentType: upload.contentType },
  });
  await db.collection("uploads").updateOne({ _id }, { $set: { done: true } });
  return { fileId, length: upload.length as number, filename: upload.filename as string };
}

export async function fileInfo(bucket: Bucket, fileId: string) {
  const db = await getDb();
  return db.collection(`${bucket}.files`).findOne({ _id: new ObjectId(fileId) });
}

export async function openFile(bucket: Bucket, fileId: string): Promise<ReadableStream<Uint8Array>> {
  const db = await getDb();
  const stream = new GridFSBucket(db, { bucketName: bucket }).openDownloadStream(new ObjectId(fileId));
  return Readable.toWeb(stream) as unknown as ReadableStream<Uint8Array>;
}

export async function readFile(bucket: Bucket, fileId: string): Promise<Buffer> {
  const db = await getDb();
  const chunks: Buffer[] = [];
  for await (const c of new GridFSBucket(db, { bucketName: bucket }).openDownloadStream(new ObjectId(fileId))) {
    chunks.push(c as Buffer);
  }
  return Buffer.concat(chunks);
}

export async function deleteFile(bucket: Bucket, fileId: string | null | undefined) {
  if (!fileId || !ObjectId.isValid(fileId)) return;
  const db = await getDb();
  const _id = new ObjectId(fileId);
  await db.collection(`${bucket}.files`).deleteOne({ _id });
  await db.collection(`${bucket}.chunks`).deleteMany({ files_id: _id });
  await db.collection("uploads").deleteOne({ _id });
}
