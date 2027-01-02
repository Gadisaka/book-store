import Link from "next/link";
import Ambient from "@/components/Ambient";
import BookCard from "@/components/BookCard";
import BookCover from "@/components/BookCover";
import HeroSearch from "@/components/HeroSearch";
import Icon, { type IconName } from "@/components/Icons";
import { getStoreSale, listBooks } from "@/lib/books";
import { CATEGORIES, formatPrice, isEthiopic } from "@/lib/catalog";
import { saleIsRunning } from "@/lib/pricing";
import type { Book } from "@/lib/types";
import TelebirrLogo from "@/components/TelebirrLogo";

const STEPS: [IconName, string, string][] = [
  ["book", "Choose a book", "መጽሐፍ ይምረጡ"],
  ["phone", "Pay with telebirr or CBE", "ይክፈሉ"],
  ["download", "Paste the SMS, download", "መልዕክቱን ይለጥፉ፣ ያውርዱ"],
];

const FAQ = [
  ["Do I need an account?", "No. Just pay and download."],
  ["Where do I find the transaction number?", "In the SMS you get after paying."],
  ["What if I lose my link?", "Enter the same transaction number on the book's page. It works while the link is still valid."],
  ["How long does the link work?", "Two days, for a few downloads. The PDF is yours to keep."],
];

