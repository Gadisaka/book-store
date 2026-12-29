import { checkPassword, requireAdmin } from "@/lib/auth";
import { cleanAccounts, getAccounts, saveAccounts } from "@/lib/payments/accounts";
import { guardPassword, passwordOk } from "@/lib/rate-limit";

const state = async () => ({
  accounts: await getAccounts(),
  checkerReady: !!process.env.VERIPAY_API_KEY,
  weakPassword: (process.env.ADMIN_PASSWORD ?? "").length < 10,
});

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  return Response.json(await state());
}

/** Changing where money goes needs the password again, not just an open session. */
export async function PUT(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  let accounts;
  try {
    accounts = cleanAccounts(body.accounts);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
  const limited = guardPassword(req);
  if (limited) return limited;
  if (!checkPassword(String(body.password ?? ""))) {
    await new Promise((r) => setTimeout(r, 800));
    return Response.json({ error: "Wrong password." }, { status: 403 });
  }
  passwordOk(req);
  await saveAccounts(accounts);
  return Response.json(await state());
}
