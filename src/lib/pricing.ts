import type { BookDiscount, StoreSale } from "./types";

function isRunning(start?: string | null, end?: string | null, now = Date.now()): boolean {
  if (start && Date.parse(start) > now) return false;
  if (end && Date.parse(end) < now) return false;
  return true;
}

export function saleIsRunning(sale: StoreSale | null | undefined, now = Date.now()): sale is StoreSale {
  return !!sale && sale.active && sale.percent > 0 && isRunning(sale.start, sale.end, now);
}

/**
 * The one place prices are worked out. The store, the book page and the
 * payment check all call this, so a buyer is always charged what they saw.
 */
export function priceFor(
  price: number,
  category: string,
  discount: BookDiscount | undefined,
  sale: StoreSale | null | undefined,
  now = Date.now(),
): { finalPrice: number; discountPercent: number; saleEndsAt?: string; saleLabel?: string } {
  let best = 0;
  let endsAt: string | undefined;
  let label: string | undefined;

  if (discount && discount.percent > 0 && isRunning(discount.start, discount.end, now)) {
    best = discount.percent;
    endsAt = discount.end ?? undefined;
  }
  if (saleIsRunning(sale, now) && (sale.categories.length === 0 || sale.categories.includes(category))) {
    if (sale.percent > best) {
      best = sale.percent;
      endsAt = sale.end ?? undefined;
      label = sale.label;
    }
  }
  best = Math.min(Math.max(Math.round(best), 0), 95);
  const finalPrice = best > 0 ? Math.max(1, Math.round((price * (100 - best)) / 100)) : price;
  return { finalPrice, discountPercent: best, saleEndsAt: endsAt, saleLabel: label };
}
