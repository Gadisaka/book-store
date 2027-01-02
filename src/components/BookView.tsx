import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Ambient from "@/components/Ambient";
import BookCard from "@/components/BookCard";
import BookCover from "@/components/BookCover";
import BuyBox from "@/components/BuyBox";
import Countdown from "@/components/Countdown";
import Expandable from "@/components/Expandable";
import Icon from "@/components/Icons";
import { Price } from "@/components/Price";
import ShareButtons from "@/components/ShareButtons";
import StickyBuy from "@/components/StickyBuy";
import { getBook, listBooks, usingSamples } from "@/lib/books";
import { categoryOf, formatPrice, formatSize, isEthiopic, languageOf } from "@/lib/catalog";
import { fakeSold } from "@/lib/fake-sold";
import { IS_STATIC } from "@/lib/config";
import type { Book } from "@/lib/types";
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
  // Never ask for money for a book that has no PDF to deliver.
  const methods = IS_STATIC || preview ? PREVIEW_METHODS : book.fileSize ? await paymentMethods() : [];

  const facts = [
    ["Pages", book.pages ? String(book.pages) : undefined],
    ["Language", lang.en],
    ["Year", book.year ? String(book.year) : undefined],
    ["PDF", formatSize(book.fileSize) ?? undefined],
  ].filter((f): f is [string, string] => !!f[1]);
  const details = [
    ["Category", cat.en],
    ["Publisher", book.publisher],
    ["ISBN", book.isbn],
  ].filter((d): d is [string, string] => !!d[1]);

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

      <section className="relative isolate -mt-[68px] pt-[68px]">
        <Ambient books={[book]} />
        <div className="container-page pt-5 pb-4">
          <Link href="/books" className="-ml-2 inline-flex min-h-11 items-center gap-0.5 rounded-full pr-3 text-[15px] font-medium text-ink-soft transition hover:text-ink">
            <Icon name="left" className="h-5 w-5" /> Books
          </Link>

          <div className="mt-3 grid gap-8 md:grid-cols-[240px_1fr] md:gap-10 lg:grid-cols-[250px_1fr_340px] xl:grid-cols-[290px_1fr_360px]">
            <div className="mx-auto w-[58%] max-w-[240px] md:w-full md:max-w-none">
              <BookCover id={book.id} title={book.title} author={book.author} coverUrl={book.coverUrl} size="lg" priority />
            </div>

            <div className="min-w-0 text-center md:text-left">
              <h1 className={`text-3xl font-bold text-ink sm:text-4xl ${am ? "ethiopic leading-snug sm:leading-snug" : "leading-tight tracking-tight"}`}>{book.title}</h1>
              {book.subtitle && <p className={`mt-1 text-lg text-ink-soft ${isEthiopic(book.subtitle) ? "ethiopic" : ""}`}>{book.subtitle}</p>}
              <p className={`mt-2 text-lg text-ink-soft ${isEthiopic(book.author) ? "ethiopic" : ""}`}>{book.author}</p>

              <div className="mt-5 flex justify-center md:justify-start">
                <Price price={book.price} finalPrice={book.finalPrice} discountPercent={book.discountPercent} size="lg" />
              </div>
              {book.discountPercent > 0 && (
                <p className="mt-1 text-sm font-medium text-sale">
                  {book.discountPercent}% off{book.saleEndsAt && <> · <Countdown until={book.saleEndsAt} /></>}
                </p>
              )}
              <p className="mt-2 text-sm text-ink-faint/70">{fakeSold(book.id, book.title).toLocaleString()}+ purchased</p>

              <dl className="mt-6 flex divide-x divide-black/10 border-y border-black/10 py-3">
                {facts.map(([k, v]) => (
                  <div key={k} className="min-w-0 flex-1 px-2 text-center">
                    <dt className="text-xs text-ink-faint">{k}</dt>
                    <dd className="mt-0.5 truncate text-[15px] font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 flex justify-center md:justify-start">
                <ShareButtons title={`${book.title} · ${book.author}`} />
              </div>
            </div>

            <div id="buy" className="scroll-mt-24 md:col-span-2 lg:col-span-1">
              <div className="lg:sticky lg:top-24">
                <BuyBox bookId={book.id} title={book.title} finalPrice={book.finalPrice} methods={methods} preview={preview} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page mt-12 grid gap-12 lg:grid-cols-[1fr_340px] lg:gap-16 xl:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-12">
        {book.description && (
          <section>
            <h2 className="text-xl font-bold tracking-tight">About</h2>
            <Expandable text={book.description} className={`mt-3 text-[17px] text-ink-soft ${isEthiopic(book.description) ? "ethiopic" : "leading-relaxed"}`} />
            {!!book.highlights?.length && (
              <ul className="mt-4 space-y-2">
                {book.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <Icon name="check" className="mt-1 h-4 w-4 shrink-0" />
                    <span className={isEthiopic(h) ? "ethiopic" : ""}>{h}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {book.excerpt && (
          <section className="card p-6 sm:p-8">
            <h2 className="text-xl font-bold tracking-tight">Sample</h2>
            <Expandable text={book.excerpt} className={`mt-3 text-[17px] ${isEthiopic(book.excerpt) ? "ethiopic" : "leading-relaxed"}`} />
          </section>
        )}

        {book.authorBio && (
          <section>
            <h2 className={`text-xl font-bold tracking-tight ${isEthiopic(book.author) ? "ethiopic" : ""}`}>{book.author}</h2>
            <Expandable text={book.authorBio} className={`mt-3 text-[17px] text-ink-soft ${isEthiopic(book.authorBio) ? "ethiopic" : "leading-relaxed"}`} />
          </section>
        )}

        </div>

        <aside>
          <h2 className="text-xl font-bold tracking-tight">Details</h2>
          <dl className="mt-3 divide-y divide-line text-[15px]">
            {details.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3">
                <dt className="text-ink-faint">{k}</dt>
                <dd className={`text-right font-medium ${isEthiopic(v) ? "ethiopic" : ""}`}>{v}</dd>
              </div>
            ))}
          </dl>
          {book.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {book.tags.map((t) => (
                <Link key={t} href={`/books?q=${encodeURIComponent(t)}`} className={`chip ${isEthiopic(t) ? "ethiopic" : ""}`}>{t}</Link>
              ))}
            </div>
          )}
        </aside>
      </div>

      {moreByAuthor.length > 0 && <Row title={`More by ${book.author}`} books={moreByAuthor.slice(0, 5)} />}
      {related.length > 0 && <Row title="You may also like" books={related} />}

      <StickyBuy title={book.title} finalPrice={book.finalPrice} ethiopic={am} />
    </>
  );
}

function Row({ title, books }: { title: string; books: Book[] }) {
  return (
    <section className="container-page mt-20">
      <h2 className="section-title">{title}</h2>
      <div className="no-scrollbar -mx-5 mt-3 flex snap-x scroll-px-5 gap-5 overflow-x-auto px-5 pt-3 pb-6 sm:-mx-6 sm:scroll-px-6 sm:gap-7 sm:px-6 lg:-mx-8 lg:scroll-px-8 lg:px-8">
        {books.map((b) => (
          <div key={b.id} className="w-[148px] shrink-0 snap-start sm:w-[180px]"><BookCard book={b} /></div>
        ))}
      </div>
    </section>
  );
}
