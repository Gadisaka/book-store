import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "bs_admin";
const DAYS = 7;

function key(): Buffer {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) throw new Error("ADMIN_PASSWORD is not set");
  return createHash("sha256").update(`${process.env.SESSION_SECRET ?? ""}|${pw}`).digest();
}

function sign(value: string) {
  return createHmac("sha256", key()).update(value).digest("base64url");
}

function same(a: string, b: string) {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

export function checkPassword(input: string): boolean {
  const pw = process.env.ADMIN_PASSWORD;
  return !!pw && same(input, pw);
}

export async function startSession() {
  const exp = String(Date.now() + DAYS * 864e5);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  if (!process.env.ADMIN_PASSWORD) return false;
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const [exp, sig] = v.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return same(sig, sign(exp));
}

/** Guard for admin API routes. Requires the session and a same-site JSON-style request. */
export async function requireAdmin(req: Request): Promise<Response | null> {
  if (req.method !== "GET" && req.headers.get("x-admin") !== "1") {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  if (!(await isAdmin())) return Response.json({ error: "Please sign in again." }, { status: 401 });
  return null;
}
