/**
 * Alerts to the store owner's Telegram bot. Set up with
 * `node scripts/telegram-setup.mjs` on the server.
 */
export function telegramReady(): boolean {
  return !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
}

/** Sends plain text. Never throws, so a Telegram outage can't break a sale or a message. */
export async function notify(text: string): Promise<boolean> {
  if (!telegramReady()) return false;
  const base = process.env.TELEGRAM_API_URL || "https://api.telegram.org";
  try {
    const res = await fetch(`${base}/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text: text.slice(0, 4000), link_preview_options: { is_disabled: true } }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    // The address holds the bot token, so only the status is logged.
    if (!res.ok) console.error("telegram send failed", res.status);
    return res.ok;
  } catch {
    console.error("telegram send failed: unreachable");
    return false;
  }
}
