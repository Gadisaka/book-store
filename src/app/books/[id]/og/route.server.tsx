import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getBook, usingSamples } from "@/lib/books";
import { formatPrice, isEthiopic, toneFor } from "@/lib/catalog";
import { SITE_NAME } from "@/lib/config";

const size = { width: 1200, height: 630 };

const font = (p: string) => readFile(join(process.cwd(), "node_modules/@fontsource", p));

async function coverData(url: string | null): Promise<string | null> {
  if (!url || usingSamples()) return null;
  try {
    const id = url.split("/").pop()!;
    const { fileInfo, readFile: readGrid } = await import("@/lib/storage");
    const info = await fileInfo("covers", id);
    const type = info?.metadata?.contentType;
    if (type !== "image/jpeg" && type !== "image/png") return null;
    return `data:${type};base64,${(await readGrid("covers", id)).toString("base64")}`;
  } catch {
    return null;
  }
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const book = await getBook((await params).id);
  const [inter4, inter7, eth4, eth7] = await Promise.all([
    font("inter/files/inter-latin-400-normal.woff"),
    font("inter/files/inter-latin-700-normal.woff"),
    font("noto-sans-ethiopic/files/noto-sans-ethiopic-ethiopic-400-normal.woff"),
    font("noto-sans-ethiopic/files/noto-sans-ethiopic-ethiopic-700-normal.woff"),
  ]);
  const fonts = [
    { name: "Inter", data: inter4, weight: 400 as const },
    { name: "Inter", data: inter7, weight: 700 as const },
    { name: "Ethiopic", data: eth4, weight: 400 as const },
    { name: "Ethiopic", data: eth7, weight: 700 as const },
  ];
  if (!book) {
    return new ImageResponse(<div style={{ display: "flex", width: "100%", height: "100%", background: "#f3f5f4" }} />, { ...size, fonts });
  }
  const [bg, accent] = toneFor(book.id);
  const cover = await coverData(book.coverUrl);
  const titleSize = book.title.length > 28 ? 58 : 72;
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#f3f5f4", fontFamily: "Inter, Ethiopic", padding: 56 }}>
        <div style={{ display: "flex", width: "100%", height: "100%", background: "#ffffff", borderRadius: 36, padding: 48, gap: 56, alignItems: "center", boxShadow: "0 10px 40px rgba(16,24,20,0.10)" }}>
          <div style={{ display: "flex", width: 300, height: 450, borderRadius: 10, overflow: "hidden", boxShadow: "0 20px 40px rgba(16,24,20,0.35)", flexShrink: 0 }}>
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover} width={300} height={450} style={{ objectFit: "cover" }} alt="" />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: bg, padding: 28, textAlign: "center" }}>
                <div style={{ display: "flex", fontSize: 34, fontWeight: 700, color: "#fff", lineHeight: 1.25 }}>{book.title}</div>
                <div style={{ display: "flex", width: 56, height: 3, background: accent, margin: "22px 0" }} />
                <div style={{ display: "flex", fontSize: 18, color: accent }}>{book.author}</div>
              </div>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, height: "100%", justifyContent: "center" }}>
            {book.discountPercent > 0 && (
              <div style={{ display: "flex", alignSelf: "flex-start", background: "#d9363e", color: "#fff", fontSize: 22, fontWeight: 700, padding: "8px 18px", borderRadius: 999, marginBottom: 22 }}>
                {book.discountPercent}% OFF
              </div>
            )}
            <div style={{ display: "flex", fontSize: titleSize, fontWeight: 700, color: "#17201c", lineHeight: isEthiopic(book.title) ? 1.3 : 1.08 }}>{book.title}</div>
            <div style={{ display: "flex", fontSize: 30, color: "#4b5751", marginTop: 18 }}>by {book.author}</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 36 }}>
              <div style={{ display: "flex", fontSize: 44, fontWeight: 700, color: book.discountPercent ? "#d9363e" : "#1f7d4e" }}>{formatPrice(book.finalPrice)}</div>
              {book.discountPercent > 0 && <div style={{ display: "flex", fontSize: 28, color: "#7b8781", textDecoration: "line-through" }}>{formatPrice(book.price)}</div>}
            </div>
            <div style={{ display: "flex", marginTop: "auto", alignItems: "center", gap: 14, fontSize: 24, color: "#1f7d4e", fontWeight: 700 }}>
              <div style={{ display: "flex", width: 14, height: 14, borderRadius: 999, background: "#2f9a62" }} />
              {SITE_NAME} · PDF · Instant download
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts, headers: { "cache-control": "public, max-age=600, stale-while-revalidate=86400" } },
  );
}
