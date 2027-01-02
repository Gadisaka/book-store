import type { PaymentMethodId } from "../types";

/**
 * Finds the transaction reference in whatever the buyer pasted: the bare
 * number, the whole bank SMS, or a receipt link. Used by the payment box and
 * again by the server. Safe to run in the browser.
 */
export function extractReference(method: PaymentMethodId, input: string): string | null {
  const text = String(input ?? "").slice(0, 2000).trim();
  if (method === "telebirr") {
    const found =
      text.match(/transactioninfo\.ethiotelecom\.et\/receipt\/([a-z0-9]{10})(?![a-z0-9])/i)?.[1] ??
      text.match(/transaction\s*(?:number|no|id)\.?\s*(?:is)?\s*[:#-]?\s*([a-z0-9]{10})(?![a-z0-9])/i)?.[1];
    if (found) return found.toUpperCase();
    // Typed by hand: ignore spaces and stray marks around or between (. / ? -).
    const typed = text.replace(/[\s./\\?,;:!#'"()\[\]-]/g, "").toUpperCase();
    if (/^[A-Z0-9]{10}$/.test(typed)) return typed;
    // Some other wording, such as an Amharic SMS: one code with letters and digits.
    const codes = new Set((text.match(/[a-z0-9]+/gi) ?? []).filter((w) => w.length === 10 && /\d/.test(w) && /[a-z]/i.test(w)).map((w) => w.toUpperCase()));
    return codes.size === 1 ? [...codes][0] : null;
  }

  const link = text.match(/https?:\/\/(?:apps|mbreciept)\.cbe\.com\.et(?![.\w-])[^\s"'<>]*/i)?.[0];
  if (link) return link.replace(/[.,;:!?)\]\/]+$/, "");
  const typed = text.replace(/[\s./\\?,;:!#'"()\[\]]/g, "");
  if (/^FT[A-Z0-9]{10}$/i.test(typed)) return typed.toUpperCase();
  const inside = text.match(/(?<![a-z0-9])FT[a-z0-9]{10}(?![a-z0-9])/i)?.[0];
  if (inside) return inside.toUpperCase();
  // The newer receipt code. Its capitals matter, so they are kept.
  const token = text.replace(/[.,;:!?\/]+$/, "");
  return /^[A-Za-z0-9-]{15,40}$/.test(token) ? token : null;
}
