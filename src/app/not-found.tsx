import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-28 text-center">
      <h1 className="section-title">Page not found</h1>
      <p className="ethiopic mt-2 text-ink-soft">ገጹ አልተገኘም</p>
      <Link href="/books" className="btn-primary mt-8">Browse books</Link>
    </div>
  );
}
