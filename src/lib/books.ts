import { ObjectId, type Document } from "mongodb";
import { IS_STATIC } from "./config";
import { getDb, hasDatabase } from "./db";
import { priceFor } from "./pricing";
import { SAMPLE_BOOKS, SAMPLE_SALE, type SampleBook } from "./sample-books";
import type { AdminBook, Book, BookDiscount, BookInput, StoreSale } from "./types";
import { CATEGORIES, LANGUAGES } from "./catalog";

/** True when the store shows sample books (Pages preview, or no database set). */
export function usingSamples(): boolean {
  return IS_STATIC || !hasDatabase();
}

async function dynamicRender() {
  if (!IS_STATIC) {
    const { connection } = await import("next/server");
    await connection();
  }
}

/* ---------- store-wide sale ---------- */

export async function getStoreSale(): Promise<StoreSale | null> {
  if (usingSamples()) return SAMPLE_SALE;
  const db = await getDb();
  const doc = await db.collection("settings").findOne({ _id: "sale" as unknown as ObjectId });
  if (!doc) return null;
  return {
    active: !!doc.active,
    percent: Number(doc.percent) || 0,
    label: String(doc.label || "Sale"),
    labelAm: doc.labelAm ? String(doc.labelAm) : undefined,
    categories: Array.isArray(doc.categories) ? doc.categories.map(String) : [],
    start: doc.start ?? null,
    end: doc.end ?? null,
  };
}

export async function saveStoreSale(sale: StoreSale) {
  const db = await getDb();
  await db.collection("settings").updateOne(
    { _id: "sale" as unknown as ObjectId },
    { $set: { ...sale, updatedAt: new Date() } },
    { upsert: true },
  );
}

/* ---------- mapping ---------- */

function fromSample(s: SampleBook, sale: StoreSale | null): Book {
  return {
    id: s.id,
    title: s.title,
    subtitle: s.subtitle,
    author: s.author,
    authorBio: s.authorBio,
    description: s.description,
    excerpt: s.excerpt,
    highlights: s.highlights ?? [],
    category: s.category,
    language: s.language,
    price: s.price,
    ...priceFor(s.price, s.category, s.discount, sale),
    pages: s.pages,
    year: s.year,
    publisher: s.publisher,
    tags: s.tags,
    featured: s.featured,
    coverUrl: null,
    fileSize: s.fileSize,
    createdAt: s.createdAt,
  };
}

function fromDoc(d: Document, sale: StoreSale | null): Book {
  const discount: BookDiscount = d.discount ?? { percent: 0 };
  return {
    id: d._id.toHexString(),
    title: d.title,
    subtitle: d.subtitle || undefined,
    author: d.author,
    authorBio: d.authorBio || undefined,
    description: d.description || "",
    excerpt: d.excerpt || undefined,
    highlights: d.highlights ?? [],
    category: d.category,
    language: d.language || "am",
    price: d.price,
    ...priceFor(d.price, d.category, discount, sale),
    pages: d.pages || undefined,
    year: d.year || undefined,
    publisher: d.publisher || undefined,
    isbn: d.isbn || undefined,
    tags: d.tags ?? [],
    featured: !!d.featured,
    coverUrl: d.coverFileId ? `/api/covers/${d.coverFileId.toHexString()}` : null,
    fileSize: d.pdfSize || undefined,
    createdAt: (d.createdAt as Date).toISOString(),
  };
}

/* ---------- store reads ---------- */

export async function listBooks(): Promise<Book[]> {
  await dynamicRender();
  const sale = await getStoreSale();
  if (usingSamples()) {
    return [...SAMPLE_BOOKS].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((s) => fromSample(s, sale));
  }
  const db = await getDb();
  const docs = await db.collection("books").find({ published: true }).sort({ createdAt: -1 }).limit(1000).toArray();
  return docs.map((d) => fromDoc(d, sale));
}

