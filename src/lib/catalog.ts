import type { Language } from "./types";

export const CATEGORIES = [
  { slug: "fiction", en: "Fiction", am: "ልብወለድ" },
  { slug: "history", en: "History", am: "ታሪክ" },
  { slug: "poetry", en: "Poetry", am: "ግጥም" },
  { slug: "biography", en: "Biography", am: "የሕይወት ታሪክ" },
  { slug: "self-help", en: "Self-help", am: "ራስ አገዝ" },
  { slug: "religion", en: "Religion", am: "ሃይማኖት" },
  { slug: "education", en: "Education", am: "ትምህርት" },
  { slug: "business", en: "Business", am: "ንግድ" },
  { slug: "children", en: "Children", am: "ልጆች" },
  { slug: "health", en: "Health", am: "ጤና" },
  { slug: "cooking", en: "Cooking", am: "ምግብ" },
  { slug: "family", en: "Family", am: "ትዳርና ቤተሰብ" },
] as const;

export const LANGUAGES: { code: Language; en: string; am: string }[] = [
  { code: "am", en: "Amharic", am: "አማርኛ" },
  { code: "en", en: "English", am: "እንግሊዝኛ" },
  { code: "om", en: "Afaan Oromo", am: "ኦሮምኛ" },
  { code: "ti", en: "Tigrinya", am: "ትግርኛ" },
];

export function categoryOf(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug) ?? { slug, en: slug, am: slug };
}

export function languageOf(code: string) {
  return LANGUAGES.find((l) => l.code === code) ?? { code, en: code, am: code };
}

export function formatPrice(price: number): string {
  return `${price.toLocaleString("en-US", { maximumFractionDigits: 2 })} ETB`;
}

export function formatSize(bytes?: number): string | null {
  if (!bytes) return null;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** Ge'ez script detection, so Amharic text gets the Ethiopic font stack first. */
export function isEthiopic(text: string): boolean {
  return /[ሀ-፿]/.test(text);
}

/** Stable colour pair for generated covers. */
const TONES = [
  ["#1d1d1f", "#e9c46a"],
  ["#5b2333", "#f2d0a4"],
  ["#22333b", "#c6ac8f"],
  ["#3d348b", "#f7b801"],
  ["#7f4f24", "#ede0d4"],
  ["#264653", "#f4a261"],
  ["#48484a", "#e5e5ea"],
  ["#6d2e46", "#d5b9b2"],
  ["#14213d", "#fca311"],
  ["#2b2d42", "#ef233c"],
];
export function toneFor(id: string): [string, string] {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const t = TONES[h % TONES.length];
  return [t[0], t[1]];
}