export default async function Home() {
  const [books, sale] = await Promise.all([listBooks(), getStoreSale()]);
  const featured = books.filter((b) => b.featured).slice(0, 10);
  const onSale = books.filter((b) => b.discountPercent > 0).sort((a, b) => b.discountPercent - a.discountPercent).slice(0, 10);
  const newest = books.slice(0, 10);
  const heroPool = featured.length >= 3 ? featured : books;
  // An odd number keeps the fan of covers symmetrical.
  const heroBooks = heroPool.slice(0, heroPool.length >= 5 ? 5 : heroPool.length >= 3 ? 3 : 1);
  const cats = CATEGORIES.filter((c) => books.some((b) => b.category === c.slug));

  return (
    <>
      {/* Hero. It runs up behind the floating header so the glass has color to pick up. */}
      <section className="relative isolate -mt-[68px] pt-[68px]">
        <Ambient books={heroBooks} />
        <div className="container-page pt-14 text-center sm:pt-20">
          <h1 className="text-[2.75rem] leading-[1.04] font-bold tracking-[-0.035em] text-ink sm:text-7xl">
            Ethiopian books.
            <br />
            {books.length ? "Ready to read." : "Coming soon."}
          </h1>
          <p className="ethiopic mt-4 text-lg text-ink-soft sm:text-xl">{books.length ? "ምርጥ የአማርኛ መጻሕፍት፣ በአንድ ቦታ።" : "መጻሕፍት በቅርቡ ይጠብቁ።"}</p>
          {books.length > 0 && <HeroSearch />}
          {heroBooks.length > 0 && <HeroShelf books={heroBooks} />}
        </div>
      </section>

      {cats.length > 0 && (
        <nav className="container-page mt-14" aria-label="Categories">
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-auto sm:max-w-3xl sm:flex-wrap sm:justify-center sm:px-0">
            {cats.map((c) => (
              <Link key={c.slug} href={`/books?category=${c.slug}`} className="chip min-h-11 shrink-0 px-5">
                {c.en} <span className="ethiopic text-ink-faint">{c.am}</span>
              </Link>
            ))}
          </div>
        </nav>
      )}

      {featured.length > 0 && <Shelf title="Featured" href="/books" books={featured} priority />}

      {onSale.length > 0 && (
        <section className="container-page mt-20">
          <div className="overflow-hidden rounded-[2rem] bg-ink py-8 text-white sm:py-10">
            <div className="flex items-end justify-between gap-4 px-6 sm:px-10">
              <h2 className="text-[1.6rem] leading-tight font-bold tracking-tight sm:text-3xl">{saleIsRunning(sale) ? sale.label : "On sale"}</h2>
              <Link href="/books?sale=1" className="shrink-0 text-[15px] font-medium text-white/70 transition hover:text-white">See all</Link>
            </div>
            <div className="no-scrollbar mt-6 flex snap-x scroll-px-6 gap-5 overflow-x-auto px-6 pb-2 sm:scroll-px-10 sm:px-10">
              {onSale.map((b) => (
                <Link key={b.id} href={`/books/${b.id}`} className="flex w-[270px] shrink-0 snap-start items-center gap-4 rounded-3xl bg-white/10 p-4 transition hover:bg-white/15 active:scale-[0.98]">
                  <div className="w-20 shrink-0">
                    <BookCover id={b.id} title={b.title} author={b.author} coverUrl={b.coverUrl} size="sm" />
                  </div>
                  <div className="min-w-0">
                    <p className={`line-clamp-2 leading-snug font-semibold ${isEthiopic(b.title) ? "ethiopic" : ""}`}>{b.title}</p>
                    <p className="mt-2 font-semibold">{formatPrice(b.finalPrice)}</p>
                    <p className="text-sm text-white/60">
                      <span className="line-through">{formatPrice(b.price)}</span> · −{b.discountPercent}%
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {newest.length > 0 && <Shelf title="New" href="/books" books={newest} />}

      <section id="how-to-buy" className="container-page mt-20 scroll-mt-24">
        <h2 className="section-title text-center">Three steps. No account.</h2>
        <ol className="card mt-8 grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:py-8">
          {STEPS.map(([icon, title, am]) => (
            <li key={title} className="flex items-center gap-4 p-5 sm:flex-col sm:px-6 sm:py-2 sm:text-center">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-ink text-white">
                <Icon name={icon} className="h-6 w-6" />
              </span>
              <div>
                <p className="font-semibold">{title}</p>
                <p className="ethiopic text-sm text-ink-faint">{am}</p>
                {icon === "phone" && <TelebirrLogo className="mt-2 h-9 sm:mx-auto" />}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="faq" className="container-page mt-20 scroll-mt-24">
        <h2 className="section-title text-center">Questions</h2>
        <div className="card mx-auto mt-8 max-w-2xl divide-y divide-line overflow-hidden">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex min-h-14 list-none items-center justify-between gap-4 px-5 py-3 font-medium transition hover:bg-black/[0.02]">
                {q}
                <Icon name="right" className="h-4 w-4 shrink-0 text-ink-faint transition group-open:rotate-90" />
              </summary>
              <p className="px-5 pb-4 text-[15px] text-ink-soft">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

/** Covers fanned out around the featured book, with its price on a glass bar. */
function HeroShelf({ books }: { books: Book[] }) {
  const [main, ...rest] = books;
  // Neighbors alternate sides: 2nd left, 3rd right, 4th far left, 5th far right.
  const slots = [
    { book: rest[2], cls: "hidden w-[16%] translate-x-[30%] scale-90 sm:block", z: 0 },
    { book: rest[0], cls: "w-[25%] translate-x-[16%] sm:w-[19%]", z: 10 },
    { book: main, cls: "w-[42%] sm:w-[25%]", z: 20 },
    { book: rest[1], cls: "w-[25%] -translate-x-[16%] sm:w-[19%]", z: 10 },
    { book: rest[3], cls: "hidden w-[16%] -translate-x-[30%] scale-90 sm:block", z: 0 },
  ];
  return (
    <div className="relative mx-auto mt-14 max-w-4xl">
      <div className="flex items-center justify-center">
        {slots.map(({ book, cls, z }) =>
          book ? (
            <Link key={book.id} href={`/books/${book.id}`} className={`relative shrink-0 rounded-lg transition duration-300 hover:-translate-y-2 ${cls}`} style={{ zIndex: z }}>
              <BookCover id={book.id} title={book.title} author={book.author} coverUrl={book.coverUrl} size={book === main ? "lg" : "sm"} priority />
            </Link>
          ) : null,
        )}
      </div>
      <Link href={`/books/${main.id}`} className="glass relative z-30 mx-auto -mt-10 flex w-full max-w-sm items-center gap-4 rounded-full py-2 pr-2 pl-6 text-left transition hover:bg-white/75 active:scale-[0.98]">
        <span className="min-w-0 flex-1">
          <span className={`block truncate font-semibold ${isEthiopic(main.title) ? "ethiopic leading-snug" : ""}`}>{main.title}</span>
          <span className={`block truncate text-sm text-ink-soft ${isEthiopic(main.author) ? "ethiopic leading-snug" : ""}`}>{main.author}</span>
        </span>
        <span className="btn-primary shrink-0">{formatPrice(main.finalPrice)}</span>
      </Link>
    </div>
  );
}

function Shelf({ title, href, books, priority }: { title: string; href: string; books: Book[]; priority?: boolean }) {
  return (
    <section className="container-page mt-20">
      <div className="flex items-end justify-between gap-4">
        <h2 className="section-title">{title}</h2>
        <Link href={href} className="more-link">See all</Link>
      </div>
      <div className="no-scrollbar -mx-5 mt-3 flex snap-x scroll-px-5 gap-5 overflow-x-auto px-5 pt-3 pb-6 sm:-mx-6 sm:scroll-px-6 sm:gap-7 sm:px-6 lg:-mx-8 lg:scroll-px-8 lg:px-8">
        {books.map((b, i) => (
          <div key={b.id} className="w-[148px] shrink-0 snap-start sm:w-[184px]">
            <BookCard book={b} priority={priority && i < 5} />
          </div>
        ))}
      </div>
    </section>
  );
}
