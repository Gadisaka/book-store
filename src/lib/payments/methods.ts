import type { PaymentMethodInfo } from "../types";
import { getAccounts } from "./accounts";

/** Payment methods shown to buyers. None without a VeriPay key, since payments couldn't be checked. Server-only. */
export async function paymentMethods(): Promise<PaymentMethodInfo[]> {
  if (!process.env.VERIPAY_API_KEY) return [];
  const { telebirr, cbe } = await getAccounts();
  const list: PaymentMethodInfo[] = [];
  if (telebirr.enabled) {
    list.push({
      id: "telebirr",
      label: "Telebirr",
      labelAm: "ቴሌብር",
      accountLabel: "Telebirr number",
      account: telebirr.account,
      name: telebirr.name,
      referenceHint: "Transaction number from the SMS, e.g. CE2513001X",
    });
  }
  if (cbe.enabled) {
    list.push({
      id: "cbe",
      label: "CBE",
      labelAm: "ንግድ ባንክ",
      accountLabel: "CBE account",
      account: cbe.account,
      name: cbe.name,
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
