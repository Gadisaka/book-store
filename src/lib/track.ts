import { IS_STATIC, withBase } from "./config";

/** Set by the admin page, so the owner's own visits aren't counted. */
export const OWNER_KEY = "visit:owner";

/** A random id kept in the visitor's browser. Empty for the owner and the preview. */
export function visitor(): string {
  if (IS_STATIC) return "";
  try {
    if (localStorage.getItem(OWNER_KEY)) return "";
    let id = localStorage.getItem("visit:id");
    if (!id) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem("visit:id", id);
    }
    return id;
  } catch {
    return "";
  }
}

export function track(type: "view" | "search" | "checkout" | "pay", detail?: string, source?: string) {
  const id = visitor();
  if (!id || location.pathname.startsWith("/admin")) return;
  fetch(withBase("/api/track"), {
    method: "POST",
    keepalive: true,
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ visitor: id, type, path: location.pathname.replace(/\/$/, "") || "/", detail, source }),
  }).catch(() => {});
}
