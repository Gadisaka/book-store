import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookCard from "@/components/BookCard";
import BookCover from "@/components/BookCover";
import BuyBox from "@/components/BuyBox";
import Countdown from "@/components/Countdown";
import { Price, SaleBadge } from "@/components/Price";
import ShareButtons from "@/components/ShareButtons";
import { getBook, listBooks, usingSamples } from "@/lib/books";
import { categoryOf, formatPrice, formatSize, isEthiopic, languageOf } from "@/lib/catalog";
import { IS_STATIC, SITE_NAME } from "@/lib/config";
import { paymentMethods, PREVIEW_METHODS } from "@/lib/payments/methods";

export type Props = { params: Promise<{ id: string }> };

function summary(text: string, n = 180) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}

export async function bookMetadata({ params }: Props): Promise<Metadata> {
  const book = await getBook((await params).id);
  if (!book) return { title: "Book not found" };
  const price = book.discountPercent ? `${formatPrice(book.finalPrice)} (${book.discountPercent}% off)` : formatPrice(book.price);
  const description = `${book.author} · ${price} · PDF. ${summary(book.description, 150)}`;
  return {
    title: `${book.title} by ${book.author}`,
    description,
    alternates: { canonical: `/books/${book.id}` },
    openGraph: {
      title: `${book.title} · ${book.author}`,
      description,
      type: "book",
      url: `/books/${book.id}`,
      ...(IS_STATIC ? {} : { images: [{ url: `/books/${book.id}/og`, width: 1200, height: 630, alt: book.title }] }),
    },
    twitter: { card: "summary_large_image", title: `${book.title} · ${book.author}`, description, ...(IS_STATIC ? {} : { images: [`/books/${book.id}/og`] }) },
  };
}

