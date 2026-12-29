import { checkPassword, startSession } from "@/lib/auth";
import { guardPassword, passwordOk } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (req.headers.get("x-admin") !== "1") return Response.json({ error: "Bad request." }, { status: 400 });
  if (!process.env.ADMIN_PASSWORD) return Response.json({ error: "Set ADMIN_PASSWORD on the server first." }, { status: 503 });
  const limited = guardPassword(req);
  if (limited) return limited;
  const { password } = await req.json().catch(() => ({ password: "" }));
  if (!checkPassword(String(password ?? ""))) {
    await new Promise((r) => setTimeout(r, 800));
    return Response.json({ error: "Wrong password." }, { status: 401 });
  }
  passwordOk(req);
  await startSession();
  return Response.json({ ok: true });
}
