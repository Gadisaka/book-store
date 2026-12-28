import type { PaymentMethodInfo } from "../types";

/** Payment methods shown to buyers, from env. Both account and name are needed to check receipts. Server-only. */
export function paymentMethods(): PaymentMethodInfo[] {
  const list: PaymentMethodInfo[] = [];
  if (process.env.STORE_TELEBIRR_NUMBER && process.env.STORE_TELEBIRR_NAME) {
    list.push({
      id: "telebirr",
      label: "Telebirr",
      labelAm: "ቴሌብር",
      accountLabel: "Telebirr number",
      account: process.env.STORE_TELEBIRR_NUMBER,
      name: process.env.STORE_TELEBIRR_NAME,
      referenceHint: "Transaction number from the SMS, e.g. CE2513001X",
    });
  }
  if (process.env.STORE_CBE_ACCOUNT && process.env.STORE_CBE_NAME) {
    list.push({
      id: "cbe",
      label: "CBE",
      labelAm: "ንግድ ባንክ",
      accountLabel: "CBE account",
      account: process.env.STORE_CBE_ACCOUNT,
      name: process.env.STORE_CBE_NAME,
      referenceHint: "FT reference (e.g. FT2513001V2G) or the receipt link",
    });
  }
  return list;
}

/** Example accounts for the preview build. */
export const PREVIEW_METHODS: PaymentMethodInfo[] = [
  { id: "telebirr", label: "Telebirr", labelAm: "ቴሌብር", accountLabel: "Telebirr number", account: "09XX XXX XXX", name: "Store owner", referenceHint: "Transaction number from the SMS, e.g. CE2513001X" },
  { id: "cbe", label: "CBE", labelAm: "ንግድ ባንክ", accountLabel: "CBE account", account: "1000 XXXX XXXX", name: "Store owner", referenceHint: "FT reference (e.g. FT2513001V2G) or the receipt link" },
];
