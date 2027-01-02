"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatMessage } from "@/lib/types";
import { withBase } from "@/lib/config";
import Icon from "./Icons";

export const OPEN_HELP = "open-help";

const TOKEN = "help:token";
const SEEN = "help:seen";
const SUGGESTIONS = ["How do I pay?", "I paid but can't download", "መጽሐፉን እንዴት እገዛለሁ?", "Which book should I read?"];

const stored = (key: string) => {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
};
const store = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {}
};

export default function HelpChat() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [seen, setSeen] = useState(0);
  const end = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const token = stored(TOKEN);
    if (!token || document.hidden) return;
    try {
      const res = await fetch(withBase("/api/chat"), { headers: { "x-chat": token }, cache: "no-store" });
      if (res.ok) setMessages((await res.json()).messages);
    } catch {}
  }, []);

  // Check for replies often while the chat is open, now and then while it isn't.
  useEffect(() => {
    load();
    const id = setInterval(load, open ? 5000 : 60_000);
    return () => clearInterval(id);
  }, [open, load]);

  useEffect(() => {
    setSeen(Number(stored(SEEN)) || 0);
    const show = () => setOpen(true);
    window.addEventListener(OPEN_HELP, show);
    return () => window.removeEventListener(OPEN_HELP, show);
  }, []);

  const replies = messages.filter((m) => m.from === "admin").length;
  useEffect(() => {
    if (!open) return;
    setSeen(replies);
    store(SEEN, String(replies));
    end.current?.scrollIntoView({ block: "nearest" });
  }, [open, replies, messages.length]);

  async function send(value: string) {
    const message = value.trim();
    if (!message || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(withBase("/api/chat"), {
        method: "POST",
        headers: { "content-type": "application/json", "x-chat": stored(TOKEN) },
        body: JSON.stringify({ text: message, page: path }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Your message didn't send. Please try again.");
      store(TOKEN, json.token);
      setMessages(json.messages);
      setText("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (path.startsWith("/admin")) return null;
  const unread = !open && replies > seen;
  // Book pages have a buy bar and other pages a tab bar, so stay above them on phones.
  const bottom = "bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:bottom-6";

  return (
    <>
      {open && (
        <section role="dialog" aria-label="Help chat" onKeyDown={(e) => e.key === "Escape" && setOpen(false)} className={`fixed right-3 left-3 z-50 flex max-h-[min(32rem,70dvh)] flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-2xl sm:left-auto sm:w-[22rem] ${bottom}`}>
          <header className="flex items-center justify-between gap-3 border-b border-line py-2 pr-2 pl-5">
            <div className="leading-tight">
              <h2 className="font-semibold">Help</h2>
              <p className="ethiopic text-xs text-ink-faint">እንዴት እንርዳዎ?</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close help" className="grid h-11 w-11 place-items-center rounded-full text-ink-faint hover:text-ink">
              <Icon name="close" className="h-5 w-5" />
            </button>
          </header>

          <div className="min-h-40 flex-1 space-y-2 overflow-y-auto px-4 py-4" aria-live="polite">
            <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-muted px-3.5 py-2 text-sm">Hello! Ask us anything. We reply here, so check back soon.</p>
            {messages.map((m, i) => (
              <p key={i} className={`ethiopic w-fit max-w-[85%] rounded-2xl px-3.5 py-2 text-sm break-words whitespace-pre-wrap ${m.from === "user" ? "ml-auto rounded-br-md bg-ink text-white" : "rounded-bl-md bg-muted"}`}>
                {m.text}
              </p>
            ))}
            {!messages.length && (
              <div className="flex flex-col items-end gap-2 pt-2">
                {SUGGESTIONS.map((s) => (
                  <button type="button" key={s} onClick={() => send(s)} disabled={busy} className="ethiopic chip text-left">{s}</button>
                ))}
              </div>
            )}
            <div ref={end} />
          </div>

          {error && <p className="bg-sale-soft px-4 py-2 text-sm text-sale" role="alert">{error}</p>}
          <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2 border-t border-line p-3">
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Write a message" aria-label="Your message" className="field min-w-0 flex-1 rounded-full" autoFocus />
            <button className="btn-primary shrink-0 px-5" disabled={busy || !text.trim()}>{busy ? "…" : "Send"}</button>
          </form>
        </section>
      )}
      {!open && (
        <button type="button" onClick={() => setOpen(true)} aria-label={unread ? "Help, new reply" : "Help"} className={`fixed right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-ink text-white shadow-xl transition hover:scale-105 ${bottom}`}>
          <Icon name="help" className="h-7 w-7" />
          {unread && <span className="absolute top-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-sale" />}
        </button>
      )}
    </>
  );
}
