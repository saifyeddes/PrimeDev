import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { ADMIN_COOKIE, decodeSession } from "@/lib/auth";
import { downloadResponse } from "@/lib/storage";

/** Download of an applicant's CV: admin session required. */
export async function GET(_req: Request, ctx: RouteContext<"/api/admin/cv/[id]">) {
  const jar = await cookies();
  if (!decodeSession(jar.get(ADMIN_COOKIE)?.value)) {
    return new Response("Unauthorized", { status: 401 });
  }
  const { id } = await ctx.params;
  const application = await prisma.internshipApplication.findUnique({ where: { id }, include: { cv: true } });
  if (!application?.cv) return new Response("Not found", { status: 404 });
  return downloadResponse(application.cvName, Buffer.from(application.cv.data));
}
