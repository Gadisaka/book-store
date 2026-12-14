import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-28 text-center">
      <p className="eyebrow">404</p>
      <h1 className="section-title mt-3">We couldn&apos;t find that page</h1>
      <p className="ethiopic mt-2 text-ink-soft">ገጹ አልተገኘም</p>
      <Link href="/books" className="btn-primary mt-8">Browse all books</Link>
    </div>
  );
}
