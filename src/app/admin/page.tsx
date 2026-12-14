import type { Metadata } from "next";
import AdminApp from "@/components/admin/AdminApp";
import { getStoreSale, listBooks, usingSamples } from "@/lib/books";
import type { AdminBook } from "@/lib/types";

export const metadata: Metadata = { title: "Store admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const demo = usingSamples();
  let demoBooks: AdminBook[] = [];
  if (demo) {
    const books = await listBooks();
    demoBooks = books.map((b, i) => ({
      ...b,
      discount: { percent: b.discountPercent && !b.saleLabel ? b.discountPercent : 0 },
      published: true,
      hasPdf: true,
      pdfName: `${b.id}.pdf`,
      sales: [12, 7, 21, 4, 9, 15, 3, 6, 2, 5][i % 10],
    }));
  }
  const sale = demo ? await getStoreSale() : null;
  return <AdminApp demo={demo} demoBooks={demoBooks} demoSale={sale} />;
}
