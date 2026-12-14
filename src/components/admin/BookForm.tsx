"use client";

import { useMemo, useState } from "react";
import BookCover from "../BookCover";
import { api, uploadFile } from "./api";
import { CATEGORIES, LANGUAGES, formatPrice, formatSize } from "@/lib/catalog";
import { priceFor } from "@/lib/pricing";
import type { AdminBook, BookInput, Language } from "@/lib/types";

const toLocal = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
};
const fromLocal = (v: string) => (v ? new Date(v).toISOString() : null);

interface Props {
  book: AdminBook | null;
  demo: boolean;
  onCancel: () => void;
  onSaved: (local?: AdminBook) => void;
}

export default function BookForm({ book, demo, onCancel, onSaved }: Props) {
  const [f, setF] = useState({
    title: book?.title ?? "",
    subtitle: book?.subtitle ?? "",
    author: book?.author ?? "",
    authorBio: book?.authorBio ?? "",
    description: book?.description ?? "",
    excerpt: book?.excerpt ?? "",
    highlights: (book?.highlights ?? []).join("\n"),
    category: book?.category ?? "fiction",
    language: (book?.language ?? "am") as Language,
    price: book ? String(book.price) : "",
    pages: book?.pages ? String(book.pages) : "",
    year: book?.year ? String(book.year) : "",
    publisher: book?.publisher ?? "",
    isbn: book?.isbn ?? "",
    tags: (book?.tags ?? []).join(", "),
    featured: book?.featured ?? false,
    published: book?.published ?? true,
    discountPercent: book?.discount?.percent ? String(book.discount.percent) : "",
    discountStart: toLocal(book?.discount?.start),
    discountEnd: toLocal(book?.discount?.end),
  });
  const [pdf, setPdf] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [progress, setProgress] = useState<{ label: string; pct: number } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((s) => ({ ...s, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  const coverPreview = useMemo(() => (cover ? URL.createObjectURL(cover) : removeCover ? null : book?.coverUrl ?? null), [cover, removeCover, book]);
  const price = Number(f.price) || 0;
  const preview = priceFor(price, f.category, { percent: Number(f.discountPercent) || 0, start: fromLocal(f.discountStart), end: fromLocal(f.discountEnd) }, null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!book && !pdf) return setError("Please choose the book's PDF.");
    setBusy(true);
    try {
      const input: BookInput = {
        title: f.title,
        subtitle: f.subtitle,
        author: f.author,
        authorBio: f.authorBio,
        description: f.description,
        excerpt: f.excerpt,
        highlights: f.highlights.split("\n").map((s) => s.trim()).filter(Boolean),
        category: f.category,
        language: f.language,
        price,
        pages: f.pages ? Number(f.pages) : undefined,
        year: f.year ? Number(f.year) : undefined,
        publisher: f.publisher,
        isbn: f.isbn,
        tags: f.tags.split(",").map((s) => s.trim()).filter(Boolean),
        featured: f.featured,
        published: f.published,
        discountPercent: Number(f.discountPercent) || 0,
        discountStart: fromLocal(f.discountStart),
        discountEnd: fromLocal(f.discountEnd),
      };

      if (demo) {
        const id = book?.id ?? `new-${Date.now()}`;
        const p = priceFor(price, f.category, { percent: input.discountPercent ?? 0, start: input.discountStart, end: input.discountEnd }, null);
        onSaved({
          ...(book ?? ({ sales: 0, createdAt: new Date().toISOString() } as AdminBook)),
          ...input,
          id,
          highlights: input.highlights,
          tags: input.tags ?? [],
          featured: !!input.featured,
          published: input.published !== false,
          ...p,
          discount: { percent: input.discountPercent ?? 0, start: input.discountStart, end: input.discountEnd },
          coverUrl: cover ? URL.createObjectURL(cover) : removeCover ? null : book?.coverUrl ?? null,
          hasPdf: true,
          sales: book?.sales ?? 0,
        } as AdminBook);
        return;
      }

      if (pdf) {
        setProgress({ label: "Uploading PDF", pct: 0 });
        input.pdfFileId = await uploadFile(pdf, "pdfs", (pct) => setProgress({ label: "Uploading PDF", pct }));
      }
      if (cover) {
        setProgress({ label: "Uploading poster", pct: 0 });
        input.coverFileId = await uploadFile(cover, "covers", (pct) => setProgress({ label: "Uploading poster", pct }));
      } else if (removeCover) input.coverFileId = null;
      setProgress({ label: "Saving", pct: 100 });
      if (book) await api(`/api/admin/books/${book.id}`, { method: "PUT", body: JSON.stringify(input) });
      else await api("/api/admin/books", { method: "POST", body: JSON.stringify(input) });
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <Section title="The book" hint="Title and author show on the poster, the page and share previews.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title *"><input required value={f.title} onChange={set("title")} className="field ethiopic" placeholder="የመጽሐፉ ርዕስ" /></Field>
            <Field label="Subtitle"><input value={f.subtitle} onChange={set("subtitle")} className="field ethiopic" /></Field>
            <Field label="Author *"><input required value={f.author} onChange={set("author")} className="field ethiopic" /></Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Category">
                <select value={f.category} onChange={set("category")} className="field">
                  {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.en} · {c.am}</option>)}
                </select>
              </Field>
              <Field label="Language">
                <select value={f.language} onChange={set("language")} className="field">
                  {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.en}</option>)}
                </select>
              </Field>
            </div>
          </div>
        </Section>

        <Section title="Price and discount" hint="Set a percent off for a sale. Leave the dates empty to start now and run until you remove it.">
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Price (ETB) *"><input required type="number" min={1} step="1" value={f.price} onChange={set("price")} className="field" /></Field>
            <Field label="Discount %"><input type="number" min={0} max={95} value={f.discountPercent} onChange={set("discountPercent")} className="field" placeholder="0" /></Field>
            <Field label="Sale starts"><input type="datetime-local" value={f.discountStart} onChange={set("discountStart")} className="field" /></Field>
            <Field label="Sale ends"><input type="datetime-local" value={f.discountEnd} onChange={set("discountEnd")} className="field" /></Field>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {[10, 25, 50].map((p) => (
              <button type="button" key={p} onClick={() => setF((s) => ({ ...s, discountPercent: String(p) }))} className="chip py-1 text-xs">{p}% off</button>
            ))}
            {f.discountPercent && <button type="button" onClick={() => setF((s) => ({ ...s, discountPercent: "", discountStart: "", discountEnd: "" }))} className="chip py-1 text-xs text-sale">Remove discount</button>}
          </div>
          {price > 0 && (
            <p className="mt-3 text-sm text-ink-soft">
              Buyers pay <span className="font-semibold text-ink">{formatPrice(preview.finalPrice)}</span>
              {preview.discountPercent > 0 && <> instead of <span className="line-through">{formatPrice(price)}</span> right now.</>}
            </p>
          )}
        </Section>

        <Section title="Description" hint="Paragraphs are kept. Amharic and English both work.">
          <Field label="About the book"><textarea rows={6} value={f.description} onChange={set("description")} className="field ethiopic" /></Field>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Highlights (one per line)"><textarea rows={4} value={f.highlights} onChange={set("highlights")} className="field ethiopic" placeholder={"Over 40 maps\nEasy to read"} /></Field>
            <Field label="Sample text (first page)"><textarea rows={4} value={f.excerpt} onChange={set("excerpt")} className="field ethiopic" /></Field>
          </div>
          <div className="mt-4"><Field label="About the author"><textarea rows={3} value={f.authorBio} onChange={set("authorBio")} className="field ethiopic" /></Field></div>
        </Section>

        <Section title="Details">
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Pages"><input type="number" min={1} value={f.pages} onChange={set("pages")} className="field" /></Field>
            <Field label="Year"><input type="number" min={1800} max={2100} value={f.year} onChange={set("year")} className="field" /></Field>
            <Field label="Publisher"><input value={f.publisher} onChange={set("publisher")} className="field ethiopic" /></Field>
            <Field label="ISBN"><input value={f.isbn} onChange={set("isbn")} className="field" /></Field>
          </div>
          <div className="mt-4"><Field label="Topics (comma separated)"><input value={f.tags} onChange={set("tags")} className="field ethiopic" placeholder="ታሪክ, ባህል" /></Field></div>
        </Section>
      </div>

      <div className="space-y-6">
        <Section title="Poster">
          {cover ? (
            <PosterThumb file={cover} />
          ) : (
            <div className="mx-auto w-44">
              <BookCover id={book?.id ?? "new"} title={f.title || "Book title"} author={f.author || "Author"} coverUrl={coverPreview} size="md" />
            </div>
          )}
          <label className="btn-secondary mt-4 w-full cursor-pointer">
            {cover || book?.coverUrl ? "Change poster" : "Upload poster"}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { setCover(e.target.files?.[0] ?? null); setRemoveCover(false); }} />
          </label>
          {(cover || (book?.coverUrl && !removeCover)) && (
            <button type="button" onClick={() => { setCover(null); setRemoveCover(true); }} className="mt-2 w-full text-xs text-ink-faint hover:text-sale">Use the designed cover instead</button>
          )}
          <p className="mt-2 text-xs text-ink-faint">Portrait image, about 1000 × 1500 px. JPG or PNG shows best in share previews.</p>
        </Section>

        <Section title="Book file (PDF)">
          <label className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-line px-4 py-6 text-center transition hover:border-brand-300 hover:bg-brand-50/50">
            <svg viewBox="0 0 24 24" className="h-8 w-8 text-brand-600" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" /><path d="M14 3v5h5M12 18v-6m0 0-2.5 2.5M12 12l2.5 2.5" /></svg>
            <span className="mt-2 text-sm font-semibold">{pdf ? pdf.name : book?.hasPdf ? "Replace the PDF" : "Choose the PDF *"}</span>
            <span className="text-xs text-ink-faint">{pdf ? formatSize(pdf.size) : book?.pdfName ?? "Kept private. Only buyers can download it."}</span>
            <input type="file" accept="application/pdf" className="hidden" onChange={(e) => setPdf(e.target.files?.[0] ?? null)} />
          </label>
        </Section>

        <Section title="Visibility">
          <label className="flex items-center justify-between gap-3 py-1.5 text-sm">
            <span>Show in the store</span>
            <input type="checkbox" checked={f.published} onChange={set("published")} className="h-5 w-5 accent-brand-600" />
          </label>
          <label className="flex items-center justify-between gap-3 py-1.5 text-sm">
            <span>Feature on the home page</span>
            <input type="checkbox" checked={f.featured} onChange={set("featured")} className="h-5 w-5 accent-brand-600" />
          </label>
        </Section>

        {progress && (
          <div className="card p-4">
            <p className="text-sm font-medium">{progress.label}… {progress.pct}%</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${progress.pct}%` }} /></div>
          </div>
        )}
        {error && <p className="rounded-xl bg-sale-soft px-4 py-3 text-sm text-sale">{error}</p>}
        <div className="flex gap-2">
          <button className="btn-primary flex-1" disabled={busy}>{busy ? "Saving…" : book ? "Save changes" : "Publish book"}</button>
          <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        </div>
      </div>
    </form>
  );
}

function PosterThumb({ file }: { file: File }) {
  const url = useMemo(() => URL.createObjectURL(file), [file]);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="New poster" className="mx-auto aspect-[2/3] w-44 rounded-md object-cover shadow-book" />
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="font-semibold">{title}</h2>
      {hint && <p className="mt-0.5 mb-4 text-sm text-ink-faint">{hint}</p>}
      {!hint && <div className="mb-4" />}
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
