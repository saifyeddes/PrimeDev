import { after, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { newRequestReference } from "@/lib/reference";
import { planRequestSchema, projectRequestSchema, validateFiles, type FieldError } from "@/lib/request-validation";
import { saveUpload, storeInDatabase } from "@/lib/storage";
import { PACKAGE_PREFIX, PLAN_PREFIX, PROJECT_SERVICE } from "@/lib/academic";
import { defaultLocale, isLocale } from "@/i18n/config";
import { formatMoney } from "@/i18n";
import { getPricingSettings } from "@/lib/catalogue";
import { newRequestEmail } from "@/lib/emails";
import { getCatalogueLabels } from "@/lib/labels";
import { sendMail, teamEmail } from "@/lib/mailer";

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "generic" }, { status: 400 });
  }

  // Honeypot: bots fill every field, humans never see this one.
  if (String(form.get("website") ?? "").length > 0) {
    return NextResponse.json({ ok: true, reference: "PDA-000000-00000" });
  }

  const localeRaw = String(form.get("locale") ?? "");
  const locale = isLocale(localeRaw) ? localeRaw : defaultLocale;

  const raw = Object.fromEntries(
    [
      "fullName", "email", "phone", "university", "academicLevel", "specialty", "reportType",
      "domain", "service", "description", "consent",
    ].map((k) => [k, form.get(k) ?? undefined]),
  );

  const errors: Record<string, FieldError> = {};
  const isPlan = String(raw.service ?? "").startsWith(PLAN_PREFIX);
  const parsed = (isPlan ? planRequestSchema : projectRequestSchema).safeParse(raw);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0]);
      if (!errors[field]) {
        const code = issue.message as FieldError;
        errors[field] = ["required", "email", "phone", "consent"].includes(code) ? code : "required";
      }
    }
  }

  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  const fileError = validateFiles(files);
  if (fileError) errors.files = fileError;

  // Report type and service must exist in the admin-managed catalogue.
  let planPrice: number | null = null;
  if (parsed.success) {
    const d = parsed.data;
    if (d.reportType !== "other") {
      const type = await prisma.serviceItem.findFirst({
        where: { key: d.reportType, category: { in: ["INTERNSHIP", "PFE"] } },
      });
      if (!type) errors.reportType = "required";
    }

    if (isPlan) {
      const months = Number(d.service.slice(PLAN_PREFIX.length));
      const plan = Number.isInteger(months)
        ? await prisma.supportPlan.findFirst({ where: { months, active: true } })
        : null;
      if (plan) planPrice = plan.price;
      else errors.service = "required";
    } else if (d.service.startsWith(PACKAGE_PREFIX)) {
      const pkg = await prisma.package.findUnique({ where: { key: d.service.slice(PACKAGE_PREFIX.length) } });
      if (!pkg) errors.service = "required";
    } else if (d.service !== PROJECT_SERVICE) {
      const svc = await prisma.serviceItem.findUnique({ where: { key: d.service } });
      if (!svc) errors.service = "required";
    }
  }

  if (!parsed.success || Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  const data = parsed.data;

  // Unique reference (retry on the rare collision).
  let reference = newRequestReference();
  for (let i = 0; i < 5 && (await prisma.academicRequest.findUnique({ where: { reference } })); i++) {
    reference = newRequestReference();
  }

  const created = await prisma.academicRequest.create({
    data: {
      reference,
      fullName: data.fullName,
      email: data.email.toLowerCase(),
      phone: data.phone,
      university: data.university,
      academicLevel: data.academicLevel,
      specialty: data.specialty,
      reportType: data.reportType,
      domain: data.domain,
      service: data.service,
      planPrice,
      documentLanguage: locale,
      locale,
      description: data.description,
      history: { create: { toStatus: "NEW", by: "student" } },
    },
  });

  for (const file of files) {
    const inDb = storeInDatabase();
    const storedName = inDb ? "database" : await saveUpload(created.id, file);
    await prisma.requestFile.create({
      data: {
        requestId: created.id,
        originalName: file.name.slice(0, 255),
        storedName,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
        ...(inDb ? { blob: { create: { data: Buffer.from(await file.arrayBuffer()) } } } : {}),
      },
    });
  }

  // Only the team gets an e-mail (TEAM_EMAIL); the student sees a confirmation page.
  // Sent after the answer: a mail problem never blocks the student, the request is already saved.
  const team = teamEmail();
  if (team) {
    after(async () => {
      try {
        const [label, settings] = await Promise.all([getCatalogueLabels("fr"), getPricingSettings()]);
        const mail = newRequestEmail({
          ...created,
          service: label(created.service),
          price: planPrice === null ? null : formatMoney(planPrice, settings.currency, "fr"),
          files: files.map((f) => f.name),
        });
        await sendMail({ to: team, ...mail, replyTo: created.email });
      } catch (err) {
        console.error("[mail] new request notification failed", err);
      }
    });
  }

  return NextResponse.json({ ok: true, reference });
}
