import BookView, { bookMetadata } from "@/components/BookView";
import { SAMPLE_BOOKS } from "@/lib/sample-books";

export function generateStaticParams() {
  return SAMPLE_BOOKS.map((b) => ({ id: b.id }));
}

export const generateMetadata = bookMetadata;
export default BookView;
