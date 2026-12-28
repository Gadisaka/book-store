/** Optional: emails the download link through Resend when RESEND_API_KEY is set. */
export function emailEnabled(): boolean {
  return !!process.env.RESEND_API_KEY && !!process.env.EMAIL_FROM;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function sendDownloadEmail(to: string, bookTitle: string, link: string, expiresAt: Date, limit: number) {
  const site = process.env.NEXT_PUBLIC_SITE_NAME || "Birhan Books";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [to],
      subject: `Your book: ${bookTitle}`,
      html: `<div style="font-family:system-ui,'Noto Sans Ethiopic',sans-serif;max-width:520px;margin:auto;padding:24px;color:#1d1d1f">
        <h2 style="margin:0 0 12px">Thank you for your purchase</h2>
        <p style="margin:0 0 16px">Your copy of <b>${esc(bookTitle)}</b> is ready.</p>
        <p><a href="${esc(link)}" style="display:inline-block;background:#1d1d1f;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none">Download the PDF</a></p>
        <p style="color:#6e6e73;font-size:14px">The link works ${limit} times and expires on ${expiresAt.toUTCString()}.</p>
        <p style="color:#6e6e73;font-size:14px">${esc(site)}</p></div>`,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error("Email failed");
}
