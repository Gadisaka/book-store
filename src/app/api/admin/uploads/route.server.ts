import { requireAdmin } from "@/lib/auth";
import { startUpload, type Bucket } from "@/lib/storage";

export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  try {
    const { bucket, filename, length, contentType } = await req.json();
    if (bucket !== "pdfs" && bucket !== "covers") throw new Error("Bad upload type.");
    return Response.json(await startUpload(bucket as Bucket, String(filename ?? "file"), Number(length), String(contentType ?? "")));
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
