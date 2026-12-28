"use client";

import { useEffect, useRef, useState } from "react";

/** Shows the first few lines, with a "More" button only when there is more. */
export default function Expandable({ text, className = "" }: { text: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || open) return;
    const measure = () => setLong(el.scrollHeight > el.clientHeight + 2);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text, open]);

  return (
    <div>
      <p ref={ref} className={`whitespace-pre-line ${open ? "" : "line-clamp-4"} ${className}`}>{text}</p>
      {(long || open) && (
        <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-1 min-h-11 font-semibold text-ink hover:underline">
          {open ? "Less" : "More"}
        </button>
      )}
    </div>
  );
}
