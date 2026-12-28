import Link from "next/link";
import { SITE_NAME } from "@/lib/config";

const LINKS = [
  ["/books", "Books"],
  ["/#how-to-buy", "How to buy"],
  ["/#faq", "Questions"],
  ["/admin", "Admin"],
];

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="container-page flex flex-col gap-4 pt-6 pb-32 text-sm text-ink-faint sm:flex-row sm:items-center sm:justify-between md:pb-8">
        <p>© {new Date().getFullYear()} {SITE_NAME}</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {LINKS.map(([href, label]) => (
            <li key={href}><Link href={href} className="transition hover:text-ink">{label}</Link></li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
