import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { newRequestReference } from "@/lib/reference";
import { planRequestSchema, projectRequestSchema, validateFiles, type FieldError } from "@/lib/request-validation";
import { saveUpload, storeInDatabase } from "@/lib/storage";
import { appUrl, sendMail, teamEmail } from "@/lib/mailer";
import { studentConfirmationEmail, teamNotificationEmail, type RequestSummary } from "@/lib/emails";
import { PACKAGE_PREFIX, PLAN_PREFIX, PROJECT_SERVICE } from "@/lib/academic";
import { planLabel } from "@/lib/labels";
import { getPricingSettings } from "@/lib/catalogue";
import { defaultLocale, isLocale } from "@/i18n/config";
import { getDictionary, localized } from "@/i18n";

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
  let reportTypeItem = null;
  let serviceLabelFr = "";
  let serviceLabelLocale = "";
  let planPrice: number | null = null;
  if (parsed.success) {
    const d = parsed.data;
    reportTypeItem = await prisma.serviceItem.findFirst({
      where: { key: d.reportType, category: { in: ["INTERNSHIP", "PFE"] } },
    });
    if (!reportTypeItem && d.reportType !== "other") errors.reportType = "required";

    if (d.service.startsWith(PLAN_PREFIX)) {
      const months = Number(d.service.slice(PLAN_PREFIX.length));
      const plan = Number.isInteger(months)
        ? await prisma.supportPlan.findFirst({ where: { months, active: true } })
        : null;
      if (!plan) errors.service = "required";
      else {
        planPrice = plan.price;
        serviceLabelFr = planLabel(getDictionary("fr"), months);
        serviceLabelLocale = planLabel(getDictionary(locale), months);
      }
    } else if (d.service === PROJECT_SERVICE) {
      serviceLabelFr = getDictionary("fr").plans.offer2Title;
      serviceLabelLocale = getDictionary(locale).plans.offer2Title;
    } else if (d.service.startsWith(PACKAGE_PREFIX)) {
      const pkg = await prisma.package.findUnique({ where: { key: d.service.slice(PACKAGE_PREFIX.length) } });
      if (!pkg) errors.service = "required";
      else {
        serviceLabelFr = pkg.nameFr;
        serviceLabelLocale = localized(pkg, "name", locale);
      }
    } else {
      const svc = await prisma.serviceItem.findUnique({ where: { key: d.service } });
      if (!svc) errors.service = "required";
      else {
        serviceLabelFr = svc.nameFr;
        serviceLabelLocale = localized(svc, "name", locale);
      }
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

  const base: Omit<RequestSummary, "reportTypeLabel" | "serviceLabel" | "locale"> = {
    reference,
    fullName: created.fullName,
    email: created.email,
    phone: created.phone,
    university: created.university,
    academicLevel: created.academicLevel,
    specialty: created.specialty,
    domain: created.domain,
    isPlan,
    planPrice,
    currency: (await getPricingSettings()).currency,
    description: created.description,
    fileCount: files.length,
  };

  const otherLabel = { fr: "Autre", en: "Other", ar: "أخرى" };
  const student = studentConfirmationEmail({
    ...base,
    locale,
    reportTypeLabel: reportTypeItem ? localized(reportTypeItem, "name", locale) : otherLabel[locale],
    serviceLabel: serviceLabelLocale,
  });
  const team = teamNotificationEmail(
    { ...base, locale: "fr", reportTypeLabel: reportTypeItem?.nameFr ?? otherLabel.fr, serviceLabel: serviceLabelFr },
    `${appUrl()}/fr/admin/requests/${created.id}`,
  );

  const tasks: Promise<boolean>[] = [sendMail({ to: created.email, ...student, replyTo: teamEmail() ?? undefined })];
  const teamTo = teamEmail();
  if (teamTo) tasks.push(sendMail({ to: teamTo, ...team, replyTo: created.email }));
  else tasks.push(sendMail({ to: "team@primedev.local", ...team }));
  await Promise.allSettled(tasks);

  return NextResponse.json({ ok: true, reference });
}
