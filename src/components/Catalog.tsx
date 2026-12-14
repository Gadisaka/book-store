"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useEffect } from "react";
import type { Book } from "@/lib/types";
import { CATEGORIES, LANGUAGES } from "@/lib/catalog";
import BookCard from "./BookCard";
import { SearchIcon } from "./Header";

type Sort = "new" | "price-asc" | "price-desc" | "discount" | "title";

export default function Catalog({ books }: { books: Book[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState(params.get("q") ?? "");
  const category = params.get("category") ?? "";
  const lang = params.get("lang") ?? "";
  const sale = params.get("sale") === "1";
  const sort = (params.get("sort") as Sort) || "new";

  useEffect(() => setQ(params.get("q") ?? ""), [params]);

  function set(key: string, value: string | null) {
    const p = new URLSearchParams(params.toString());
    if (value) p.set(key, value);
    else p.delete(key);
    const s = p.toString();
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
  }

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    books.forEach((b) => m.set(b.category, (m.get(b.category) ?? 0) + 1));
    return m;
  }, [books]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = books.filter((b) => {
      if (category && b.category !== category) return false;
      if (lang && b.language !== lang) return false;
      if (sale && b.discountPercent <= 0) return false;
      if (!needle) return true;
      return [b.title, b.subtitle, b.author, b.description, ...(b.tags ?? [])].some((s) => s?.toLowerCase().includes(needle));
    });
    list = [...list].sort((a, b) => {
      switch (sort) {
        case "price-asc": return a.finalPrice - b.finalPrice;
        case "price-desc": return b.finalPrice - a.finalPrice;
        case "discount": return b.discountPercent - a.discountPercent;
        case "title": return a.title.localeCompare(b.title);
        default: return b.createdAt.localeCompare(a.createdAt);
      }
    });
    return list;
  }, [books, q, category, lang, sale, sort]);

  const active = !!(q || category || lang || sale);

  return (
    <div className="mt-8">
      <div className="card sticky top-[72px] z-20 p-3 sm:p-4 lg:top-[84px]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search</span>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onBlur={() => set("q", q.trim() || null)}
              onKeyDown={(e) => e.key === "Enter" && set("q", q.trim() || null)}
              placeholder="Search title, author or topic · ፈልግ"
              className="field pl-10"
            />
          </label>
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <select value={lang} onChange={(e) => set("lang", e.target.value || null)} className="field sm:w-40" aria-label="Language">
              <option value="">All languages</option>
              {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.en}</option>)}
            </select>
            <select value={sort} onChange={(e) => set("sort", e.target.value === "new" ? null : e.target.value)} className="field sm:w-48" aria-label="Sort">
              <option value="new">Newest first</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="discount">Biggest discount</option>
              <option value="title">Title A–Z</option>
            </select>
          </div>
        </div>
        <div className="no-scrollbar -mx-3 mt-3 flex gap-2 overflow-x-auto px-3 sm:-mx-4 sm:px-4">
          <button onClick={() => set("category", null)} className={`chip shrink-0 ${!category ? "chip-active" : ""}`}>All</button>
          <button onClick={() => set("sale", sale ? null : "1")} className={`chip shrink-0 ${sale ? "border-sale bg-sale text-white hover:border-sale hover:text-white" : "text-sale"}`}>
            On sale
          </button>
          {CATEGORIES.filter((c) => counts.get(c.slug)).map((c) => (
            <button key={c.slug} onClick={() => set("category", category === c.slug ? null : c.slug)} className={`chip shrink-0 ${category === c.slug ? "chip-active" : ""}`}>
              {c.en} <span className={`ethiopic text-xs ${category === c.slug ? "text-white/80" : "text-ink-faint"}`}>{c.am}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-ink-soft">
        <p>
          <span className="font-semibold text-ink">{shown.length}</span> {shown.length === 1 ? "book" : "books"}
        </p>
        {active && (
          <button
            onClick={() => {
              setQ("");
              router.replace(pathname, { scroll: false });
            }}
            className="font-semibold text-brand-700 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {shown.length ? (
        <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {shown.map((b, i) => <BookCard key={b.id} book={b} priority={i < 5} />)}
        </div>
      ) : (
        <div className="card mt-6 px-6 py-20 text-center">
          <p className="font-semibold text-ink">No books match your search.</p>
          <p className="ethiopic mt-1 text-ink-soft">ምንም መጽሐፍ አልተገኘም</p>
        </div>
      )}
    </div>
  );
}
