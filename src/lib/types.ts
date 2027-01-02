export type Language = "am" | "en" | "om" | "ti";

export interface Book {
  id: string;
  title: string;
  subtitle?: string;
  author: string;
  authorBio?: string;
  description: string;
  excerpt?: string;
  highlights?: string[];
  category: string;
  language: Language;
  /** List price in ETB. */
  price: number;
  /** Price after any running discount (equals price when none). */
  finalPrice: number;
  /** Discount now applied, 0 when none. */
  discountPercent: number;
  /** ISO time the running discount ends, if it has an end. */
  saleEndsAt?: string;
  saleLabel?: string;
  pages?: number;
  year?: number;
  publisher?: string;
  isbn?: string;
  tags: string[];
  featured: boolean;
  coverUrl: string | null;
  fileSize?: number;
  createdAt: string;
}

/** What the admin form sends. */
export interface BookInput {
  title: string;
  subtitle?: string;
  author: string;
  authorBio?: string;
  description: string;
  excerpt?: string;
  highlights?: string[];
  category: string;
  language: Language;
  price: number;
  pages?: number;
  year?: number;
  publisher?: string;
  isbn?: string;
  tags?: string[];
  featured?: boolean;
  discountPercent?: number;
  discountStart?: string | null;
  discountEnd?: string | null;
  published?: boolean;
  coverFileId?: string | null;
  pdfFileId?: string | null;
}

/** A book's own discount, as stored. */
export interface BookDiscount {
  percent: number;
  start?: string | null;
  end?: string | null;
}

/** A store-wide sale (optionally only some categories). */
export interface StoreSale {
  active: boolean;
  percent: number;
  label: string;
  labelAm?: string;
  categories: string[];
  start?: string | null;
  end?: string | null;
}

export interface AdminBook extends Book {
  discount: BookDiscount;
  published: boolean;
  hasPdf: boolean;
  pdfName?: string;
  coverFileId?: string | null;
  pdfFileId?: string | null;
  sales: number;
}

export type PaymentMethodId = "telebirr" | "cbe";

/** Where buyers pay, edited in the admin page. */
export type StoreAccounts = Record<PaymentMethodId, { account: string; name: string; enabled: boolean }>;

export interface ChatMessage<T = string> {
  from: "user" | "admin";
  text: string;
  at: T;
}

export interface ChatSummary {
  id: string;
  lastText: string;
  lastFrom: "user" | "admin";
  unread: number;
  page: string;
  updatedAt: string;
}

export interface PaymentMethodInfo {
  id: PaymentMethodId;
  label: string;
  labelAm: string;
  accountLabel: string;
  account: string;
  name: string;
  referenceHint: string;
}

/** How far a visitor got. */
export type VisitorStage = "browsed" | "checkout" | "tried" | "bought";

export interface VisitorRow {
  id: string;
  first: string;
  last: string;
  source: string;
  device: "phone" | "computer";
  stage: VisitorStage;
  books: string[];
  steps: { type: string; path: string; book?: string; detail?: string; at: string }[];
}

export interface VisitorReport {
  totals: { visitors: number; views: number; checkout: number; tried: number; bought: number };
  daily: { day: string; visitors: number }[];
  books: { title: string; viewed: number; checkout: number; bought: number }[];
  visitors: VisitorRow[];
  capped: boolean;
}
