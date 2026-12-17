import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { newApplicationReference } from "@/lib/reference";
import { applicationSchema, validateCv, type FieldError } from "@/lib/request-validation";
import { defaultLocale, isLocale } from "@/i18n/config";

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "generic" }, { status: 400 });
  }

  // Honeypot: bots fill every field, humans never see this one.
  if (String(form.get("website") ?? "").length > 0) {
    return NextResponse.json({ ok: true, reference: "STG-000000-00000" });
  }

  const errors: Record<string, FieldError> = {};
  const parsed = applicationSchema.safeParse(
    Object.fromEntries(
      ["fullName", "email", "phone", "university", "academicLevel", "specialty", "message"].map((k) => [k, form.get(k) ?? undefined]),
    ),
  );
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const code = issue.message;
      errors[String(issue.path[0])] ??= code === "email" || code === "phone" ? code : "required";
    }
  }

  const cvField = form.get("cv");
  const cv = cvField instanceof File ? cvField : null;
  const cvError = validateCv(cv);
  if (cvError) errors.cv = cvError;

  if (!parsed.success || !cv || cvError) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  // The offer may have been closed while the form was open.
  const offer = await prisma.internshipOffer.findFirst({ where: { slug: String(form.get("offer") ?? ""), active: true } });
  if (!offer) return NextResponse.json({ ok: false, error: "generic" }, { status: 404 });

  const localeRaw = String(form.get("locale") ?? "");
  const { message, email, ...contact } = parsed.data;
  const { reference } = await prisma.internshipApplication.create({
    data: {
      ...contact,
      email: email.toLowerCase(),
      message: message || null,
      reference: newApplicationReference(),
      offerId: offer.id,
      offerTitle: offer.titleFr,
      locale: isLocale(localeRaw) ? localeRaw : defaultLocale,
      cvName: cv.name.slice(0, 255),
      cvSize: cv.size,
      cv: { create: { data: Buffer.from(await cv.arrayBuffer()) } },
    },
    select: { reference: true },
  });
  return NextResponse.json({ ok: true, reference });
}
