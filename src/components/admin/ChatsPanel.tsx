"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";
import type { ChatMessage, ChatSummary } from "@/lib/types";

const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function ChatsPanel({ demo, chats, reload }: { demo: boolean; chats: ChatSummary[]; reload: () => void }) {
  const [id, setId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const current = useRef(id);
  current.current = id;
  const end = useRef<HTMLDivElement>(null);
  const chat = chats.find((c) => c.id === id);

  const open = useCallback(async (next: string) => {
    try {
      const r = await api<{ messages: ChatMessage[] }>(`/api/admin/chats/${next}`);
      if (current.current === next) setMessages(r.messages);
      reload();
    } catch (e) {
      setError((e as Error).message);
    }
  }, [reload]);

  // Reload the open chat when the visitor writes again.
  useEffect(() => {
    if (id && chat?.unread) open(id);
  }, [id, chat?.unread, chat?.updatedAt, open]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!id || !text.trim()) return;
    setBusy(true);
    setError("");
    try {
      const r = await api<{ messages: ChatMessage[] }>(`/api/admin/chats/${id}`, { method: "POST", body: JSON.stringify({ text }) });
      setMessages(r.messages);
      setText("");
      reload();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!id || !confirm("Delete this chat?")) return;
    try {
      await api(`/api/admin/chats/${id}`, { method: "DELETE" });
      setId(null);
      reload();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  if (demo || !chats.length) return <p className="card px-6 py-16 text-center text-sm text-ink-soft">No messages yet.</p>;

  return (
    <div className="grid gap-4 md:grid-cols-[19rem_1fr] md:items-start">
      <ul className={`card max-h-[32rem] divide-y divide-line overflow-y-auto ${id ? "hidden md:block" : ""}`}>
        {chats.map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => { setId(c.id); current.current = c.id; setMessages([]); setError(""); open(c.id); }} className={`block w-full px-4 py-3 text-left hover:bg-muted/60 ${c.id === id ? "bg-muted" : ""}`}>
              <span className="flex items-center justify-between gap-2 text-xs text-ink-faint">
                {when(c.updatedAt)}
                {c.unread > 0 ? <span className="rounded-full bg-sale px-2 py-0.5 font-semibold text-white">{c.unread} new</span> : c.lastFrom === "admin" ? "Replied" : "Waiting"}
              </span>
              <span className={`ethiopic mt-1 block truncate text-sm ${c.unread ? "font-semibold" : ""}`}>{c.lastFrom === "admin" && "You: "}{c.lastText}</span>
            </button>
          </li>
        ))}
      </ul>

      {id ? (
        <div className="card flex max-h-[32rem] min-h-80 flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2 text-sm">
            <button type="button" onClick={() => setId(null)} className="btn-ghost px-3 py-2 md:hidden">Back</button>
            <span className="min-w-0 flex-1 truncate text-ink-faint md:pl-2">{chat?.page && <>Asked from <a href={chat.page} target="_blank" rel="noreferrer" className="underline">{chat.page}</a></>}</span>
            <button type="button" onClick={remove} className="btn-ghost px-3 py-2 text-sale hover:bg-sale-soft hover:text-sale">Delete</button>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div key={i} className={`w-fit max-w-[80%] ${m.from === "admin" ? "ml-auto text-right" : ""}`}>
                <p className={`ethiopic rounded-2xl px-3.5 py-2 text-left text-sm break-words whitespace-pre-wrap ${m.from === "admin" ? "bg-ink text-white" : "bg-muted"}`}>{m.text}</p>
                <p className="mt-0.5 text-[11px] text-ink-faint">{when(m.at)}</p>
              </div>
            ))}
            <div ref={end} />
          </div>
          {error && <p className="bg-sale-soft px-4 py-2 text-sm text-sale">{error}</p>}
          <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Reply" aria-label="Reply" className="field min-w-0 flex-1 rounded-full" />
            <button className="btn-primary shrink-0 px-5" disabled={busy || !text.trim()}>Send</button>
          </form>
        </div>
      ) : (
        <p className="card hidden px-6 py-16 text-center text-sm text-ink-soft md:block">Pick a chat to reply.</p>
      )}
    </div>
  );
}
