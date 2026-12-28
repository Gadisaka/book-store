import type { PaymentMethodId } from "../types";

/**
 * Payment check through VeriPay (https://veripay-1.app.aletcloud.com/docs).
 *
 * The buyer pays the store's Telebirr number or CBE account, then enters the
 * transaction reference (Telebirr) or the reference / receipt link (CBE). We
 * call POST {VERIPAY_URL}/verify with the x-veripay-key header and check the
 * real receipt: it must be completed, paid to the store, at least the book's
 * price, and recent.
 */

export interface VerifiedPayment {
  reference: string;
  payer?: string;
  receiver?: string;
  receiverAccount?: string;
  amount: number;
  date?: Date;
  raw: unknown;
}

export class PaymentError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

const digits = (s: string | undefined) => (s ?? "").replace(/\D/g, "");

function parseAmount(v: unknown): number | undefined {
  if (typeof v === "number") return v;
  if (typeof v !== "string") return undefined;
  const n = Number.parseFloat(v.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : undefined;
}

/** Telebirr gives "20/07/2026 09:14:11" (East Africa Time); CBE gives ISO. */
function parseDate(v: unknown): Date | undefined {
  if (typeof v !== "string" || !v) return undefined;
  const m = v.match(/^(\d{2})[/-](\d{2})[/-](\d{4})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
  if (m) {
    const [, dd, mm, yyyy, hh, mi, ss] = m;
    return new Date(`${yyyy}-${mm}-${dd}T${hh}:${mi}:${ss ?? "00"}+03:00`);
  }
  const t = Date.parse(v);
  return Number.isFinite(t) ? new Date(t) : undefined;
}

/** Cleans what the buyer typed. Returns the reference to send to VeriPay. */
export function cleanReference(method: PaymentMethodId, input: string): string {
  const v = input.trim();
  if (method === "telebirr") {
    const ref = v.toUpperCase().replace(/\s/g, "");
    if (!/^[A-Z0-9]{10}$/.test(ref)) throw new PaymentError("A Telebirr transaction number has 10 letters and numbers, like CE2513001X.");
    return ref;
  }
  // CBE: FT reference, or the receipt link from the SMS / app.
  if (/^https?:\/\//i.test(v)) {
    const url = new URL(v);
    if (!/^(apps\.cbe\.com\.et|mbreciept\.cbe\.com\.et)$/i.test(url.hostname)) {
      throw new PaymentError("Please paste the CBE receipt link from your SMS, or the FT reference.");
    }
    return v;
  }
  const ref = v.toUpperCase().replace(/\s/g, "");
  if (/^FT[A-Z0-9]{10}$/.test(ref)) return ref;
  if (/^[A-Za-z0-9-]{15,40}$/.test(v)) return v; // new CBE receipt token
  throw new PaymentError("A CBE reference starts with FT and has 12 characters, like FT2513001V2G. You can also paste the receipt link.");
}

/** Key for looking up an earlier order from what the buyer typed. */
export function referenceKey(method: PaymentMethodId, ref: string): string {
  if (method === "cbe") {
    const m = ref.match(/id=(FT[A-Z0-9]{10})/i) ?? ref.match(/^(FT[A-Z0-9]{10})$/i);
    if (m) return m[1].toUpperCase();
    const t = ref.match(/mbreciept\.cbe\.com\.et\/([A-Za-z0-9-]+)/i);
    if (t) return t[1];
  }
  return ref;
}

async function callVeripay(body: Record<string, string>): Promise<any> {
  const base = (process.env.VERIPAY_URL || "https://veripay-1.app.aletcloud.com").replace(/\/$/, "");
  const key = process.env.VERIPAY_API_KEY;
  if (!key) throw new PaymentError("Payments aren't set up yet. Please try again later.", 503);
  let res: Response;
  try {
    res = await fetch(`${base}/verify`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-veripay-key": key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(50_000),
      cache: "no-store",
    });
  } catch {
    throw new PaymentError("We couldn't reach the payment checker. Please try again in a minute.", 502);
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json?.success === false) {
    if (res.status === 404) throw new PaymentError("We couldn't find that transaction. Check the number and try again.", 404);
    if (res.status === 429) throw new PaymentError("Too many checks right now. Please try again in a minute.", 429);
    if (res.status === 401 || res.status === 403) throw new PaymentError("Payments aren't set up correctly. Please contact the store.", 503);
    if (res.status >= 500) throw new PaymentError("The bank's receipt service is slow right now. Please try again shortly.", 502);
    throw new PaymentError(typeof json?.error === "string" ? json.error : "We couldn't verify that payment.", 400);
  }
  return json;
}

export async function verifyPayment(method: PaymentMethodId, reference: string): Promise<VerifiedPayment> {
  if (method === "telebirr") {
    const json = await callVeripay({ reference });
    const d = json.data ?? json;
    const status = String(d.transactionStatus ?? "");
    if (status && status.toLowerCase() !== "completed") throw new PaymentError(`That Telebirr payment is "${status}", not completed.`);
    return {
      reference: d.receiptNo || reference,
      payer: d.payerName,
      receiver: d.creditedPartyName,
      receiverAccount: d.creditedPartyAccountNo,
      amount: parseAmount(d.settledAmount) ?? parseAmount(d.totalPaidAmount) ?? 0,
      date: parseDate(d.paymentDate),
      raw: d,
    };
  }
  // CBE: an FT reference needs the 8-digit account suffix (the store's account).
  const body: Record<string, string> = { reference };
  if (/^FT[A-Z0-9]{10}$/.test(reference)) {
    const acct = digits(process.env.STORE_CBE_ACCOUNT);
    if (acct.length < 8) throw new PaymentError("CBE payments aren't set up yet.", 503);
    body.suffix = acct.slice(-8);
  }
  const json = await callVeripay(body);
  const d = json.data ?? json;
  return {
    // Only an FT number can stand in for a missing one; a pasted link or token can't.
    reference: d.reference || (/^FT[A-Z0-9]{10}$/.test(reference) ? reference : ""),
    payer: d.payer,
    receiver: d.receiver,
    receiverAccount: d.receiverAccount,
    amount: parseAmount(d.amount) ?? 0,
    date: parseDate(d.date),
    raw: d,
  };
}

/**
 * The receipt's own number, so one payment has one key however it was entered
 * (a CBE payment can be typed as an FT reference or pasted as either link).
 */
export function receiptKey(method: PaymentMethodId, p: VerifiedPayment): string {
  const ref = String(p.reference ?? "").toUpperCase();
  const m = method === "cbe" ? ref.trim().match(/^FT[A-Z0-9]{10}(?![A-Z0-9])/) : ref.match(/^[A-Z0-9]{10}$/);
  if (!m) throw new PaymentError("We couldn't read that receipt's number. Please contact the store with your transaction number.");
  return m[0];
}

/**
 * Receipts hide the middle of the account ("251922***789", "1****8901"), so
 * the visible start and end must both match the store's account.
 */
function accountMatches(method: PaymentMethodId, account: string, shown: string): boolean {
  const own = digits(account);
  const forms = [own];
  if (method === "telebirr") {
    // The same phone number can be written 0922…, 922… or 251922…
    const local = own.replace(/^(251|0)(?=[79]\d{8}$)/, "");
    if (local.length === 9) forms.push(local, `0${local}`, `251${local}`);
  }
  const text = shown.replace(/[^\d*xX•]/g, "");
  const first = text.search(/[*xX•]/);
  if (first < 0) return text.length >= 4 && forms.includes(text);
  const head = text.slice(0, first);
  const tail = text.match(/\d*$/)![0];
  if (tail.length < 3 || head.length + tail.length < 4) return false;
  return forms.some((f) => f.length >= head.length + tail.length && f.startsWith(head) && f.endsWith(tail));
}

/** Same person or business, allowing for a missing middle/last name or a cut-off word. */
function nameMatches(own: string, shown: string): boolean {
  const words = (s: string) => s.toLowerCase().split(/[^a-z0-9ሀ-፿]+/).filter(Boolean);
  const same = (x: string, y: string) => x === y || (Math.min(x.length, y.length) >= 3 && (x.startsWith(y) || y.startsWith(x)));
  const [a, b] = [words(own), words(shown)];
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  if (short.length < Math.min(2, a.length) || !short.length) return false;
  return short.every((w) => long.some((l) => same(w, l)));
}

/** Checks the receipt was paid to the store, for enough, recently. */
export function checkPayment(method: PaymentMethodId, p: VerifiedPayment, price: number) {
  const account = method === "telebirr" ? process.env.STORE_TELEBIRR_NUMBER : process.env.STORE_CBE_ACCOUNT;
  const name = method === "telebirr" ? process.env.STORE_TELEBIRR_NAME : process.env.STORE_CBE_NAME;
  if (!account || !name) throw new PaymentError("Payments aren't set up correctly. Please contact the store.", 503);
  if (!p.receiver || !p.receiverAccount) {
    throw new PaymentError("We couldn't read who that payment went to. Please contact the store with your transaction number.");
  }
  if (!accountMatches(method, account, p.receiverAccount) || !nameMatches(name, p.receiver)) {
    throw new PaymentError("That payment didn't go to this store's account. Please check the details above.");
  }

  if (p.amount + 0.001 < price) {
    throw new PaymentError(`That payment was ${p.amount} ETB, but the book costs ${price} ETB.`);
  }

  const maxAgeH = Number(process.env.PAYMENT_MAX_AGE_HOURS || 72);
  if (p.date && Date.now() - p.date.getTime() > maxAgeH * 3600_000) {
    throw new PaymentError("That payment is too old to use here. Please contact the store if you need help.");
  }
}
