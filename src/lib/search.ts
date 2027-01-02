import { categoryOf, languageOf } from "./catalog";
import type { Book } from "./types";

// Amharic letters that sound the same are written either way (ሀ ሐ ኀ, ሰ ሠ, አ ዐ, ጸ ፀ).
const SAME_SOUND: [number, number][] = [[0x1210, 0x1200], [0x1280, 0x1200], [0x1220, 0x1230], [0x12d0, 0x12a0], [0x1340, 0x1338]];

function fold(text: string): string {
  return text.normalize("NFC").toLowerCase().replace(/[\u1200-\u137f]/g, (ch) => {
    let c = ch.charCodeAt(0);
    for (const [from, to] of SAME_SOUND) {
      if (c >= from && c < from + 7) c += to - from;
    }
    // ሃ sounds like ሀ, and ኣ like አ.
    if (c === 0x1203 || c === 0x12a3) c -= 3;
    return String.fromCharCode(c);
  });
}

/** True when every typed word appears somewhere in the book's details. */
export function matches(book: Book, query: string): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const cat = categoryOf(book.category);
  const lang = languageOf(book.language);
  const text = fold([book.title, book.subtitle, book.author, book.description, ...(book.highlights ?? []), ...(book.tags ?? []), cat.en, cat.am, lang.en, lang.am].filter(Boolean).join("\n"));
  return words.every((w) => text.includes(w));
}
