// Connects the store to your Telegram bot. Run on the server, in the project folder:
//   node scripts/telegram-setup.mjs
// The bot token is typed hidden and saved in .env.
import { execFileSync } from "node:child_process";
import { chmodSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";

let hidden = false;
const output = new Writable({ write: (chunk, _, done) => { if (!hidden) process.stdout.write(chunk); done(); } });
const rl = createInterface({ input: process.stdin, output, terminal: true });
const ask = (q) => new Promise((ok) => rl.question(q, ok));
const stop = (message) => { console.log(message); process.exit(1); };

process.stdout.write("Bot token from @BotFather (nothing shows as you paste): ");
hidden = true;
const token = (await ask("")).trim();
hidden = false;
console.log("");
if (!/^\d+:[\w-]{30,}$/.test(token)) stop("That doesn't look like a bot token. Nothing was changed.");

const call = async (method, body) => {
  const res = await fetch(`${process.env.TELEGRAM_API_URL || "https://api.telegram.org"}/bot${token}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
  const json = await res.json();
  if (!json.ok) stop(`Telegram said: ${json.description}. Nothing was changed.`);
  return json.result;
};

const me = await call("getMe");
await ask(`\nFound @${me.username}. In Telegram, open it and send /start, then press Enter here. `);
const updates = await call("getUpdates");
const chat = updates.map((u) => (u.message ?? u.my_chat_member)?.chat).filter(Boolean).pop();
if (!chat) stop("No message reached the bot yet. Send /start to it, then run this again.");
const name = chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(" ") || chat.username;
if (!/^y/i.test(await ask(`Send store alerts to "${name}"? (y/n) `))) stop("Nothing was changed.");

const kept = readFileSync(".env", "utf8").split("\n").filter((l) => !/^TELEGRAM_(BOT_TOKEN|CHAT_ID)=/.test(l)).join("\n").replace(/\n*$/, "\n");
writeFileSync(".env", `${kept}TELEGRAM_BOT_TOKEN='${token}'\nTELEGRAM_CHAT_ID='${chat.id}'\n`);
chmodSync(".env", 0o600);
await call("sendMessage", { chat_id: chat.id, text: "✅ Your book store is connected. You'll get new messages, sales and a report every Monday at 9:00." });
rl.close();
try {
  execFileSync("pm2", ["reload", "book-store", "--update-env"], { stdio: "ignore" });
  console.log("Done. Check Telegram for the confirmation message.");
} catch {
  console.log("Saved. Now restart the store: pm2 reload book-store --update-env");
}
