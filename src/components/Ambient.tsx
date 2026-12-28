import { toneFor } from "@/lib/catalog";
import { withBase } from "@/lib/config";
import type { Book } from "@/lib/types";

const SPOTS = [
  "left-[-8%] top-[-12%] h-[70%] w-[48%]",
  "right-[-8%] top-[-6%] h-[74%] w-[48%]",
  "left-[26%] top-[28%] h-[64%] w-[48%]",
];

/** Soft color behind the glass, taken from the book covers. Needs an `isolate` parent. */
export default function Ambient({ books }: { books: Pick<Book, "id" | "coverUrl">[] }) {
  if (!books.length) return null;
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(black_40%,transparent)]" aria-hidden>
      {SPOTS.map((spot, i) => {
        const b = books[i % books.length];
        return (
          <div
            key={spot}
            className={`absolute rounded-full bg-cover bg-center opacity-30 blur-[80px] ${spot}`}
            style={b.coverUrl ? { backgroundImage: `url("${withBase(b.coverUrl)}")` } : { background: toneFor(b.id)[i % 2] }}
          />
        );
      })}
    </div>
  );
}
