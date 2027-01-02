"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const two = (n: number) => String(n).padStart(2, "0");

/** The black sale line, with a live count down to the end of the sale. */
export default function SaleBar({ label, percent, scope, end }: { label: string; percent: number; scope: string; end: string | null }) {
  // The time is only read in the browser, so server and first render match.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!end) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [end]);

  const left = end && now !== null ? Date.parse(end) - now : null;
  if (left !== null && left <= 0) return null;
  const until = end ? new Date(end).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Addis_Ababa" }) : "";

  return (
    <Link href="/books?sale=1" className="block bg-ink text-white transition hover:bg-black">
      <span className="container-page flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2.5 text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-white/70">
          {percent}% off{scope && ` ${scope}`}
          {until && <span className="hidden sm:inline"> until {until}</span>}
        </span>
        {left !== null && (
          <span role="timer" aria-label="Time left" className="rounded-full bg-white/15 px-2.5 py-0.5 font-semibold tabular-nums">
            {Math.floor(left / 864e5)}d {two(Math.floor(left / 36e5) % 24)}h {two(Math.floor(left / 6e4) % 60)}m {two(Math.floor(left / 1000) % 60)}s
          </span>
        )}
      </span>
    </Link>
  );
}
