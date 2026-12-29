import type { ObjectId } from "mongodb";
import { getDb, hasDatabase } from "../db";
import type { PaymentMethodId, StoreAccounts } from "../types";

/**
 * The accounts buyers pay. Saved from the admin page (Payments tab); until
 * something is saved there, the STORE_* lines in .env are used.
 */
function fromEnv(): StoreAccounts {
  const one = (account = "", name = "") => ({ account: account.trim(), name: name.trim(), enabled: !!(account.trim() && name.trim()) });
  return {
    telebirr: one(process.env.STORE_TELEBIRR_NUMBER, process.env.STORE_TELEBIRR_NAME),
    cbe: one(process.env.STORE_CBE_ACCOUNT, process.env.STORE_CBE_NAME),
  };
}

const ID = "accounts" as unknown as ObjectId;

export async function getAccounts(): Promise<StoreAccounts> {
  if (!hasDatabase()) return fromEnv();
  const db = await getDb();
  const doc = await db.collection("settings").findOne({ _id: ID });
  if (!doc) return fromEnv();
  const one = (m: PaymentMethodId) => ({
    account: String(doc[m]?.account ?? ""),
    name: String(doc[m]?.name ?? ""),
    enabled: !!(doc[m]?.enabled && doc[m]?.account && doc[m]?.name),
  });
  return { telebirr: one("telebirr"), cbe: one("cbe") };
}

export async function saveAccounts(accounts: StoreAccounts) {
  const db = await getDb();
  await db.collection("settings").updateOne({ _id: ID }, { $set: { ...accounts, updatedAt: new Date() } }, { upsert: true });
}

/** Validates admin input. A typo here would send buyers' money elsewhere, so it is strict. */
export function cleanAccounts(input: unknown): StoreAccounts {
  const src = (input ?? {}) as Record<string, { account?: unknown; name?: unknown; enabled?: unknown } | undefined>;
  const one = (m: PaymentMethodId, label: string, check: (v: string) => string) => {
    const raw = String(src[m]?.account ?? "").replace(/[\s-]/g, "").slice(0, 40);
    const name = String(src[m]?.name ?? "").replace(/\s+/g, " ").trim().slice(0, 100);
    const enabled = !!src[m]?.enabled;
    if (enabled && !raw) throw new Error(`Enter the ${label} account, or turn ${label} off.`);
    if (enabled && !name) throw new Error(`Enter the ${label} account name, or turn ${label} off.`);
    if (name && !/^[A-Za-z0-9 .,'&/()-]*[A-Za-z]{2}[A-Za-z0-9 .,'&/()-]*$/.test(name)) {
      throw new Error(`Write the ${label} name in English letters, as it appears on a receipt.`);
    }
    return { account: raw ? check(raw) : "", name, enabled };
  };
  return {
    telebirr: one("telebirr", "Telebirr", (v) => {
      const m = v.match(/^(?:\+?251|0)?([79]\d{8})$/);
      if (!m) throw new Error("A Telebirr number looks like 0912345678.");
      return `0${m[1]}`;
    }),
    cbe: one("cbe", "CBE", (v) => {
      if (!/^1\d{12}$/.test(v)) throw new Error("A CBE account number has 13 digits and starts with 1.");
      return v;
    }),
  };
}