export async function getBook(id: string): Promise<Book | null> {
  await dynamicRender();
  const sale = await getStoreSale();
  if (usingSamples()) {
    const s = SAMPLE_BOOKS.find((b) => b.id === id);
    return s ? fromSample(s, sale) : null;
  }
  if (!ObjectId.isValid(id)) return null;
  const db = await getDb();
  const d = await db.collection("books").findOne({ _id: new ObjectId(id), published: true });
  return d ? fromDoc(d, sale) : null;
}

/** Used by the payment and download routes; includes the private PDF id. */
export async function getBookForSale(id: string) {
  if (!ObjectId.isValid(id)) return null;
  const db = await getDb();
  const d = await db.collection("books").findOne({ _id: new ObjectId(id), published: true });
  if (!d) return null;
  const sale = await getStoreSale();
  return { book: fromDoc(d, sale), pdfFileId: d.pdfFileId as ObjectId | undefined, pdfName: d.pdfName as string | undefined };
}

/* ---------- admin ---------- */

export async function adminListBooks(): Promise<AdminBook[]> {
  const db = await getDb();
  const sale = await getStoreSale();
  const docs = await db.collection("books").find({}).sort({ createdAt: -1 }).toArray();
  const sales = await db
    .collection("orders")
    .aggregate<{ _id: ObjectId; n: number }>([{ $group: { _id: "$bookId", n: { $sum: 1 } } }])
    .toArray();
  const salesBy = new Map(sales.map((s) => [String(s._id), s.n]));
  return docs.map((d) => ({
    ...fromDoc(d, sale),
    discount: d.discount ?? { percent: 0 },
    published: !!d.published,
    hasPdf: !!d.pdfFileId,
    pdfName: d.pdfName,
    coverFileId: d.coverFileId ? d.coverFileId.toHexString() : null,
    pdfFileId: d.pdfFileId ? d.pdfFileId.toHexString() : null,
    sales: salesBy.get(d._id.toHexString()) ?? 0,
  }));
}

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const optStr = (v: unknown, max = 200) => str(v, max) || undefined;
const optNum = (v: unknown) => {
  const n = Number(v);
  return v === "" || v === null || v === undefined || !Number.isFinite(n) ? undefined : n;
};
const optDate = (v: unknown) => {
  if (typeof v !== "string" || !v) return null;
  const t = Date.parse(v);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
};

/** Validates admin input into a stored document (without file ids). */
export function cleanBookInput(input: BookInput) {
  const title = str(input.title, 200);
  const author = str(input.author, 120);
  const price = Number(input.price);
  if (!title) throw new Error("Title is required.");
  if (!author) throw new Error("Author is required.");
  if (!Number.isFinite(price) || price < 1 || price > 100000) throw new Error("Price must be between 1 and 100,000 ETB.");
  const category = CATEGORIES.some((c) => c.slug === input.category) ? input.category : "fiction";
  const language = LANGUAGES.some((l) => l.code === input.language) ? input.language : "am";
  const percent = Math.min(Math.max(Math.round(Number(input.discountPercent) || 0), 0), 95);
  return {
    title,
    subtitle: optStr(input.subtitle, 200),
    author,
    authorBio: optStr(input.authorBio, 2000),
    description: str(input.description, 10000),
    excerpt: optStr(input.excerpt, 6000),
    highlights: (input.highlights ?? []).map((h) => str(h, 160)).filter(Boolean).slice(0, 8),
    category,
    language,
    price: Math.round(price * 100) / 100,
    pages: optNum(input.pages),
    year: optNum(input.year),
    publisher: optStr(input.publisher, 120),
    isbn: optStr(input.isbn, 40),
    tags: (input.tags ?? []).map((t) => str(t, 40)).filter(Boolean).slice(0, 12),
    featured: !!input.featured,
    published: input.published !== false,
    discount: { percent, start: optDate(input.discountStart), end: optDate(input.discountEnd) },
  };
}
