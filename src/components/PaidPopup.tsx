"use client";

import { useEffect, useRef } from "react";
import Icon from "./Icons";

/** The card that pops up the moment a payment is confirmed. */
export default function PaidPopup({ title, downloadUrl, onClose }: { title: string; downloadUrl: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      aria-labelledby="paid-title"
      className="paid-card m-auto w-[min(22rem,calc(100vw-2rem))] rounded-[2rem] bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    >
      <div className="px-6 pt-9 pb-5 text-center">
        <svg viewBox="0 0 80 80" className="mx-auto h-24 w-24" aria-hidden>
          <circle className="paid-disc" cx="40" cy="40" r="36" fill="#22a85a" />
          <path className="paid-tick" d="m24 41.5 11 11 21-23" pathLength="1" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h2 id="paid-title" className="mt-5 text-2xl font-bold tracking-tight">Payment confirmed</h2>
        <p className="ethiopic mt-0.5 text-ink-soft">ክፍያዎ ተረጋግጧል። እናመሰግናለን!</p>
        <p className="ethiopic mt-3 truncate text-sm text-ink-faint">{title}</p>
        <a href={downloadUrl} className="btn-primary mt-5 min-h-[52px] w-full text-base">
          <Icon name="download" /> Download PDF
        </a>
        <button type="button" onClick={() => ref.current?.close()} className="mt-2 min-h-11 w-full text-sm font-medium text-ink-faint hover:text-ink">
          Close
        </button>
      </div>
    </dialog>
  );
}