export default async function BookView({ params }: Props) {
  const { id } = await params;
  const book = await getBook(id);
  if (!book) notFound();
  const all = await listBooks();
  const cat = categoryOf(book.category);
  const lang = languageOf(book.language);
  const sameCat = all.filter((b) => b.id !== book.id && b.category === book.category);
  const related = [...sameCat, ...all.filter((b) => b.id !== book.id && b.category !== book.category)].slice(0, 5);
  const moreByAuthor = all.filter((b) => b.id !== book.id && b.author === book.author);
  const am = isEthiopic(book.title);
  const preview = usingSamples();
  const methods = IS_STATIC || preview ? PREVIEW_METHODS : paymentMethods();

  const details: [string, string | undefined][] = [
    ["Category", `${cat.en} · ${cat.am}`],
    ["Language", `${lang.en} · ${lang.am}`],
    ["Pages", book.pages ? String(book.pages) : undefined],
    ["Published", book.year ? String(book.year) : undefined],
    ["Publisher", book.publisher],
    ["ISBN", book.isbn],
    ["Format", "PDF"],
    ["File size", formatSize(book.fileSize) ?? undefined],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: book.title,
    author: { "@type": "Person", name: book.author },
    inLanguage: book.language,
    numberOfPages: book.pages,
    bookFormat: "https://schema.org/EBook",
    description: summary(book.description, 300),
    offers: { "@type": "Offer", price: book.finalPrice, priceCurrency: "ETB", availability: "https://schema.org/InStock" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* Poster hero */}
      <section className="relative overflow-hidden border-b border-line bg-surface">
        <div className="absolute inset-0 -z-0 bg-[radial-gradient(50rem_26rem_at_15%_0%,var(--color-brand-100),transparent_65%)]" />
        <div className="container-page relative pt-6 pb-12 lg:pb-16">
          <nav className="flex flex-wrap items-center gap-1.5 text-sm text-ink-faint" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand-700">Home</Link>
            <span>/</span>
            <Link href="/books" className="hover:text-brand-700">Books</Link>
            <span>/</span>
            <Link href={`/books?category=${cat.slug}`} className="hover:text-brand-700">{cat.en}</Link>
          </nav>

          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-16 xl:grid-cols-[minmax(0,420px)_1fr_360px]">
            {/* Cover */}
            <div className="mx-auto w-full max-w-[300px] sm:max-w-[340px] lg:max-w-none">
              <div className="relative rounded-[1.75rem] bg-gradient-to-b from-muted to-brand-50 p-8 sm:p-10">
                <BookCover id={book.id} title={book.title} author={book.author} coverUrl={book.coverUrl} size="xl" priority />
                <SaleBadge percent={book.discountPercent} className="absolute top-4 left-4 px-3 py-1.5 text-xs" />
              </div>
            </div>

            {/* Title + facts */}
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                <Link href={`/books?category=${cat.slug}`} className="chip py-1 text-xs">{cat.en} <span className="ethiopic text-ink-faint">{cat.am}</span></Link>
                <span className="chip py-1 text-xs">{lang.en}</span>
                {book.featured && <span className="chip border-gold/40 py-1 text-xs text-gold">Featured</span>}
              </div>
              <h1 className={`mt-4 text-ink ${am ? "ethiopic text-4xl leading-tight font-bold sm:text-5xl" : "font-display text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl"}`}>
                {book.title}
              </h1>
              {book.subtitle && <p className={`mt-3 text-xl text-ink-soft sm:text-2xl ${isEthiopic(book.subtitle) ? "ethiopic" : "font-display"}`}>{book.subtitle}</p>}
              <p className="mt-4 text-lg">
                <span className="text-ink-faint">by </span>
                <span className={`font-semibold text-ink ${isEthiopic(book.author) ? "ethiopic" : ""}`}>{book.author}</span>
              </p>

              <div className="mt-7 flex flex-wrap items-end gap-x-4 gap-y-2">
                <Price price={book.price} finalPrice={book.finalPrice} discountPercent={book.discountPercent} size="lg" />
                {book.discountPercent > 0 && (
                  <span className="rounded-full bg-sale-soft px-3 py-1 text-sm font-semibold text-sale">
                    You save {formatPrice(book.price - book.finalPrice)}
                    {book.saleEndsAt && <> · <Countdown until={book.saleEndsAt} /></>}
                  </span>
                )}
              </div>

              <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4 lg:grid-cols-2">
                {[
                  ["Pages", book.pages ? String(book.pages) : "—"],
                  ["Language", lang.en],
                  ["Year", book.year ? String(book.year) : "—"],
                  ["Format", `PDF${book.fileSize ? ` · ${formatSize(book.fileSize)}` : ""}`],
                ].map(([k, v]) => (
                  <div key={k} className="bg-surface px-4 py-3.5">
                    <dt className="text-xs text-ink-faint">{k}</dt>
                    <dd className="mt-0.5 font-semibold text-ink">{v}</dd>
                  </div>
                ))}
              </dl>

              {book.highlights && book.highlights.length > 0 && (
                <ul className="mt-8 grid gap-2.5 sm:grid-cols-2">
                  {book.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-ink">
                      <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">
                        <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="m5 12 5 5 9-10" /></svg>
                      </span>
                      <span className={isEthiopic(h) ? "ethiopic" : ""}>{h}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-8">
                <ShareButtons title={`${book.title} · ${book.author}`} />
              </div>
            </div>

            {/* Buy box */}
            <div id="buy" className="lg:col-span-2 xl:col-span-1">
              <div className="xl:sticky xl:top-28">
                <BuyBox bookId={book.id} title={book.title} finalPrice={book.finalPrice} methods={methods} preview={preview} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Body */}
      <section className="container-page mt-14 grid gap-12 lg:grid-cols-[1fr_340px] lg:gap-16">
        <div className="min-w-0 space-y-14">
          <div>
            <p className="eyebrow">About this book · ስለ መጽሐፉ</p>
            <div className={`prose-book mt-4 text-[17px] leading-relaxed text-ink ${isEthiopic(book.description) ? "ethiopic" : ""}`}>
              {book.description.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>

          {book.excerpt && (
            <div>
              <p className="eyebrow">Read a sample · ናሙና ያንብቡ</p>
              <figure className="relative mt-4 overflow-hidden rounded-2xl border border-line bg-[#fffdf8] shadow-card">
                <div className="absolute inset-y-0 left-10 w-px bg-sale/20 sm:left-14" />
                <blockquote className={`paper px-14 py-10 text-[17px] leading-8 whitespace-pre-line text-ink sm:px-20 ${isEthiopic(book.excerpt) ? "ethiopic leading-8" : "font-display"}`}>
                  {book.excerpt}
                </blockquote>
                <figcaption className="flex items-center justify-between border-t border-line bg-surface px-6 py-3 text-sm text-ink-soft">
                  <span>From the first pages</span>
                  <a href="#buy" className="font-semibold text-brand-700 hover:underline">Keep reading →</a>
                </figcaption>
              </figure>
            </div>
          )}

          {book.authorBio && (
            <div className="card flex gap-5 p-6">
              <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-100 text-xl font-bold text-brand-700 ${isEthiopic(book.author) ? "ethiopic" : ""}`}>
                {book.author.trim().charAt(0)}
              </span>
              <div>
                <p className="eyebrow">About the author · ስለ ደራሲው</p>
                <p className={`mt-1 font-semibold text-ink ${isEthiopic(book.author) ? "ethiopic" : ""}`}>{book.author}</p>
                <p className={`mt-2 leading-relaxed text-ink-soft ${isEthiopic(book.authorBio) ? "ethiopic" : ""}`}>{book.authorBio}</p>
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-6">
          <div className="card p-6">
            <h2 className="font-semibold text-ink">Book details</h2>
            <dl className="mt-4 divide-y divide-line text-sm">
              {details.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-faint">{k}</dt>
                  <dd className={`text-right font-medium text-ink ${isEthiopic(v!) ? "ethiopic" : ""}`}>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          {book.tags.length > 0 && (
            <div className="card p-6">
              <h2 className="font-semibold text-ink">Topics</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {book.tags.map((t) => (
                  <Link key={t} href={`/books?q=${encodeURIComponent(t)}`} className="chip ethiopic py-1 text-xs">#{t}</Link>
                ))}
              </div>
            </div>
          )}
          <div className="rounded-2xl bg-brand-800 p-6 text-white">
            <p className="font-semibold">Instant delivery</p>
            <p className="mt-1 text-sm text-white/75">Your download opens as soon as your payment is confirmed. Read it on any device.</p>
            <a href="#buy" className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-white px-4 py-3 text-sm font-semibold text-brand-800 hover:bg-brand-50">
              Get it for {formatPrice(book.finalPrice)}
            </a>
          </div>
        </aside>
      </section>

      {moreByAuthor.length > 0 && (
        <section className="container-page mt-20">
          <h2 className="section-title">More by <span className={isEthiopic(book.author) ? "ethiopic" : ""}>{book.author}</span></h2>
          <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {moreByAuthor.slice(0, 5).map((b) => <BookCard key={b.id} book={b} />)}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="container-page mt-20">
          <div className="flex items-end justify-between">
            <div>
              <p className="eyebrow">You may also like · ተመሳሳይ መጻሕፍት</p>
              <h2 className="section-title mt-1">{sameCat.length ? `More ${cat.en.toLowerCase()}` : "More from the store"}</h2>
            </div>
            <Link href={`/books?category=${cat.slug}`} className="text-sm font-semibold text-brand-700 hover:underline">See all →</Link>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {related.map((b) => <BookCard key={b.id} book={b} />)}
          </div>
        </section>
      )}

      {/* Sticky buy bar on phones */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className={`truncate text-sm font-semibold ${am ? "ethiopic" : ""}`}>{book.title}</p>
            <Price price={book.price} finalPrice={book.finalPrice} discountPercent={book.discountPercent} />
          </div>
          <a href="#buy" className="btn-primary shrink-0 px-5">Buy now</a>
        </div>
      </div>
      <div className="h-16 lg:hidden" />
      <p className="sr-only">{SITE_NAME}</p>
    </>
  );
}
