import { MongoClient, type Db } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var __mongoClient: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var __mongoIndexes: Promise<void> | undefined;
}

export function hasDatabase(): boolean {
  return !!process.env.MONGODB_URI;
}

export async function getDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  if (!globalThis.__mongoClient) {
    globalThis.__mongoClient = new MongoClient(uri, { maxPoolSize: 10 }).connect();
  }
  const client = await globalThis.__mongoClient;
  const db = client.db(process.env.MONGODB_DB || "bookstore");
  if (!globalThis.__mongoIndexes) {
    globalThis.__mongoIndexes = ensureIndexes(db).catch((e) => {
      globalThis.__mongoIndexes = undefined;
      throw e;
    });
  }
  await globalThis.__mongoIndexes;
  return db;
}

async function ensureIndexes(db: Db) {
  await Promise.all([
    db.collection("books").createIndex({ published: 1, createdAt: -1 }),
    db.collection("orders").createIndex({ method: 1, reference: 1 }, { unique: true }),
    db.collection("orders").createIndex({ tokenHash: 1 }, { unique: true, sparse: true }),
    db.collection("chats").createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection("chats").createIndex({ updatedAt: -1 }),
    // Visit history is deleted after 90 days.
    db.collection("events").createIndex({ at: 1 }, { expireAfterSeconds: 90 * 86400 }),
    db.collection("pdfs.chunks").createIndex({ files_id: 1, n: 1 }, { unique: true }),
    db.collection("covers.chunks").createIndex({ files_id: 1, n: 1 }, { unique: true }),
  ]);
}
