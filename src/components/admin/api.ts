import { withBase } from "@/lib/config";

export async function api<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(withBase(path), {
    ...init,
    headers: { "x-admin": "1", ...(init.body && typeof init.body === "string" ? { "content-type": "application/json" } : {}), ...init.headers },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(json.error || `Request failed (${res.status})`), { status: res.status });
  return json as T;
}

/** Uploads a file in pieces (see lib/storage.ts). Returns the stored file id. */
export async function uploadFile(file: File, bucket: "pdfs" | "covers", onProgress: (pct: number) => void): Promise<string> {
  const contentType = file.type || (file.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "");
  const start = await api<{ fileId: string; chunkSize: number; chunks: number }>("/api/admin/uploads", {
    method: "POST",
    body: JSON.stringify({ bucket, filename: file.name, length: file.size, contentType }),
  });
  for (let n = 0; n < start.chunks; n++) {
    const piece = file.slice(n * start.chunkSize, Math.min(file.size, (n + 1) * start.chunkSize));
    let tries = 0;
    for (;;) {
      try {
        await api(`/api/admin/uploads/${start.fileId}/${n}`, { method: "PUT", body: piece, headers: { "content-type": "application/octet-stream" } });
        break;
      } catch (e) {
        if (++tries >= 3) throw e;
        await new Promise((r) => setTimeout(r, 1000 * tries));
      }
    }
    onProgress(Math.round(((n + 1) / start.chunks) * 100));
  }
  await api(`/api/admin/uploads/${start.fileId}/finish`, { method: "POST" });
  return start.fileId;
}
