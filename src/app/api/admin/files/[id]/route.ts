import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { ADMIN_COOKIE, decodeSession } from "@/lib/auth";
import { readUpload } from "@/lib/storage";

/** Secure download of a student's uploaded document: admin session required. */
export async function GET(_req: Request, ctx: RouteContext<"/api/admin/files/[id]">) {
  const jar = await cookies();
  if (!decodeSession(jar.get(ADMIN_COOKIE)?.value)) {
    return new Response("Unauthorized", { status: 401 });
  }
  const { id } = await ctx.params;
  const file = await prisma.requestFile.findUnique({ where: { id } });
  if (!file) return new Response("Not found", { status: 404 });

  let data: Buffer;
  try {
    const blob = await prisma.requestFileBlob.findUnique({ where: { fileId: file.id } });
    data = blob ? Buffer.from(blob.data) : await readUpload(file.storedName);
  } catch {
    return new Response("Not found", { status: 404 });
  }
  const ascii = file.originalName.replace(/[^\x20-\x7E]/g, "_").replace(/"/g, "");
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(file.originalName)}`,
      "Content-Length": String(data.length),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
