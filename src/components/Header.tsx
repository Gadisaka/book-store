"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Icon, { type IconName } from "./Icons";
import Logo from "./Logo";

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/books", label: "Books", icon: "book" },
  { href: "/books?sale=1", label: "Sale", icon: "tag" },
  { href: "/#how-to-buy", label: "Help", icon: "help" },
];

function activeHref(path: string, sale: boolean) {
  if (path === "/") return "/";
  if (path === "/books") return sale ? "/books?sale=1" : "/books";
  return "";
}

function useClean() {
  return usePathname().replace(/(.)\/$/, "$1");
}

/** Reads ?sale=1, so it sits inside <Suspense>. */
function Links({ variant }: { variant: "top" | "tabs" }) {
  const sale = useSearchParams().get("sale") === "1";
  return <LinkList variant={variant} active={activeHref(useClean(), sale)} />;
}

function LinkList({ variant, active }: { variant: "top" | "tabs"; active: string }) {
  return NAV.map((n) => {
    const on = n.href === active;
    return variant === "top" ? (
      <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={`rounded-full px-4 py-2 text-sm font-medium transition ${on ? "bg-black/[0.07] text-ink" : "text-ink-soft hover:text-ink"}`}>
        {n.label}
      </Link>
    ) : (
      <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={`flex flex-1 flex-col items-center gap-0.5 rounded-full py-2 text-[11px] font-medium transition ${on ? "bg-black/[0.07] text-ink" : "text-ink-soft"}`}>
        <Icon name={n.icon} className="h-[22px] w-[22px]" />
        {n.label}
      </Link>
    );
  });
}

export default function Header() {
  const [q, setQ] = useState("");
  const router = useRouter();
  const path = useClean();
  const [open, setOpen] = useState(false);
  const phoneInput = useRef<HTMLInputElement>(null);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    router.push(q.trim() ? `/books?q=${encodeURIComponent(q.trim())}` : "/books");
    setQ("");
  };

  return (
    <header className="pointer-events-none sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <div className="glass pointer-events-auto mx-auto flex h-14 max-w-6xl items-center gap-3 rounded-full pr-2 pl-3.5">
        {open && path !== "/books" && (
          <form role="search" onSubmit={search} className="flex min-w-0 flex-1 items-center gap-1 md:hidden">
            <input ref={phoneInput} type="search" enterKeyHint="search" aria-label="Search books" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setOpen(false)} placeholder="Title or author · ፈልግ" className="field h-10 min-w-0 flex-1 rounded-full py-0 pl-4" />
            <button type="button" onClick={() => setOpen(false)} aria-label="Close search" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-soft">
              <Icon name="close" className="h-5 w-5" />
            </button>
          </form>
        )}
        <Link href="/" aria-label="Home" className={`shrink-0 rounded-full ${open && path !== "/books" ? "hidden md:block" : ""}`}>
          <Logo />
        </Link>
        <nav className="mx-auto hidden items-center gap-1 md:flex" aria-label="Main">
          <Suspense fallback={<LinkList variant="top" active="" />}>
            <Links variant="top" />
          </Suspense>
        </nav>
        {path === "/books" ? (
          <span className="hidden w-44 md:block lg:w-56" />
        ) : (
          <>
            <form role="search" onSubmit={search} className="hidden w-44 md:block lg:w-56">
              <label className="relative block">
                <span className="sr-only">Search books</span>
                <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-faint" />
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="field h-10 rounded-full py-0 pl-9 text-sm" />
              </label>
            </form>
            <button
              type="button"
              aria-label="Search books"
              onClick={() => {
                // Focus within the tap, so phones open the keyboard.
                flushSync(() => setOpen(true));
                phoneInput.current?.focus();
              }}
              className={`ml-auto grid h-11 w-11 place-items-center rounded-full text-ink transition active:bg-black/5 md:hidden ${open ? "hidden" : ""}`}
            >
              <Icon name="search" className="h-[22px] w-[22px]" />
            </button>
          </>
        )}
      </div>
    </header>
  );
}

/** iOS-style tab bar on phones. Book pages show their buy bar here instead. */
export function TabBar() {
  const path = useClean();
  if (path.startsWith("/books/") || path.startsWith("/admin")) return null;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden" aria-label="Tabs">
      <div className="glass mx-auto flex max-w-sm rounded-full p-1.5">
        <Suspense fallback={<LinkList variant="tabs" active="" />}>
          <Links variant="tabs" />
        </Suspense>
      </div>
    </nav>
  );
}
