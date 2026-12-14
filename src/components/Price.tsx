import { formatPrice } from "@/lib/catalog";

export function Price({ price, finalPrice, discountPercent, size = "md" }: { price: number; finalPrice: number; discountPercent: number; size?: "md" | "lg" }) {
  const big = size === "lg";
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className={`${big ? "text-3xl" : "text-base"} font-bold tracking-tight ${discountPercent ? "text-sale" : "text-ink"}`}>
        {formatPrice(finalPrice)}
      </span>
      {discountPercent > 0 && (
        <span className={`${big ? "text-lg" : "text-sm"} text-ink-faint line-through decoration-1`}>{formatPrice(price)}</span>
      )}
    </div>
  );
}

export function SaleBadge({ percent, className = "" }: { percent: number; className?: string }) {
  if (!percent) return null;
  return (
    <span className={`inline-flex items-center rounded-full bg-sale px-2.5 py-1 text-[11px] font-bold tracking-wide text-white shadow-sm ${className}`}>
      {percent}% OFF
    </span>
  );
}
