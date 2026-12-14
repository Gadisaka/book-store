import Link from "next/link";
import { CATEGORIES } from "@/lib/catalog";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/config";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="container-page grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">{SITE_TAGLINE}</p>
          <p className="ethiopic mt-2 max-w-sm text-sm text-ink-faint">የአማርኛና የኢትዮጵያ መጻሕፍት፣ በፒዲኤፍ በደቂቃዎች ውስጥ።</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-soft">Telebirr</span>
            <span className="rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-soft">CBE</span>
            <span className="rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-soft">PDF download</span>
          </div>
        </div>
        <div className="md:col-span-5">
          <h4 className="text-sm font-semibold text-ink">Categories</h4>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/books?category=${c.slug}`} className="text-ink-soft hover:text-brand-700">
                  {c.en} <span className="ethiopic text-ink-faint">· {c.am}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-3">
          <h4 className="text-sm font-semibold text-ink">Help</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
            <li><Link href="/#how-to-buy" className="hover:text-brand-700">How to buy</Link></li>
            <li><Link href="/#faq" className="hover:text-brand-700">Questions</Link></li>
            <li><Link href="/books?sale=1" className="hover:text-brand-700">Books on sale</Link></li>
            <li><Link href="/admin" className="hover:text-brand-700">Store admin</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</p>
          <p>Payments are checked against the real Telebirr or CBE receipt before your download opens.</p>
        </div>
      </div>
    </footer>
  );
}
