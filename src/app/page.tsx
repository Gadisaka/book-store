import Link from "next/link";
import BookCard from "@/components/BookCard";
import BookCover from "@/components/BookCover";
import { SaleBadge } from "@/components/Price";
import HeroSearch from "@/components/HeroSearch";
import { getStoreSale, listBooks } from "@/lib/books";
import { CATEGORIES, formatPrice } from "@/lib/catalog";
import { saleIsRunning } from "@/lib/pricing";

export default async function Home() {
  const [books, sale] = await Promise.all([listBooks(), getStoreSale()]);
  const featured = books.filter((b) => b.featured).slice(0, 8);
  const onSale = books.filter((b) => b.discountPercent > 0).sort((a, b) => b.discountPercent - a.discountPercent);
  const newest = books.slice(0, 10);
  const heroBooks = (featured.length >= 3 ? featured : books).slice(0, 3);
  const counts = new Map<string, number>();
  books.forEach((b) => counts.set(b.category, (counts.get(b.category) ?? 0) + 1));
  const cats = CATEGORIES.filter((c) => counts.get(c.slug));

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_85%_-10%,var(--color-brand-100),transparent_60%),radial-gradient(40rem_24rem_at_-10%_110%,var(--color-brand-50),transparent_60%)]" />
        <div className="container-page grid items-center gap-12 pt-12 pb-16 lg:grid-cols-[1.05fr_1fr] lg:pt-20 lg:pb-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-surface px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" /> Instant PDF delivery · ወዲያውኑ ያውርዱ
            </p>
            <h1 className="mt-6 font-display text-[2.6rem] leading-[1.05] font-semibold tracking-tight text-ink sm:text-6xl">
              Ethiopian books,
              <br />
              <span className="text-brand-600">ready to read</span> today.
            </h1>
            <p className="ethiopic mt-4 text-xl font-semibold text-ink-soft sm:text-2xl">ምርጥ የአማርኛ መጻሕፍት፣ በአንድ ቦታ።</p>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">
              Fiction, history, poetry and more. Pay with Telebirr or CBE, and your PDF download opens as soon as the payment is confirmed. No account needed.
            </p>
            <HeroSearch />
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
              {[
                [String(books.length), "Books", "መጻሕፍት"],
                [String(cats.length), "Categories", "ዘርፎች"],
                ["< 1 min", "To download", "ለማውረድ"],
              ].map(([v, l, a]) => (
                <div key={l} className="rounded-2xl border border-line bg-surface/80 px-4 py-3 shadow-card">
                  <dt className="text-2xl font-bold tracking-tight text-ink">{v}</dt>
                  <dd className="text-xs text-ink-soft">
                    {l} <span className="ethiopic text-ink-faint">· {a}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute inset-6 -z-10 rounded-[2.5rem] bg-brand-600/10 blur-2xl" />
            <div className="relative grid grid-cols-3 items-end gap-4 rounded-[2rem] border border-line bg-surface/70 p-6 shadow-lift sm:gap-6 sm:p-8">
              {heroBooks.map((b, i) => (
                <Link key={b.id} href={`/books/${b.id}`} className={`group transition duration-300 hover:-translate-y-2 ${i === 1 ? "-translate-y-6 sm:-translate-y-8" : ""}`}>
                  <BookCover id={b.id} title={b.title} author={b.author} coverUrl={b.coverUrl} size="sm" priority />
                </Link>
              ))}
              <div className="col-span-3 mt-2 flex items-center justify-between rounded-2xl bg-canvas px-4 py-3">
                <div>
                  <p className="text-xs text-ink-faint">Editor&apos;s pick</p>
                  <p className="ethiopic line-clamp-1 font-semibold">{heroBooks[1]?.title ?? heroBooks[0]?.title}</p>
                </div>
                {heroBooks[1] && (
                  <span className="shrink-0 text-sm font-bold text-brand-700">{formatPrice(heroBooks[1].finalPrice)}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-page">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Browse</p>
            <h2 className="section-title mt-1">Find your next book</h2>
          </div>
          <Link href="/books" className="hidden text-sm font-semibold text-brand-700 hover:underline sm:block">All books →</Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {cats.map((c) => (
            <Link key={c.slug} href={`/books?category=${c.slug}`} className="group card flex items-center justify-between px-5 py-4 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift">
              <div>
                <p className="font-semibold text-ink group-hover:text-brand-700">{c.en}</p>
                <p className="ethiopic text-sm text-ink-faint">{c.am}</p>
              </div>
              <span className="grid h-8 min-w-8 place-items-center rounded-full bg-brand-50 px-2 text-xs font-bold text-brand-700">{counts.get(c.slug)}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="container-page mt-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Featured · ተመራጭ</p>
              <h2 className="section-title mt-1">Readers&apos; favourites</h2>
            </div>
            <Link href="/books" className="text-sm font-semibold text-brand-700 hover:underline">See all →</Link>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {featured.map((b, i) => <BookCard key={b.id} book={b} priority={i < 4} />)}
          </div>
        </section>
      )}

      {/* On sale */}
      {onSale.length > 0 && (
        <section className="mt-20 bg-surface py-16">
          <div className="container-page">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="eyebrow text-sale">On sale · ቅናሽ</p>
                <h2 className="section-title mt-1">
                  {saleIsRunning(sale) ? sale.label : "Limited-time discounts"}
                </h2>
                <p className="mt-2 max-w-xl text-ink-soft">
                  {saleIsRunning(sale)
                    ? `Up to ${Math.max(...onSale.map((b) => b.discountPercent))}% off selected books${sale.end ? `, until ${new Date(sale.end).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}` : ""}.`
                    : "Selected books at a lower price, for a short time."}
                </p>
              </div>
              <Link href="/books?sale=1" className="btn-secondary self-start lg:self-auto">Shop all deals</Link>
            </div>
            <div className="no-scrollbar -mx-4 mt-8 flex snap-x gap-5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
              {onSale.map((b) => (
                <Link key={b.id} href={`/books/${b.id}`} className="group flex w-[260px] shrink-0 snap-start gap-4 rounded-2xl border border-line bg-canvas p-4 transition hover:border-brand-300 hover:bg-brand-50 sm:w-[320px]">
                  <div className="w-24 shrink-0">
                    <BookCover id={b.id} title={b.title} author={b.author} coverUrl={b.coverUrl} size="sm" />
                  </div>
                  <div className="flex min-w-0 flex-col">
                    <SaleBadge percent={b.discountPercent} className="self-start" />
                    <p className="ethiopic mt-2 line-clamp-2 font-semibold leading-snug group-hover:text-brand-700">{b.title}</p>
                    <p className="ethiopic line-clamp-1 text-sm text-ink-soft">{b.author}</p>
                    <div className="mt-auto pt-2">
                      <span className="font-bold text-sale">{formatPrice(b.finalPrice)}</span>{" "}
                      <span className="text-sm text-ink-faint line-through">{formatPrice(b.price)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New arrivals */}
      <section className="container-page mt-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">New arrivals · አዲስ</p>
            <h2 className="section-title mt-1">Just added</h2>
          </div>
          <Link href="/books?sort=new" className="text-sm font-semibold text-brand-700 hover:underline">See all →</Link>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {newest.map((b) => <BookCard key={b.id} book={b} />)}
        </div>
      </section>

      {/* How to buy */}
      <section id="how-to-buy" className="container-page mt-24 scroll-mt-24">
        <div className="overflow-hidden rounded-[2rem] bg-brand-800 text-white">
          <div className="grid gap-10 p-8 sm:p-12 lg:grid-cols-[0.9fr_1.1fr] lg:p-16">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-brand-200 uppercase">How to buy · እንዴት እንደሚገዙ</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Three steps. No account.</h2>
              <p className="mt-4 max-w-md text-white/75">
                Pay from your phone, type the transaction number, and download. We check your payment against the real Telebirr or CBE receipt, so it only takes a moment.
              </p>
              <div className="mt-6 flex gap-2">
                <span className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold">Telebirr</span>
                <span className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold">CBE Birr / CBE</span>
              </div>
            </div>
            <ol className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {[
                ["Choose a book", "መጽሐፍ ይምረጡ", "Open the book's page and see the price and the account to pay."],
                ["Pay and copy the number", "ይክፈሉ", "Send the amount with Telebirr or CBE. You'll get a transaction number by SMS."],
                ["Download the PDF", "ያውርዱ", "Paste the number on the book page. Your download link opens right away."],
              ].map(([t, a, d], i) => (
                <li key={t} className="rounded-2xl bg-white/[0.07] p-5 ring-1 ring-white/10">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-sm font-bold text-brand-800">{i + 1}</span>
                  <p className="mt-4 font-semibold">{t}</p>
                  <p className="ethiopic text-sm text-brand-200">{a}</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="container-page mt-20 grid gap-5 md:grid-cols-3">
        {[
          ["Made for Amharic", "Every page is set in clear Ge'ez type, on phones and computers.", "M4 6h16M4 12h10M4 18h7"],
          ["Instant and private", "No sign-up. Your file is delivered by a private link that only you have.", "M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7l7-4Z"],
          ["Keep it forever", "A clean PDF you can read offline, on any device, as often as you like.", "M12 4v11m0 0 4-4m-4 4-4-4M5 20h14"],
        ].map(([t, d, icon]) => (
          <div key={t} className="card p-6">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={icon} /></svg>
            </span>
            <h3 className="mt-4 font-semibold text-ink">{t}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{d}</p>
          </div>
        ))}
      </section>

      {/* FAQ */}
      <section id="faq" className="container-page mt-20 scroll-mt-24">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow">Questions · ጥያቄዎች</p>
            <h2 className="section-title mt-1">Good to know</h2>
            <p className="mt-3 text-ink-soft">Anything else? Contact the store with your transaction number and we&apos;ll help.</p>
          </div>
          <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {[
              ["Do I need an account?", "No. Pay, enter your transaction number, and download. That's all."],
              ["What do I get?", "A PDF of the book. You can read it on your phone, tablet or computer."],
              ["What if I lose the link?", "Enter the same transaction number on the book page again, and you'll get your link back while it's still valid."],
              ["How long does the link work?", "For two days, and for a few downloads, so you can save it to more than one device."],
              ["Can I get it by email?", "Yes. After paying, you can send the link to your email."],
            ].map(([q, a]) => (
              <details key={q} className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                  {q}
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-muted text-ink-soft transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
