"use client";

import { useEffect, useRef, useState } from "react";
import type { PaymentMethodId, PaymentMethodInfo } from "@/lib/types";
import { formatPrice } from "@/lib/catalog";
import { withBase } from "@/lib/config";
import Icon from "./Icons";
import PaidPopup from "./PaidPopup";
import TelebirrLogo from "./TelebirrLogo";
import { extractReference } from "@/lib/payments/reference";
import { OPEN_HELP } from "./HelpChat";
import { track, visitor } from "@/lib/track";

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
  // Only for a payment confirmed just now, not one remembered from an earlier visit.
  const [justPaid, setJustPaid] = useState(false);
  const storeKey = `purchase:${bookId}`;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey) || "null") as Result | null;
      if (saved && Date.parse(saved.expiresAt) > Date.now()) setResult(saved);
    } catch {}
  }, [storeKey]);

  const started = useRef(new Set<string>());
  /** Notes the first time someone takes each step towards paying. */
  function checkout(step: string) {
    if (preview || started.current.has(step)) return;
    started.current.add(step);
    track("checkout", step);
  }

  const m = methods.find((x) => x.id === method);
  const [found, setFound] = useState(false);

  /** Keeps only the transaction number from a pasted SMS; the rest never leaves the phone. */
  function takeMessage(value: string) {
    if (value.trim()) checkout("Entered a transaction number");
    const ref = method && value.trim().length > 20 ? extractReference(method, value) : null;
    if (!ref) return false;
    setReference(ref);
    setFound(ref !== value.trim());
    setError("");
    return true;
  }

  async function copy(text: string, key: string) {
    checkout("Copied the account number");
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
    track("pay", method);
    try {
      const res = await fetch(withBase("/api/purchase"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ bookId, method, reference, visitor: visitor() }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "We couldn't verify that payment.");
      setResult(json);
      setJustPaid(true);
      localStorage.setItem(storeKey, JSON.stringify(json));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return (
      <>
        <Success result={result} title={title} onReset={() => { localStorage.removeItem(storeKey); setResult(null); setReference(""); }} />
        {justPaid && <PaidPopup title={title} downloadUrl={withBase(result.downloadUrl)} onClose={() => setJustPaid(false)} />}
      </>
    );
  }

  return (
    <div className="glass overflow-hidden rounded-[1.75rem] p-5">
      {methods.length === 0 ? (
        <div className="py-6 text-center">
          <p className="text-lg font-semibold">Payments open soon</p>
          <p className="ethiopic mt-1 text-sm text-ink-soft">ክፍያ በቅርቡ ይጀምራል።</p>
        </div>
      ) : (
        <form onSubmit={verify} className="space-y-4">
          <div className="segmented" role="group" aria-label="Payment method">
            {methods.map((x) => (
              <button
                type="button"
                key={x.id}
                aria-pressed={method === x.id}
                onClick={() => { checkout(`Chose ${x.label}`); setMethod(x.id); setError(""); setReference(""); setFound(false); }}
                className={`segment ${method === x.id ? "segment-active" : ""}`}
              >
                {x.id === "telebirr" ? <TelebirrLogo className="mx-auto h-8" /> : x.label}
              </button>
            ))}
          </div>

          {m && (
            <div className="divide-y divide-black/[0.07] rounded-2xl bg-white/70">
              <div className="flex items-center justify-between gap-3 py-2.5 pr-2.5 pl-4">
                <div className="min-w-0">
                  <p className="text-xs text-ink-faint">Send to{m.name && ` ${m.name}`}</p>
                  <p className="text-lg font-semibold tracking-wide break-all tabular-nums">{m.account}</p>
                </div>
                <button type="button" onClick={() => copy(m.account, "acct")} aria-live="polite" className="btn-secondary shrink-0 px-4 text-sm">
                  {copied === "acct" ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-sm text-ink-faint">Amount</span>
                <span className="font-semibold">{formatPrice(finalPrice)}</span>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="ref" className="label">Transaction number or SMS <span className="ethiopic font-normal text-ink-faint">የግብይት ቁጥር</span></label>
            <input
              id="ref"
              value={reference}
              onChange={(e) => { if (!takeMessage(e.target.value)) { setReference(e.target.value); setFound(false); } }}
              onPaste={(e) => { if (takeMessage(e.clipboardData.getData("text"))) e.preventDefault(); }}
              placeholder={method === "cbe" ? "Paste SMS or FT2513001V2G" : "Paste SMS or CE2513001X"}
              aria-describedby="ref-hint"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              className="field h-12 bg-white/70"
              disabled={preview}
            />
            <p id="ref-hint" className={`mt-1.5 text-xs ${found ? "font-medium text-ink" : "text-ink-faint"}`} aria-live="polite">{found ? "Found it in your message." : method === "cbe" ? "Paste the whole SMS, the FT number or the receipt link" : "Paste the whole SMS or just the number"}</p>
          </div>

          {error && <p className="rounded-2xl bg-sale-soft px-4 py-3 text-sm font-medium text-sale" role="alert">{error}</p>}

          <button className="btn-primary min-h-[52px] w-full text-base" disabled={preview || busy || !reference.trim()}>
            {busy ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Checking…
              </>
            ) : (
              "Verify and download"
            )}
          </button>
          <p className="flex items-center justify-center gap-1.5 text-xs text-ink-faint">
            {preview ? "Buying is off in this preview." : busy ? "This can take up to a minute. Keep this page open." : <><Icon name="shield" className="h-4 w-4" /> Checked with your bank receipt</>}
          </p>
        </form>
      )}
      {!preview && <HelpLink />}
    </div>
  );
}

function HelpLink() {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_HELP))} className="mt-2 flex min-h-11 w-full items-center justify-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink">
      <Icon name="help" className="h-4 w-4" /> Need help paying?
    </button>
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
    <div className="glass overflow-hidden rounded-[1.75rem] p-5">
      <div className="py-3 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ink text-white">
          <Icon name="check" className="h-7 w-7" />
        </span>
        <p className="mt-4 text-xl font-bold tracking-tight">Payment confirmed</p>
        <p className="ethiopic text-ink-soft">እናመሰግናለን!</p>
      </div>
      <div className="mt-3 space-y-4">
        <a href={withBase(result.downloadUrl)} aria-label={`Download ${title}`} className="btn-primary min-h-[52px] w-full text-base">
          <Icon name="download" /> Download PDF
        </a>
        <p className="text-center text-xs text-ink-faint">
          {result.downloadsLeft} {result.downloadsLeft === 1 ? "download" : "downloads"} left, until {expires.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
        </p>
        {result.canEmail && (
          <form onSubmit={send} className="rounded-2xl bg-white/70 p-4">
            <label htmlFor="em" className="label">Email me this link</label>
            {state === "sent" ? (
              <p className="text-sm font-medium">Sent. Check your inbox.</p>
            ) : (
              <div className="flex gap-2">
                <input id="em" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="field" />
                <button className="btn-secondary shrink-0 px-4" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send"}</button>
              </div>
            )}
            {state === "error" && <p className="mt-2 text-sm text-sale">{msg}</p>}
          </form>
        )}
        <button onClick={onReset} className="min-h-11 w-full text-center text-sm text-ink-faint hover:text-ink">Use another transaction number</button>
        <HelpLink />
      </div>
    </div>
  );
}
