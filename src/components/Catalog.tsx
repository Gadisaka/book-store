"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useEffect } from "react";
import type { Book } from "@/lib/types";
import { CATEGORIES, LANGUAGES } from "@/lib/catalog";
import { matches } from "@/lib/search";
import { track } from "@/lib/track";
import BookCard from "./BookCard";
import Icon from "./Icons";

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

  // Noted once typing pauses.
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const id = setTimeout(() => track("search", term), 1500);
    return () => clearTimeout(id);
  }, [q]);

  function set(key: string, value: string | null, also?: string) {
    const p = new URLSearchParams(params.toString());
    // Keep what's typed in the search box when another filter changes.
    if (q.trim()) p.set("q", q.trim());
    else p.delete("q");
    if (value) p.set(key, value);
    else p.delete(key);
    if (also) p.delete(also);
    const s = p.toString();
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
  }

  const used = useMemo(() => new Set(books.map((b) => b.category)), [books]);

  const shown = useMemo(() => {
    let list = books.filter((b) => {
      if (category && b.category !== category) return false;
      if (lang && b.language !== lang) return false;
      if (sale && b.discountPercent <= 0) return false;
      return matches(b, q);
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
  const reset = () => {
    setQ("");
    router.replace(pathname, { scroll: false });
  };

  if (!books.length) {
    return (
      <div className="py-24 text-center">
        <p className="text-xl font-semibold text-ink">Coming soon</p>
        <p className="ethiopic mt-1 text-ink-faint">መጻሕፍት በቅርቡ ይጠብቁ።</p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="glass sticky top-[80px] z-20 rounded-[1.75rem] p-2.5">
        <label className="relative block">
          <span className="sr-only">Search</span>
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-ink-faint" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onBlur={() => set("q", q.trim() || null)}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            enterKeyHint="search"
            placeholder="Title, author or topic · ፈልግ"
            className="field h-12 rounded-full pr-12 pl-11"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="absolute top-1/2 right-1 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-ink-faint hover:text-ink">
              <Icon name="close" className="h-4 w-4" />
            </button>
          )}
        </label>
        <div className="no-scrollbar -mx-2.5 mt-2.5 flex gap-2 overflow-x-auto px-2.5">
          <button onClick={() => set("category", null, "sale")} aria-pressed={!category && !sale} className={`chip shrink-0 ${!category && !sale ? "chip-active" : ""}`}>All</button>
          {books.some((b) => b.discountPercent > 0) && (
            <button onClick={() => set("sale", sale ? null : "1")} aria-pressed={sale} className={`chip shrink-0 ${sale ? "bg-sale text-white hover:bg-sale" : "text-sale"}`}>
              On sale
            </button>
          )}
          {CATEGORIES.filter((c) => used.has(c.slug)).map((c) => (
            <button key={c.slug} onClick={() => set("category", category === c.slug ? null : c.slug)} aria-pressed={category === c.slug} className={`chip shrink-0 ${category === c.slug ? "chip-active" : ""}`}>
              {c.en}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex min-h-11 items-center gap-2 text-sm text-ink-faint">
        <p className="mr-auto whitespace-nowrap" aria-live="polite">{shown.length} {shown.length === 1 ? "book" : "books"}</p>
        <Menu label="Language" value={lang} onChange={(v) => set("lang", v || null)} options={[["", "Language"], ...LANGUAGES.map((l) => [l.code, l.en] as [string, string])]} />
        <Menu
          label="Sort"
          value={sort}
          onChange={(v) => set("sort", v === "new" ? null : v)}
          options={[["new", "Newest"], ["price-asc", "Lowest price"], ["price-desc", "Highest price"], ["discount", "Biggest discount"], ["title", "Title"]]}
        />
      </div>

      {shown.length ? (
        <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 sm:gap-x-7 lg:grid-cols-5">
          {shown.map((b, i) => <BookCard key={b.id} book={b} priority={i < 5} />)}
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="text-xl font-semibold text-ink">No matches</p>
          <p className="ethiopic mt-1 text-ink-faint">ምንም መጽሐፍ አልተገኘም</p>
          {active && <button onClick={reset} className="btn-primary mt-6">Show all books</button>}
        </div>
      )}
    </div>
  );
}

function Menu({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <span className="relative">
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} className="h-10 w-full max-w-[9.5rem] appearance-none truncate rounded-full bg-black/[0.06] pr-8 pl-4 text-base font-medium text-ink transition hover:bg-black/10 sm:text-sm">
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
    <Icon name="right" className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 rotate-90 text-ink-faint" />
    </span>
  );
}
