import SaleBar from "./SaleBar";
import { saleIsRunning } from "@/lib/pricing";
import { categoryOf } from "@/lib/catalog";
import type { StoreSale } from "@/lib/types";

export default function SaleBanner({ sale }: { sale: StoreSale | null }) {
  if (!saleIsRunning(sale)) return null;
  const scope = sale.categories.map((c) => categoryOf(c).en).join(", ");
  return <SaleBar label={sale.label} percent={sale.percent} scope={scope} end={sale.end ?? null} />;
}
