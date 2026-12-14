"use client";

import { useEffect, useState } from "react";
import type { PaymentMethodId, PaymentMethodInfo } from "@/lib/types";
import { formatPrice } from "@/lib/catalog";
import { withBase } from "@/lib/config";

interface Props {
  bookId: string;
  title: string;
  finalPrice: number;
  methods: PaymentMethodInfo[];
  preview: boolean;
}

interface Result {
  downloadUrl: string;
  token: string;
  expiresAt: string;
  downloadsLeft: number;
  canEmail: boolean;
}

export default function BuyBox({ bookId, title, finalPrice, methods, preview }: Props) {
  const [method, setMethod] = useState<PaymentMethodId | null>(methods[0]?.id ?? null);
  const [reference, setReference] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const storeKey = `purchase:${bookId}`;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey) || "null") as Result | null;
      if (saved && Date.parse(saved.expiresAt) > Date.now()) setResult(saved);
    } catch {}
  }, [storeKey]);

  const m = methods.find((x) => x.id === method);

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text.replace(/\s/g, ""));
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch {}
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (preview || !method || !reference.trim()) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(withBase("/api/purchase"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ bookId, method, reference }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "We couldn't verify that payment.");
      setResult(json);
      localStorage.setItem(storeKey, JSON.stringify(json));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (result) return <Success result={result} title={title} onReset={() => { localStorage.removeItem(storeKey); setResult(null); setReference(""); }} />;

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line bg-brand-50/60 px-5 py-4 sm:px-6">
        <p className="font-semibold text-ink">Buy and download</p>
        <p className="text-sm text-ink-soft">
          Pay <span className="font-semibold text-ink">{formatPrice(finalPrice)}</span>, then enter your transaction number.
          <span className="ethiopic block text-ink-faint">ይክፈሉ፣ ከዚያ የግብይት ቁጥሩን ያስገቡ።</span>
        </p>
      </div>

      {methods.length === 0 ? (
        <p className="px-6 py-6 text-sm text-ink-soft">Payments aren&apos;t open yet. Please check back soon.</p>
      ) : (
        <form onSubmit={verify} className="space-y-5 px-5 py-5 sm:px-6">
          <div>
            <p className="label">1. Choose how to pay</p>
            <div className="grid grid-cols-2 gap-2">
              {methods.map((x) => (
                <button
                  type="button"
                  key={x.id}
                  onClick={() => { setMethod(x.id); setError(""); }}
                  className={`rounded-xl border px-3 py-3 text-left transition ${method === x.id ? "border-brand-600 bg-brand-50 ring-4 ring-brand-100" : "border-line bg-surface hover:border-brand-300"}`}
                >
                  <span className="block font-semibold text-ink">{x.label}</span>
                  <span className="ethiopic block text-xs text-ink-faint">{x.labelAm}</span>
                </button>
              ))}
            </div>
          </div>

          {m && (
            <div>
              <p className="label">2. Send {formatPrice(finalPrice)} to</p>
              <div className="rounded-xl border border-dashed border-brand-300 bg-canvas p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-ink-faint">{m.accountLabel}</p>
                    <p className="truncate font-mono text-lg font-semibold tracking-wide text-ink">{m.account}</p>
                    {m.name && <p className="text-sm text-ink-soft">{m.name}</p>}
                  </div>
                  <button type="button" onClick={() => copy(m.account, "acct")} className="btn-secondary shrink-0 px-3 py-2 text-xs">
                    {copied === "acct" ? "Copied" : "Copy"}
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm">
                  <span className="text-ink-soft">Amount</span>
                  <span className="font-bold text-ink">{formatPrice(finalPrice)}</span>
                </div>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="ref" className="label">3. Enter the transaction number</label>
            <input
              id="ref"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder={m?.referenceHint}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              className="field font-mono"
              disabled={preview}
            />
            <p className="mt-1.5 text-xs text-ink-faint">{m?.referenceHint}</p>
          </div>

          {error && <p className="rounded-xl bg-sale-soft px-4 py-3 text-sm font-medium text-sale" role="alert">{error}</p>}

          <button className="btn-primary w-full py-3.5 text-base" disabled={preview || busy || !reference.trim()}>
            {busy ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Checking your payment…
              </>
            ) : (
              "Verify payment and download"
            )}
          </button>
          {busy && <p className="text-center text-xs text-ink-faint">Bank receipts can take up to 30 seconds to check.</p>}
          {preview && (
            <p className="rounded-xl bg-muted px-4 py-3 text-center text-xs text-ink-soft">
              This is a preview, so buying is turned off. On the live store, payment is checked automatically.
            </p>
          )}
        </form>
      )}
      <div className="flex items-center gap-2 border-t border-line px-5 py-3 text-xs text-ink-faint sm:px-6">
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-brand-600" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7l7-4Z" /><path d="m9 12 2 2 4-4" /></svg>
        Your payment is checked against the real bank receipt. No account needed.
      </div>
    </div>
  );
}

function Success({ result, title, onReset }: { result: Result; title: string; onReset: () => void }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");
  const expires = new Date(result.expiresAt);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const res = await fetch(withBase("/api/purchase/email"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: result.token, email }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) setState("sent");
    else {
      setState("error");
      setMsg(json.error || "We couldn't send the email.");
    }
  }

  return (
    <div className="card overflow-hidden border-brand-200">
      <div className="bg-brand-600 px-6 py-6 text-white">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="m5 12 5 5 9-10" /></svg>
        </span>
        <p className="mt-3 text-lg font-semibold">Payment confirmed</p>
        <p className="ethiopic text-white/85">ክፍያዎ ተረጋግጧል። እናመሰግናለን!</p>
      </div>
      <div className="space-y-4 px-6 py-5">
        <a href={withBase(result.downloadUrl)} className="btn-primary w-full py-3.5 text-base">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 20h14" /></svg>
          Download {title.length > 28 ? "the PDF" : title}
        </a>
        <p className="text-center text-xs text-ink-faint">
          Works {result.downloadsLeft} more {result.downloadsLeft === 1 ? "time" : "times"}, until {expires.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}.
        </p>
        {result.canEmail && (
          <form onSubmit={send} className="rounded-xl bg-canvas p-4">
            <label htmlFor="em" className="label">Email me this link</label>
            {state === "sent" ? (
              <p className="text-sm font-medium text-brand-700">Sent. Check your inbox.</p>
            ) : (
              <div className="flex gap-2">
                <input id="em" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="field" />
                <button className="btn-secondary shrink-0 px-4" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send"}</button>
              </div>
            )}
            {state === "error" && <p className="mt-2 text-sm text-sale">{msg}</p>}
          </form>
        )}
        <button onClick={onReset} className="w-full text-center text-xs text-ink-faint hover:text-ink">Buy with another transaction</button>
      </div>
    </div>
  );
}
