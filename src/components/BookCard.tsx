import Link from "next/link";
import type { Book } from "@/lib/types";
import { isEthiopic } from "@/lib/catalog";
import { fakeSold } from "@/lib/fake-sold";
import BookCover from "./BookCover";
import { Price, SaleBadge } from "./Price";

export default function BookCard({ book, priority }: { book: Book; priority?: boolean }) {
  return (
    <Link href={`/books/${book.id}`} className="group flex flex-col rounded-lg">
      <div className="relative transition duration-300 ease-out group-hover:-translate-y-1.5 group-active:scale-[0.98]">
        <BookCover id={book.id} title={book.title} author={book.author} coverUrl={book.coverUrl} size="md" priority={priority} />
        <SaleBadge percent={book.discountPercent} className="absolute top-2.5 right-2.5" />
      </div>
      <h3 className={`mt-4 line-clamp-2 text-[15px] leading-snug font-semibold text-ink ${isEthiopic(book.title) ? "ethiopic" : ""}`}>{book.title}</h3>
      <p className={`mt-0.5 mb-1.5 line-clamp-1 text-sm text-ink-faint ${isEthiopic(book.author) ? "ethiopic" : ""}`}>{book.author}</p>
      <Price price={book.price} finalPrice={book.finalPrice} discountPercent={book.discountPercent} />
      <p className="mt-1 text-xs text-ink-faint/70">{fakeSold(book.id, book.title).toLocaleString()}+ purchased</p>
    </Link>
  );
}
