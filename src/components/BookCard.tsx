import Link from "next/link";
import type { Book } from "@/lib/types";
import { categoryOf, isEthiopic } from "@/lib/catalog";
import BookCover from "./BookCover";
import { Price, SaleBadge } from "./Price";

export default function BookCard({ book, priority }: { book: Book; priority?: boolean }) {
  const cat = categoryOf(book.category);
  return (
    <Link href={`/books/${book.id}`} className="group flex flex-col">
      <div className="relative rounded-xl bg-muted/70 p-4 transition duration-300 group-hover:bg-brand-50 sm:p-5">
        <div className="transition duration-300 group-hover:-translate-y-1.5 group-hover:rotate-[-0.6deg]">
          <BookCover id={book.id} title={book.title} author={book.author} coverUrl={book.coverUrl} size="md" priority={priority} />
        </div>
        <SaleBadge percent={book.discountPercent} className="absolute top-2.5 left-2.5" />
      </div>
      <div className="mt-3 flex flex-1 flex-col px-0.5">
        <p className="text-[11px] font-semibold tracking-wider text-brand-700 uppercase">
          {cat.en} <span className="ethiopic font-medium normal-case tracking-normal text-ink-faint">· {cat.am}</span>
        </p>
        <h3 className={`mt-1 line-clamp-2 font-semibold text-ink group-hover:text-brand-700 ${isEthiopic(book.title) ? "ethiopic text-[15px] leading-snug" : "text-[15px] leading-snug"}`}>
          {book.title}
        </h3>
        <p className={`mt-0.5 line-clamp-1 text-sm text-ink-soft ${isEthiopic(book.author) ? "ethiopic" : ""}`}>{book.author}</p>
        <div className="mt-2">
          <Price price={book.price} finalPrice={book.finalPrice} discountPercent={book.discountPercent} />
        </div>
      </div>
    </Link>
  );
}
