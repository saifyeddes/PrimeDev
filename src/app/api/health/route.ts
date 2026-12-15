export const dynamic = "force-dynamic";

/** Light address used to keep the site awake (see src/instrumentation.ts). */
export function GET() {
  return Response.json({ ok: true });
}
