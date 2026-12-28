import Link from "next/link";
import { saleIsRunning } from "@/lib/pricing";
import { categoryOf } from "@/lib/catalog";
import type { StoreSale } from "@/lib/types";

export default function SaleBanner({ sale }: { sale: StoreSale | null }) {
  if (!saleIsRunning(sale)) return null;
  const scope = sale.categories.map((c) => categoryOf(c).en).join(", ");
  return (
    <Link href="/books?sale=1" className="block bg-ink text-white transition hover:bg-black">
      <span className="container-page flex items-center justify-center gap-2 py-2.5 text-sm">
        <span className="shrink-0 font-medium">{sale.label}</span>
        <span className="truncate text-white/70">
          {sale.percent}% off{scope && ` ${scope}`}{sale.end ? ` until ${new Date(sale.end).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : ""} ›
        </span>
      </span>
    </Link>
  );
}
