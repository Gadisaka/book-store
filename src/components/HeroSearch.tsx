"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Icon from "./Icons";

export default function HeroSearch() {
  const [q, setQ] = useState("");
  const router = useRouter();
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/books?q=${encodeURIComponent(q.trim())}` : "/books");
      }}
      className="glass mx-auto mt-8 flex h-14 max-w-md items-center gap-2 rounded-full pr-1.5 pl-5 focus-within:ring-4 focus-within:ring-black/5"
    >
      <Icon name="search" className="h-5 w-5 shrink-0 text-ink-faint" />
      <input
        type="search"
        aria-label="Search books"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Title or author · ፈልግ"
        className="h-full min-w-0 flex-1 bg-transparent text-base placeholder:text-ink-faint focus:outline-none"
      />
      <button className="btn-primary">Search</button>
    </form>
  );
}
