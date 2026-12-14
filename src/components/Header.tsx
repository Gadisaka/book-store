"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/books", label: "All books" },
  { href: "/books?sale=1", label: "On sale" },
  { href: "/#how-to-buy", label: "How to buy" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  function search(e: React.FormEvent) {
    e.preventDefault();
    router.push(q.trim() ? `/books?q=${encodeURIComponent(q.trim())}` : "/books");
  }

  return (
    <header className={`sticky top-0 z-40 border-b transition ${scrolled ? "border-line bg-surface/90 backdrop-blur-md" : "border-transparent bg-canvas/80 backdrop-blur"}`}>
      <div className="container-page flex h-16 items-center gap-4 lg:h-[72px]">
        <Link href="/" aria-label="Home" className="shrink-0">
          <Logo />
        </Link>
        <nav className="ml-6 hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-muted hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
        <form onSubmit={search} className="ml-auto hidden w-full max-w-xs md:block">
          <label className="relative block">
            <span className="sr-only">Search books</span>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title or author · ፈልግ" className="field rounded-full py-2 pl-10 text-sm" />
          </label>
        </form>
        <Link href="/books" className="btn-primary ml-auto hidden px-4 py-2.5 sm:inline-flex md:ml-0">
          Browse books
        </Link>
        <button onClick={() => setOpen((v) => !v)} className="ml-auto grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface sm:ml-0 lg:hidden" aria-label="Menu" aria-expanded={open}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
      {open && (
        <div className="border-t border-line bg-surface lg:hidden">
          <div className="container-page space-y-1 py-4">
            <form onSubmit={search} className="mb-3 md:hidden">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title or author · ፈልግ" className="field" />
            </form>
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="block rounded-lg px-3 py-2.5 font-medium text-ink hover:bg-muted">
                {n.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

export function SearchIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
