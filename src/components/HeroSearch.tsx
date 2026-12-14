"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SearchIcon } from "./Header";

export default function HeroSearch() {
  const [q, setQ] = useState("");
  const router = useRouter();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/books?q=${encodeURIComponent(q.trim())}` : "/books");
      }}
      className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
    >
      <label className="relative flex-1">
        <span className="sr-only">Search books</span>
        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-ink-faint" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title or author · በርዕስ ወይም በደራሲ" className="field h-14 rounded-2xl pl-12 text-base shadow-card" />
      </label>
      <button className="btn-primary h-14 rounded-2xl px-7 text-base">Search</button>
      <Link href="/books?sale=1" className="btn-secondary h-14 rounded-2xl px-6 text-base sm:hidden">See deals</Link>
    </form>
  );
}
