"use client";

import { useCallback, useEffect, useState } from "react";
import Icon from "../Icons";
import Logo from "../Logo";
import BookCover from "../BookCover";
import { SaleBadge } from "../Price";
import AccountsPanel from "./AccountsPanel";
import BookForm from "./BookForm";
import ChatsPanel from "./ChatsPanel";
import SalePanel from "./SalePanel";
import VisitorsPanel from "./VisitorsPanel";
import { OWNER_KEY } from "@/lib/track";
import { api } from "./api";
import { categoryOf, formatPrice } from "@/lib/catalog";
import type { AdminBook, ChatSummary, StoreSale } from "@/lib/types";

type Tab = "visitors" | "books" | "edit" | "sale" | "orders" | "chats" | "accounts";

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
  const [chats, setChats] = useState<ChatSummary[]>([]);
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

  // Stop counting this browser as a visitor once its owner has signed in.
  useEffect(() => {
    if (!demo && session === "in") try { localStorage.setItem(OWNER_KEY, "1"); } catch {}
  }, [demo, session]);

  const loadChats = useCallback(() => {
    api<{ chats: ChatSummary[] }>("/api/admin/chats").then((r) => setChats(r.chats)).catch(() => {});
  }, []);

  useEffect(() => {
    if (demo || session !== "in") return;
    loadChats();
    const id = setInterval(loadChats, 10_000);
    return () => clearInterval(id);
  }, [demo, session, loadChats]);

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
        <p className="mb-6 rounded-2xl bg-muted px-4 py-3 text-sm text-ink-soft">Preview. Changes here aren&apos;t saved.</p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold tracking-tight">Store</h1>
        <div className="flex gap-2">
          <button onClick={() => { setEditing(null); setTab("edit"); }} className="btn-primary"><Icon name="plus" className="h-[18px] w-[18px]" /> Add book</button>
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
            <p className="text-3xl font-bold tracking-tight tabular-nums">{v}</p>
            <p className="mt-0.5 text-sm text-ink-faint">{k}</p>
          </div>
        ))}
      </div>

      <div className="no-scrollbar segmented mt-8 max-w-2xl overflow-x-auto">
        {(
          [
            ["books", "Books"],
            ["visitors", "Visitors"],
            ["edit", editing ? "Edit" : "Add"],
            ["sale", "Sale"],
            ["orders", "Orders"],
            ["chats", "Chats"],
            ["accounts", "Payments"],
          ] as [Tab, string][]
        ).map(([t, l]) => (
          <button key={t} onClick={() => setTab(t)} className={`segment max-sm:px-1.5 max-sm:text-xs ${tab === t ? "segment-active" : ""}`}>
            {l}
            {t === "chats" && chats.some((c) => c.unread) && <span className="ml-1 inline-block h-2 w-2 rounded-full bg-sale align-middle" aria-label="new messages" />}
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
                <button onClick={() => setTab("edit")} className="btn-primary mt-5">Add your first book</button>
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
                    {b.featured && <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-semibold text-white">Featured</span>}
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

        {tab === "visitors" && <VisitorsPanel demo={demo} />}

        {tab === "sale" && <SalePanel demo={demo} initial={demoSale} onSaved={() => { flash("Sale saved"); load(); }} />}

        {tab === "accounts" && <AccountsPanel demo={demo} onSaved={() => flash("Accounts saved")} />}

        {tab === "chats" && <ChatsPanel demo={demo} chats={chats} reload={loadChats} />}

        {tab === "orders" && (
          <div className="card overflow-x-auto">
            {demo ? (
              <p className="px-6 py-16 text-center text-sm text-ink-soft">No orders in the preview.</p>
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

      {toast && <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 glass rounded-full px-6 py-3 text-sm font-semibold">{toast}</div>}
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
        <h1 className="mt-6 text-2xl font-bold tracking-tight">Sign in</h1>
        {!configured && <p className="mt-1 text-sm text-ink-soft">Set ADMIN_PASSWORD in the server&apos;s .env file first.</p>}
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="field mt-6 h-12" placeholder="Password" aria-label="Password" autoFocus autoComplete="current-password" />
        {error && <p className="mt-3 text-sm text-sale">{error}</p>}
        <button className="btn-primary mt-5 w-full" disabled={busy || !password}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}
