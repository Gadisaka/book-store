import { SITE_NAME, SITE_NAME_AM } from "@/lib/config";

export default function Logo({ compact }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 6.5C10.2 5.2 7.6 4.5 4 4.5v13c3.6 0 6.2.7 8 2 1.8-1.3 4.4-2 8-2v-13c-3.6 0-6.2.7-8 2Z" />
          <path d="M12 6.5v13" />
          <path d="M12 2.5v1.5" />
        </svg>
      </span>
      <span className="leading-none">
        <span className="block font-display text-lg font-semibold tracking-tight text-ink">{SITE_NAME}</span>
        {!compact && <span className="ethiopic block text-[11px] leading-tight text-ink-faint">{SITE_NAME_AM}</span>}
      </span>
    </span>
  );
}
