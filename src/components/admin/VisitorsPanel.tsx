"use client";

import { Fragment, useCallback, useEffect, useState } from "react";
import { api } from "./api";
import type { VisitorReport, VisitorRow, VisitorStage } from "@/lib/types";

const RANGES: [number, string][] = [[1, "Today"], [7, "7 days"], [30, "30 days"]];

const STAGES: Record<VisitorStage, [string, string]> = {
  browsed: ["Browsing", "bg-muted text-ink-soft"],
  checkout: ["Started checkout", "bg-ink text-white"],
  tried: ["Tried to pay", "bg-sale-soft text-sale"],
  bought: ["Bought", "bg-ok text-white"],
};

// Ethiopian time, wherever the admin happens to be.
const at = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const dayLabel = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

const Badge = ({ stage }: { stage: VisitorStage }) => <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${STAGES[stage][1]}`}>{STAGES[stage][0]}</span>;

function did(s: VisitorRow["steps"][number]) {
  const book = s.book ?? "a book";
  if (s.type === "search") return `Searched “${s.detail}”`;
  if (s.type === "checkout") return `${s.detail} · ${book}`;
  if (s.type === "pay") return `Asked to check a ${s.detail} payment · ${book}`;
  if (s.type === "paid") return `Paid for ${book}`;
  if (s.type === "failed") return `Payment check failed: ${s.detail}`;
  if (s.book) return `Looked at ${s.book}`;
  if (s.path === "/") return "Opened the home page";
  if (s.path === "/books") return "Browsed all books";
  return `Opened ${s.path}`;
}

export default function VisitorsPanel({ demo }: { demo: boolean }) {
  const [days, setDays] = useState(7);
  const [report, setReport] = useState<VisitorReport | null>(null);
  const [onlyCheckout, setOnlyCheckout] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    if (demo) return;
    api<VisitorReport>(`/api/admin/visitors?days=${days}`)
      .then((r) => { setReport(r); setError(""); })
      .catch((e) => setError(e.message));
  }, [demo, days]);

  useEffect(() => {
    setReport(null);
    load();
    const id = setInterval(load, 30_000);
    return () => clearInterval(id);
  }, [load]);

  const note = (text: string) => <p className="card px-6 py-16 text-center text-sm text-ink-soft">{text}</p>;
  if (demo) return note("No visitors in the preview.");

  const t = report?.totals;
  const max = Math.max(1, ...(report?.daily.map((d) => d.visitors) ?? []));
  const rows = report?.visitors.filter((v) => !onlyCheckout || v.stage !== "browsed") ?? [];

  return (
    <div className="space-y-4">
      <div className="segmented max-w-xs" role="group" aria-label="Time range">
        {RANGES.map(([n, label]) => (
          <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)} className={`segment ${days === n ? "segment-active" : ""}`}>{label}</button>
        ))}
      </div>

      {error && <p className="rounded-xl bg-sale-soft px-4 py-3 text-sm text-sale">{error}</p>}
      {!report || !t ? (
        !error && note("Loading…")
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {([["Visitors", t.visitors], ["Pages opened", t.views], ["Started checkout", t.checkout], ["Tried to pay", t.tried], ["Bought", t.bought]] as const).map(([k, v]) => (
              <div key={k} className="card px-5 py-4">
                <p className="text-3xl font-bold tracking-tight tabular-nums">{v}</p>
                <p className="mt-0.5 text-sm text-ink-faint">{k}</p>
              </div>
            ))}
          </div>

          {days > 1 && (
            <figure className="card px-5 py-4">
              <figcaption className="flex justify-between text-sm font-semibold"><span>Visitors per day</span><span className="font-normal text-ink-faint">Most: {Math.max(...report.daily.map((d) => d.visitors))}</span></figcaption>
              <div className="mt-4 flex h-32 items-end gap-0.5 border-b border-line">
                {report.daily.map((d) => (
                  <div key={d.day} className="group relative flex h-full flex-1 items-end justify-center" tabIndex={0} aria-label={`${dayLabel(d.day)}: ${d.visitors} visitors`}>
                    <div className="w-full max-w-10 rounded-t bg-ink group-hover:opacity-70" style={{ height: `${(d.visitors / max) * 100}%`, minHeight: d.visitors ? 2 : 0 }} />
                    <span className="pointer-events-none absolute -top-2 z-10 hidden rounded-lg border border-line bg-surface px-2 py-1 text-xs whitespace-nowrap shadow-card group-hover:block group-focus:block">{dayLabel(d.day)}: <b>{d.visitors}</b></span>
                  </div>
                ))}
              </div>
              <div className="mt-1.5 flex justify-between text-xs text-ink-faint">
                <span>{dayLabel(report.daily[0].day)}</span>
                <span>{dayLabel(report.daily[report.daily.length - 1].day)}</span>
              </div>
            </figure>
          )}

          {report.books.length > 0 && (
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[420px] text-sm">
                <thead className="bg-muted/60 text-left text-xs text-ink-faint uppercase">
                  <tr>{["Book", "Looked", "Checkout", "Bought"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {report.books.map((b) => (
                    <tr key={b.title}>
                      <td className="ethiopic px-4 py-2.5 font-medium">{b.title}</td>
                      <td className="px-4 py-2.5 tabular-nums">{b.viewed}</td>
                      <td className="px-4 py-2.5 tabular-nums">{b.checkout}</td>
                      <td className="px-4 py-2.5 tabular-nums">{b.bought}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="card overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <p className="font-semibold">What visitors did</p>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={onlyCheckout} onChange={(e) => setOnlyCheckout(e.target.checked)} /> Only those who started checkout
              </label>
            </div>
            {rows.length === 0 ? (
              <p className="px-6 py-12 text-center text-sm text-ink-soft">{onlyCheckout ? "Nobody has started checkout in this time." : "No visitors yet."}</p>
            ) : (
              <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-muted/60 text-left text-xs text-ink-faint uppercase">
                  <tr>{["Last seen", "Got to", "Books", "From", "Device", ""].map((h, i) => <th key={i} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((v) => (
                    <Fragment key={v.id}>
                      <tr onClick={() => setOpen(open === v.id ? null : v.id)} className="cursor-pointer hover:bg-muted/40">
                        <td className="px-4 py-3 whitespace-nowrap text-ink-soft">{at(v.last)}</td>
                        <td className="px-4 py-3"><Badge stage={v.stage} /></td>
                        <td className="ethiopic max-w-64 truncate px-4 py-3">{v.books.join(", ") || "—"}</td>
                        <td className="px-4 py-3">{v.source}</td>
                        <td className="px-4 py-3 capitalize">{v.device}</td>
                        <td className="px-4 py-3 text-right">
                          <button type="button" aria-expanded={open === v.id} className="font-semibold whitespace-nowrap">{open === v.id ? "Hide" : `${v.steps.length} ${v.steps.length === 1 ? "step" : "steps"}`}</button>
                        </td>
                      </tr>
                      {open === v.id && (
                        <tr>
                          <td colSpan={6} className="bg-muted/30 px-4 py-3">
                            <ol className="space-y-1">
                              {v.steps.map((s, i) => (
                                <li key={i} className="ethiopic flex gap-3">
                                  <span className="w-28 shrink-0 text-ink-faint">{at(s.at)}</span>
                                  <span>{did(s)}</span>
                                </li>
                              ))}
                            </ol>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <p className="text-xs text-ink-faint">
            Times are Ethiopian. A visitor is one browser, so one person on two devices counts twice. Your own visits from this browser aren&apos;t counted. History is kept for 90 days.
            {report.capped && " This range is very busy, so only the latest activity is shown."}
          </p>
        </>
      )}
    </div>
  );
}
