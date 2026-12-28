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
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Books</h1>
      <Suspense fallback={<div className="mt-10 h-96 animate-pulse rounded-3xl bg-muted" />}>
        <Catalog books={books} />
      </Suspense>
    </div>
  );
}
