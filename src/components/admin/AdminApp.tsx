"use client";

import { useCallback, useEffect, useState } from "react";
import Logo from "../Logo";
import BookCover from "../BookCover";
import { SaleBadge } from "../Price";
import BookForm from "./BookForm";
import SalePanel from "./SalePanel";
import { api } from "./api";
import { categoryOf, formatPrice } from "@/lib/catalog";
import type { AdminBook, StoreSale } from "@/lib/types";

type Tab = "books" | "edit" | "sale" | "orders";

interface Order {
  id: string;
  bookTitle: string;
  method: string;
  reference: string;
  payer?: string;
  amountPaid: number;
  price: number;
  downloads: number;
  limit: number;
  email: string | null;
  createdAt: string;
}

export default function AdminApp({ demo, demoBooks, demoSale }: { demo: boolean; demoBooks: AdminBook[]; demoSale: StoreSale | null }) {
  const [session, setSession] = useState<"loading" | "out" | "in">(demo ? "in" : "loading");
  const [configured, setConfigured] = useState(true);
  const [tab, setTab] = useState<Tab>("books");
  const [books, setBooks] = useState<AdminBook[]>(demoBooks);
  const [editing, setEditing] = useState<AdminBook | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 2600);
  };

  const load = useCallback(async () => {
    if (demo) return;
    try {
      const r = await api<{ books: AdminBook[] }>("/api/admin/books");
      setBooks(r.books);
    } catch (e) {
      if ((e as { status?: number }).status === 401) setSession("out");
      else setError((e as Error).message);
    }
  }, [demo]);

  useEffect(() => {
    if (demo) return;
    api<{ signedIn: boolean; configured: boolean }>("/api/admin/session")
      .then((s) => {
        setConfigured(s.configured);
        setSession(s.signedIn ? "in" : "out");
      })
      .catch(() => setSession("out"));
  }, [demo]);

  useEffect(() => {
    if (session === "in") load();
  }, [session, load]);

  useEffect(() => {
    if (tab === "orders" && !demo && session === "in") {
      api<{ orders: Order[] }>("/api/admin/orders").then((r) => setOrders(r.orders)).catch((e) => setError(e.message));
    }
  }, [tab, demo, session]);

  async function remove(b: AdminBook) {
    if (!confirm(`Delete "${b.title}"? This removes the book and its PDF.`)) return;
    if (demo) setBooks((l) => l.filter((x) => x.id !== b.id));
    else {
      try {
        await api(`/api/admin/books/${b.id}`, { method: "DELETE" });
        await load();
      } catch (e) {
        setError((e as Error).message);
        return;
      }
    }
    flash("Book deleted");
  }

  if (session === "loading") return <div className="container-page py-32 text-center text-ink-faint">Loading…</div>;
  if (session === "out") return <Login configured={configured} onIn={() => setSession("in")} />;

  const totalSales = books.reduce((s, b) => s + b.sales, 0);
  const onSale = books.filter((b) => b.discountPercent > 0).length;

  return (
    <div className="container-page py-10">
      {demo && (
        <p className="mb-6 rounded-xl border border-gold/30 bg-[#fdf8ec] px-4 py-3 text-sm text-[#7a5b12]">
          Preview of the admin page. Changes here aren&apos;t saved, and no password is asked. On the live store this page needs your admin password.
        </p>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="eyebrow">Store admin</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Manage your books</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setEditing(null); setTab("edit"); }} className="btn-primary">+ Add a book</button>
          {!demo && (
            <button onClick={async () => { await api("/api/admin/logout", { method: "POST" }); setSession("out"); }} className="btn-secondary">Sign out</button>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Books", books.length],
          ["Published", books.filter((b) => b.published).length],
          ["On sale", onSale],
          ["Copies sold", totalSales],
        ].map(([k, v]) => (
          <div key={k} className="card px-5 py-4">
            <p className="text-sm text-ink-faint">{k}</p>
            <p className="mt-1 text-3xl font-bold tracking-tight">{v}</p>
          </div>
        ))}
      </div>

      <div className="no-scrollbar mt-8 flex gap-1 overflow-x-auto border-b border-line">
        {(
          [
            ["books", "Books"],
            ["edit", editing ? "Edit book" : "Add a book"],
            ["sale", "Store-wide sale"],
            ["orders", "Orders"],
          ] as [Tab, string][]
        ).map(([t, l]) => (
          <button key={t} onClick={() => setTab(t)} className={`-mb-px shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition ${tab === t ? "border-brand-600 text-brand-700" : "border-transparent text-ink-soft hover:text-ink"}`}>
            {l}
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-6 flex items-center justify-between rounded-xl bg-sale-soft px-4 py-3 text-sm text-sale">
          {error}
          <button onClick={() => setError("")} className="font-semibold">Dismiss</button>
        </p>
      )}

      <div className="mt-8">
        {tab === "books" && (
          <div className="card divide-y divide-line overflow-hidden">
            {books.length === 0 && (
              <div className="px-6 py-16 text-center">
                <p className="font-semibold">No books yet</p>
                <p className="mt-1 text-sm text-ink-soft">Add your first book with its PDF and poster.</p>
                <button onClick={() => setTab("edit")} className="btn-primary mt-5">+ Add a book</button>
              </div>
            )}
            {books.map((b) => (
              <div key={b.id} className="flex items-center gap-4 px-4 py-4 sm:px-6">
                <div className="w-12 shrink-0 sm:w-14">
                  <BookCover id={b.id} title={b.title} author={b.author} coverUrl={b.coverUrl} size="sm" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="ethiopic truncate font-semibold">{b.title}</p>
                    {!b.published && <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-ink-soft">Hidden</span>}
                    {b.featured && <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">Featured</span>}
                    <SaleBadge percent={b.discountPercent} />
                  </div>
                  <p className="ethiopic truncate text-sm text-ink-soft">
                    {b.author} · {categoryOf(b.category).en}
                  </p>
                </div>
                <div className="hidden text-right sm:block">
                  <p className="font-semibold">{formatPrice(b.finalPrice)}</p>
                  {b.discountPercent > 0 && <p className="text-xs text-ink-faint line-through">{formatPrice(b.price)}</p>}
                </div>
                <div className="hidden w-20 text-right text-sm text-ink-soft md:block">{b.sales} sold</div>
                <div className="flex shrink-0 gap-1">
                  <button onClick={() => { setEditing(b); setTab("edit"); }} className="btn-ghost px-3 py-2">Edit</button>
                  <button onClick={() => remove(b)} className="btn-ghost px-3 py-2 text-sale hover:bg-sale-soft hover:text-sale">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "edit" && (
          <BookForm
            key={editing?.id ?? "new"}
            book={editing}
            demo={demo}
            onCancel={() => { setEditing(null); setTab("books"); }}
            onSaved={async (local) => {
              if (demo && local) {
                setBooks((l) => (editing ? l.map((x) => (x.id === editing.id ? local : x)) : [local, ...l]));
              } else await load();
              setEditing(null);
              setTab("books");
              flash(editing ? "Changes saved" : "Book published");
            }}
          />
        )}

        {tab === "sale" && <SalePanel demo={demo} initial={demoSale} onSaved={() => { flash("Sale saved"); load(); }} />}

        {tab === "orders" && (
          <div className="card overflow-x-auto">
            {demo ? (
              <p className="px-6 py-16 text-center text-sm text-ink-soft">Orders appear here once buyers pay on the live store.</p>
            ) : orders.length === 0 ? (
              <p className="px-6 py-16 text-center text-sm text-ink-soft">No orders yet.</p>
            ) : (
              <table className="w-full min-w-[720px] text-sm">
                <thead className="bg-muted/60 text-left text-xs text-ink-faint uppercase">
                  <tr>{["Date", "Book", "Paid with", "Reference", "Payer", "Amount", "Downloads"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="px-4 py-3 whitespace-nowrap text-ink-soft">{new Date(o.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                      <td className="ethiopic px-4 py-3 font-medium">{o.bookTitle}</td>
                      <td className="px-4 py-3 uppercase">{o.method}</td>
                      <td className="px-4 py-3 font-mono text-xs">{o.reference}</td>
                      <td className="px-4 py-3">{o.payer ?? "—"}</td>
                      <td className="px-4 py-3 font-semibold">{formatPrice(o.amountPaid)}</td>
                      <td className="px-4 py-3">{o.downloads} / {o.limit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {toast && <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white shadow-lift">{toast}</div>}
    </div>
  );
}

function Login({ configured, onIn }: { configured: boolean; onIn: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="container-page grid min-h-[70vh] place-items-center py-16">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            await api("/api/admin/login", { method: "POST", body: JSON.stringify({ password }) });
            onIn();
          } catch (err) {
            setError((err as Error).message);
          } finally {
            setBusy(false);
          }
        }}
        className="card w-full max-w-sm p-8"
      >
        <Logo />
        <h1 className="mt-6 text-xl font-semibold">Admin sign in</h1>
        <p className="mt-1 text-sm text-ink-soft">{configured ? "Enter the admin password." : "Set ADMIN_PASSWORD in the server's .env file first."}</p>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="field mt-6" placeholder="Password" autoFocus autoComplete="current-password" />
        {error && <p className="mt-3 text-sm text-sale">{error}</p>}
        <button className="btn-primary mt-5 w-full" disabled={busy || !password}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}
