import { SITE_NAME } from "@/lib/config";

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      {/* Sunrise over an open book. Same drawing as app/icon.svg. */}
      <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden>
        <rect width="32" height="32" rx="9" fill="#1d1d1f"/>
        <path d="M10.5 17a5.5 5.5 0 0 1 11 0Z" fill="#f5b942"/>
        <path d="M16 5.5v3M8 9.5l2.2 2.2M24 9.5l-2.2 2.2" stroke="#f5b942" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M16 21.5c-2.4-2-5.4-2.4-9.5-1.8M16 21.5c2.4-2 5.4-2.4 9.5-1.8M16 25.8c-2.4-2-5.4-2.4-9.5-1.8M16 25.8c2.4-2 5.4-2.4 9.5-1.8" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none"/>
      </svg>
      <span className="text-[17px] font-semibold tracking-tight whitespace-nowrap text-ink">{SITE_NAME}</span>
    </span>
  );
}
