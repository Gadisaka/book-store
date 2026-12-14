import Link from "next/link";
import { saleIsRunning } from "@/lib/pricing";
import { categoryOf } from "@/lib/catalog";
import type { StoreSale } from "@/lib/types";

export default function SaleBanner({ sale }: { sale: StoreSale | null }) {
  if (!saleIsRunning(sale)) return null;
  const scope = sale.categories.length ? sale.categories.map((c) => categoryOf(c).en).join(", ") : "every book";
  return (
    <div className="bg-brand-800 text-white">
      <div className="container-page flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2.5 text-center text-sm">
        <span className="rounded-full bg-sale px-2 py-0.5 text-xs font-bold">{sale.percent}% OFF</span>
        <span className="font-semibold">{sale.label}</span>
        {sale.labelAm && <span className="ethiopic text-white/80">{sale.labelAm}</span>}
        <span className="text-white/80">on {scope}{sale.end ? ` until ${new Date(sale.end).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : ""}.</span>
        <Link href="/books?sale=1" className="font-semibold underline decoration-white/40 underline-offset-4 hover:decoration-white">
          Shop the sale
        </Link>
      </div>
    </div>
  );
}
