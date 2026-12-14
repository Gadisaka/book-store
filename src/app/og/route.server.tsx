import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_NAME } from "@/lib/config";

const size = { width: 1200, height: 630 };

export async function GET() {
  const f = (p: string) => readFile(join(process.cwd(), "node_modules/@fontsource", p));
  const [i7, e7] = await Promise.all([f("inter/files/inter-latin-700-normal.woff"), f("noto-sans-ethiopic/files/noto-sans-ethiopic-ethiopic-700-normal.woff")]);
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: "100%", height: "100%", background: "linear-gradient(135deg,#effaf3,#f3f5f4)", padding: 90, fontFamily: "Inter, Ethiopic" }}>
        <div style={{ display: "flex", fontSize: 30, color: "#1f7d4e", fontWeight: 700 }}>{SITE_NAME}</div>
        <div style={{ display: "flex", fontSize: 84, fontWeight: 700, color: "#17201c", marginTop: 20, lineHeight: 1.05 }}>Ethiopian books, ready to read today.</div>
        <div style={{ display: "flex", fontSize: 44, color: "#4b5751", marginTop: 24 }}>ምርጥ የአማርኛ መጻሕፍት፣ በአንድ ቦታ።</div>
        <div style={{ display: "flex", fontSize: 28, color: "#1f7d4e", marginTop: 40, fontWeight: 700 }}>Pay with Telebirr or CBE · Instant PDF download</div>
      </div>
    ),
    { ...size, headers: { "cache-control": "public, max-age=86400" }, fonts: [{ name: "Inter", data: i7, weight: 700 }, { name: "Ethiopic", data: e7, weight: 700 }] },
  );
}
