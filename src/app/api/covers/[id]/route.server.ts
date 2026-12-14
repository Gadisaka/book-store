import { ObjectId } from "mongodb";
import { fileInfo, openFile } from "@/lib/storage";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!ObjectId.isValid(id)) return new Response("Not found", { status: 404 });
  const info = await fileInfo("covers", id);
  if (!info) return new Response("Not found", { status: 404 });
  return new Response(await openFile("covers", id), {
    headers: {
      "content-type": info.metadata?.contentType ?? "image/jpeg",
      "content-length": String(info.length),
      "cache-control": "public, max-age=31536000, immutable",
    },
  });
}
