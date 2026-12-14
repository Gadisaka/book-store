import { toneFor, isEthiopic } from "@/lib/catalog";
import { withBase } from "@/lib/config";

interface Props {
  id: string;
  title: string;
  author: string;
  coverUrl: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  priority?: boolean;
}

const TITLE_SIZE = { sm: "text-[13px]", md: "text-lg", lg: "text-2xl", xl: "text-3xl sm:text-4xl" };

/** An uploaded poster, or a designed cover generated from the title. */
export default function BookCover({ id, title, author, coverUrl, size = "md", className = "", priority }: Props) {
  const frame = `relative aspect-[2/3] w-full overflow-hidden rounded-[6px] shadow-book ${className}`;
  if (coverUrl) {
    return (
      <div className={frame}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={withBase(coverUrl)}
          alt={`${title} by ${author}`}
          loading={priority ? "eager" : "lazy"}
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/20 to-transparent" />
      </div>
    );
  }
  const [bg, accent] = toneFor(id);
  const am = isEthiopic(title);
  return (
    <div className={frame} style={{ background: `linear-gradient(160deg, ${bg} 0%, color-mix(in oklab, ${bg} 70%, black) 100%)` }} role="img" aria-label={`${title} by ${author}`}>
      <svg className="absolute inset-0 h-full w-full opacity-[0.13]" viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden>
        <defs>
          <pattern id={`p-${id}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M10 0 L20 10 L10 20 L0 10 Z" fill="none" stroke={accent} strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="200" height="56" fill={`url(#p-${id})`} />
        <rect x="0" y="252" width="200" height="48" fill={`url(#p-${id})`} />
      </svg>
      <div className="absolute inset-x-0 top-[18.5%] h-px" style={{ background: accent, opacity: 0.7 }} />
      <div className="absolute inset-x-0 bottom-[16%] h-px" style={{ background: accent, opacity: 0.7 }} />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-[10%] text-center">
        <p
          className={`${TITLE_SIZE[size]} ${am ? "ethiopic font-bold leading-snug" : "font-display font-semibold leading-tight"} line-clamp-4 text-balance`}
          style={{ color: "#fff" }}
        >
          {title}
        </p>
        <span className="my-[7%] block h-[2px] w-[18%] rounded" style={{ background: accent }} />
        <p className={`${size === "sm" ? "text-[9px]" : size === "md" ? "text-xs" : "text-sm"} font-medium tracking-wide uppercase ${isEthiopic(author) ? "ethiopic normal-case" : ""}`} style={{ color: accent }}>
          {author}
        </p>
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/25 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-white/[0.10]" />
    </div>
  );
}
