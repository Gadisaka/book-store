import type { Metadata } from "next";
import { Suspense } from "react";
import Catalog from "@/components/Catalog";
import { listBooks } from "@/lib/books";

export const metadata: Metadata = {
  title: "All books",
  description: "Browse Amharic and Ethiopian books: fiction, history, poetry, children's books and more. Instant PDF download.",
};

export default async function BooksPage() {
  const books = await listBooks();
  return (
    <div className="container-page pt-10 pb-4">
      <p className="eyebrow">The library · ቤተ መጻሕፍት</p>
      <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight sm:text-5xl">All books</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">Search by title or author, in Amharic or English, and filter by category, language or price.</p>
      <Suspense fallback={<div className="mt-10 h-96 animate-pulse rounded-2xl bg-muted" />}>
        <Catalog books={books} />
      </Suspense>
    </div>
  );
}
