import { isAdmin } from "@/lib/auth";
import { hasDatabase } from "@/lib/db";

export async function GET() {
  return Response.json({
    signedIn: await isAdmin(),
    configured: !!process.env.ADMIN_PASSWORD,
    database: hasDatabase(),
  });
}
