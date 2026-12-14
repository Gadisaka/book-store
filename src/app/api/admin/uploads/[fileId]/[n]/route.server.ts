import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/auth";
import { putChunk } from "@/lib/storage";

export const maxDuration = 60;

export async function PUT(req: Request, ctx: { params: Promise<{ fileId: string; n: string }> }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { fileId, n } = await ctx.params;
  if (!ObjectId.isValid(fileId)) return Response.json({ error: "Bad upload." }, { status: 400 });
  try {
    await putChunk(fileId, Number(n), new Uint8Array(await req.arrayBuffer()));
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
