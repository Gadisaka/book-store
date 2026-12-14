"use client";

import { useEffect, useState } from "react";
import { api } from "./api";
import { CATEGORIES } from "@/lib/catalog";
import type { StoreSale } from "@/lib/types";

const toLocal = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const EMPTY: StoreSale = { active: false, percent: 25, label: "Holiday sale", labelAm: "የበዓል ቅናሽ", categories: [], start: null, end: null };

export default function SalePanel({ demo, initial, onSaved }: { demo: boolean; initial: StoreSale | null; onSaved: () => void }) {
  const [s, setS] = useState<StoreSale>(initial ?? EMPTY);
  const [start, setStart] = useState(toLocal(initial?.start));
  const [end, setEnd] = useState(toLocal(initial?.end));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (demo) return;
    api<{ sale: StoreSale | null }>("/api/admin/sale").then((r) => {
      if (r.sale) {
        setS(r.sale);
        setStart(toLocal(r.sale.start));
        setEnd(toLocal(r.sale.end));
      }
    });
  }, [demo]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = { ...s, start: start ? new Date(start).toISOString() : null, end: end ? new Date(end).toISOString() : null };
      if (!demo) await api("/api/admin/sale", { method: "PUT", body: JSON.stringify(body) });
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const toggleCat = (slug: string) =>
    setS((x) => ({ ...x, categories: x.categories.includes(slug) ? x.categories.filter((c) => c !== slug) : [...x.categories, slug] }));

  return (
    <form onSubmit={save} className="card max-w-3xl p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-semibold">Store-wide sale</h2>
          <p className="mt-0.5 text-sm text-ink-faint">Takes a percent off every book, or only the categories you pick. A banner shows across the store while it runs. If a book has its own bigger discount, the bigger one is used.</p>
        </div>
        <label className="flex shrink-0 items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={s.active} onChange={(e) => setS({ ...s, active: e.target.checked })} className="h-5 w-5 accent-brand-600" />
          {s.active ? "On" : "Off"}
        </label>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <label><span className="label">Percent off</span><input type="number" min={1} max={95} value={s.percent} onChange={(e) => setS({ ...s, percent: Number(e.target.value) })} className="field" /></label>
        <label><span className="label">Name</span><input value={s.label} onChange={(e) => setS({ ...s, label: e.target.value })} className="field" /></label>
        <label><span className="label">Name in Amharic</span><input value={s.labelAm ?? ""} onChange={(e) => setS({ ...s, labelAm: e.target.value })} className="field ethiopic" /></label>
        <label><span className="label">Starts</span><input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} className="field" /></label>
        <label><span className="label">Ends</span><input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} className="field" /></label>
      </div>
      <p className="label mt-6">Applies to</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setS({ ...s, categories: [] })} className={`chip ${s.categories.length === 0 ? "chip-active" : ""}`}>All books</button>
        {CATEGORIES.map((c) => (
          <button type="button" key={c.slug} onClick={() => toggleCat(c.slug)} className={`chip ${s.categories.includes(c.slug) ? "chip-active" : ""}`}>{c.en}</button>
        ))}
      </div>
      {error && <p className="mt-4 text-sm text-sale">{error}</p>}
      <button className="btn-primary mt-6" disabled={busy}>{busy ? "Saving…" : "Save sale"}</button>
    </form>
  );
}
