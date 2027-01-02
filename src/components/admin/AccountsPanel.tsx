"use client";

import { useEffect, useState } from "react";
import { api } from "./api";
import TelebirrLogo from "../TelebirrLogo";
import type { PaymentMethodId, StoreAccounts } from "@/lib/types";

interface State {
  accounts: StoreAccounts;
  checkerReady: boolean;
  weakPassword: boolean;
}

const EMPTY: StoreAccounts = {
  telebirr: { account: "", name: "", enabled: false },
  cbe: { account: "", name: "", enabled: false },
};

const METHODS: { id: PaymentMethodId; title: string; label: string; placeholder: string; max: number }[] = [
  { id: "telebirr", title: "Telebirr", label: "Phone number", placeholder: "0912345678", max: 16 },
  { id: "cbe", title: "CBE", label: "Account number", placeholder: "1000123456789", max: 20 },
];

export default function AccountsPanel({ demo, onSaved }: { demo: boolean; onSaved: () => void }) {
  const [accounts, setAccounts] = useState<StoreAccounts>(EMPTY);
  const [info, setInfo] = useState<Omit<State, "accounts">>({ checkerReady: true, weakPassword: false });
  const [ready, setReady] = useState(demo);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const apply = ({ accounts: a, ...rest }: State) => {
    setAccounts(a);
    setInfo(rest);
    setReady(true);
  };

  useEffect(() => {
    if (demo) return;
    api<State>("/api/admin/accounts").then(apply).catch((e) => setError((e as Error).message));
  }, [demo]);

  const set = (id: PaymentMethodId, patch: Partial<StoreAccounts[PaymentMethodId]>) =>
    setAccounts((a) => ({ ...a, [id]: { ...a[id], ...patch } }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (!demo) apply(await api<State>("/api/admin/accounts", { method: "PUT", body: JSON.stringify({ accounts, password }) }));
      setPassword("");
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return <p className={`py-16 text-center text-sm ${error ? "text-sale" : "text-ink-faint"}`}>{error || "Loading…"}</p>;

  return (
    <form onSubmit={save} className="max-w-3xl space-y-4">
      {!info.checkerReady && (
        <p className="rounded-2xl bg-sale-soft px-4 py-3 text-sm text-sale">Buyers can&apos;t pay yet: the VeriPay key is missing on the server.</p>
      )}
      {info.weakPassword && (
        <p className="rounded-2xl bg-sale-soft px-4 py-3 text-sm text-sale">Your admin password is short. Anyone who guesses it could send payments to their own account.</p>
      )}
      {METHODS.map((m) => {
        const a = accounts[m.id];
        return (
          <section key={m.id} className="card p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-semibold">{m.id === "telebirr" ? <TelebirrLogo className="h-9" /> : m.title}</h2>
              <label className="flex shrink-0 items-center gap-3 text-sm font-semibold">
                <input type="checkbox" checked={a.enabled} onChange={(e) => set(m.id, { enabled: e.target.checked })} className="switch" aria-label={`Accept ${m.title}`} />
                {a.enabled ? "On" : "Off"}
              </label>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label><span className="label">{m.label}</span><input value={a.account} onChange={(e) => set(m.id, { account: e.target.value })} className="field tabular-nums" inputMode="tel" autoComplete="off" placeholder={m.placeholder} maxLength={m.max} required={a.enabled} /></label>
              <label><span className="label">Account name</span><input value={a.name} onChange={(e) => set(m.id, { name: e.target.value })} className="field" autoComplete="off" placeholder="As on the receipt, in English" maxLength={100} required={a.enabled} /></label>
            </div>
          </section>
        );
      })}
      <section className="card p-6">
        {!demo && (
          <label className="block max-w-sm"><span className="label">Admin password</span><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" autoComplete="current-password" required /></label>
        )}
        <p className={`text-sm text-ink-faint ${demo ? "" : "mt-3"}`}>Buyers see changes right away. Payments sent to an old account won&apos;t be accepted.</p>
        {error && <p className="mt-4 text-sm text-sale" role="alert">{error}</p>}
        <button className="btn-primary mt-5" disabled={busy}>{busy ? "Saving…" : "Save accounts"}</button>
      </section>
    </form>
  );
}
