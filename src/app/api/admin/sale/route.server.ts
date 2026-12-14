import { requireAdmin } from "@/lib/auth";
import { getStoreSale, saveStoreSale } from "@/lib/books";
import { CATEGORIES } from "@/lib/catalog";

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  return Response.json({ sale: await getStoreSale() });
}

export async function PUT(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const b = await req.json().catch(() => ({}));
  const date = (v: unknown) => (typeof v === "string" && Number.isFinite(Date.parse(v)) ? new Date(v).toISOString() : null);
  const sale = {
    active: !!b.active,
    percent: Math.min(Math.max(Math.round(Number(b.percent) || 0), 0), 95),
    label: String(b.label || "Sale").slice(0, 60),
    labelAm: b.labelAm ? String(b.labelAm).slice(0, 60) : undefined,
    categories: Array.isArray(b.categories) ? b.categories.filter((c: string) => CATEGORIES.some((x) => x.slug === c)) : [],
    start: date(b.start),
    end: date(b.end),
  };
  await saveStoreSale(sale);
  return Response.json({ sale });
}
