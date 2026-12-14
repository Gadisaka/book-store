import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/auth";
import { finishUpload } from "@/lib/storage";

export async function POST(req: Request, ctx: { params: Promise<{ fileId: string }> }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { fileId } = await ctx.params;
  if (!ObjectId.isValid(fileId)) return Response.json({ error: "Bad upload." }, { status: 400 });
  try {
    return Response.json(await finishUpload(fileId));
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
