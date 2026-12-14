export const IS_STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "Birhan Books";
export const SITE_NAME_AM = "ብርሃን መጻሕፍት";
export const SITE_TAGLINE = "Amharic and Ethiopian books, delivered as PDF in seconds.";

/** Absolute site URL, used for share previews. */
export function siteUrl(): string {
  if (IS_STATIC) return process.env.PAGES_URL || "https://gadisaka.github.io";
  return (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

/** Prefix for plain <img>/fetch paths (next/link adds basePath by itself). */
export function withBase(path: string): string {
  return `${BASE_PATH}${path}`;
}
