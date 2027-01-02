/** Runs once when the server starts: checks every 15 minutes whether the weekly report is due. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { hasDatabase } = await import("./lib/db");
  const { telegramReady } = await import("./lib/telegram");
  if (!hasDatabase() || !telegramReady()) return;
  const { sendReportIfDue } = await import("./lib/report");
  const check = () => sendReportIfDue().catch((e) => console.error("weekly report failed", (e as Error).message));
  setTimeout(check, 10_000).unref();
  setInterval(check, 15 * 60_000).unref();
}
