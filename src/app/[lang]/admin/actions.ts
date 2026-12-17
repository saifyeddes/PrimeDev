"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getAdmin, login, logout, type AdminSession } from "@/lib/auth";
import { sendMail, teamEmail } from "@/lib/mailer";
import { quotationEmail, statusUpdateEmail, studentMessageEmail } from "@/lib/emails";
import { newCredentialNumber, newQuotationNumber, newToken, randomCode } from "@/lib/reference";
import { calculateQuote, complexityMultiplier, urgencyMultiplier, basePriceFor } from "@/lib/pricing";
import { getPricingSettings } from "@/lib/catalogue";
import {
  APPLICATION_STATUSES,
  COMPLEXITIES,
  CREDENTIAL_TYPES,
  PAYMENT_METHODS,
  PLAN_PREFIX,
  PRICING_UNITS,
  REQUEST_STATUSES,
  SERVICE_CATEGORIES,
  credentialSlug,
  type Complexity,
} from "@/lib/academic";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import { getDictionary, localized } from "@/i18n";

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}
function optStr(fd: FormData, key: string): string | null {
  const v = str(fd, key);
  return v ? v : null;
}
function num(fd: FormData, key: string): number | null {
  const v = str(fd, key).replace(",", ".");
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
function bool(fd: FormData, key: string): boolean {
  return fd.get(key) === "on" || fd.get(key) === "true";
}
function langOf(fd: FormData): Locale {
  const l = str(fd, "lang");
  return isLocale(l) ? l : defaultLocale;
}
function oneOf<T extends string>(value: string, list: readonly T[], fallback: T): T {
  return (list as readonly string[]).includes(value) ? (value as T) : fallback;
}

async function guard(fd: FormData): Promise<{ admin: AdminSession; lang: Locale }> {
  const lang = langOf(fd);
  const admin = await getAdmin();
  if (!admin) redirect(`/${lang}/admin/login`);
  return { admin, lang };
}

function refreshRequest(lang: Locale, id: string) {
  revalidatePath(`/${lang}/admin/requests/${id}`);
  revalidatePath(`/${lang}/admin/requests`);
  revalidatePath(`/${lang}/admin`);
}

// ---------------------------------------------------------------------------
// auth
// ---------------------------------------------------------------------------

export async function loginAction(_: unknown, fd: FormData): Promise<{ error: boolean }> {
  const lang = langOf(fd);
  const session = await login(str(fd, "email"), str(fd, "password"));
  if (!session) return { error: true };
  redirect(`/${lang}/admin`);
}

export async function logoutAction(fd: FormData) {
  await logout();
  redirect(`/${langOf(fd)}/admin/login`);
}

// ---------------------------------------------------------------------------
// requests
// ---------------------------------------------------------------------------

export async function updateRequestTracking(fd: FormData) {
  const { admin, lang } = await guard(fd);
  const id = str(fd, "id");
  const req = await prisma.academicRequest.findUnique({ where: { id } });
  if (!req) return;

  const status = oneOf(str(fd, "status"), REQUEST_STATUSES, req.status as (typeof REQUEST_STATUSES)[number]);
  const specialistId = optStr(fd, "specialistId");
  const progress = Math.min(100, Math.max(0, Math.round(num(fd, "progress") ?? req.progress)));

  await prisma.$transaction(async (tx) => {
    await tx.academicRequest.update({ where: { id }, data: { status, specialistId, progress } });
    if (status !== req.status) {
      await tx.statusChange.create({ data: { requestId: id, fromStatus: req.status, toStatus: status, by: admin.name } });
    }
  });

  if (status !== req.status && bool(fd, "notify")) {
    const locale = isLocale(req.locale) ? req.locale : defaultLocale;
    const mail = statusUpdateEmail(locale, req.fullName, req.reference, status);
    const delivered = await sendMail({ to: req.email, ...mail, replyTo: teamEmail() ?? undefined });
    await prisma.requestMessage.create({
      data: { requestId: id, subject: mail.subject, body: `[status] ${status}`, sentBy: admin.name, delivered },
    });
  }
  refreshRequest(lang, id);
}

export async function addNote(fd: FormData) {
  const { admin, lang } = await guard(fd);
  const id = str(fd, "id");
  const body = str(fd, "body");
  if (!body) return;
  await prisma.requestNote.create({ data: { requestId: id, author: admin.name, body: body.slice(0, 5000) } });
  refreshRequest(lang, id);
}

export async function contactStudent(fd: FormData) {
  const { admin, lang } = await guard(fd);
  const id = str(fd, "id");
  const subject = str(fd, "subject").slice(0, 200);
  const body = str(fd, "body").slice(0, 10000);
  if (!subject || !body) return;
  const req = await prisma.academicRequest.findUnique({ where: { id } });
  if (!req) return;
  const locale = isLocale(req.locale) ? req.locale : defaultLocale;
  const mail = studentMessageEmail(locale, req.fullName, req.reference, subject, body);
  const delivered = await sendMail({ to: req.email, ...mail, replyTo: teamEmail() ?? undefined });
  await prisma.requestMessage.create({ data: { requestId: id, subject, body, sentBy: admin.name, delivered } });
  refreshRequest(lang, id);
}

export async function recordPayment(fd: FormData) {
  const { lang } = await guard(fd);
  const id = str(fd, "id");
  const amount = num(fd, "amount");
  if (!amount || amount <= 0) return;
  const settings = await getPricingSettings();
  const paidAt = optStr(fd, "paidAt");
  await prisma.payment.create({
    data: {
      requestId: id,
      amount,
      currency: settings.currency,
      method: oneOf(str(fd, "method"), PAYMENT_METHODS, "OTHER"),
      reference: optStr(fd, "reference"),
      note: optStr(fd, "note"),
      paidAt: paidAt ? new Date(paidAt) : new Date(),
    },
  });
  refreshRequest(lang, id);
}

export async function deletePayment(fd: FormData) {
  const { lang } = await guard(fd);
  const paymentId = str(fd, "paymentId");
  const p = await prisma.payment.delete({ where: { id: paymentId } }).catch(() => null);
  if (p) refreshRequest(lang, p.requestId);
}

// ---------------------------------------------------------------------------
// quotations
// ---------------------------------------------------------------------------

export async function saveQuotation(fd: FormData) {
  const { admin, lang } = await guard(fd);
  const id = str(fd, "id");
  const req = await prisma.academicRequest.findUnique({ where: { id } });
  if (!req) return;
  const settings = await getPricingSettings();

  const serviceItem = optStr(fd, "serviceItemId")
    ? await prisma.serviceItem.findUnique({ where: { id: str(fd, "serviceItemId") } })
    : null;
  const promotion = optStr(fd, "promotionId")
    ? await prisma.promotion.findFirst({ where: { id: str(fd, "promotionId"), active: true } })
    : null;
  const pageCount = num(fd, "pageCount");
  const complexity = oneOf(str(fd, "complexity"), COMPLEXITIES, "MEDIUM") as Complexity;

  // Values default to the calculator, but every one can be overridden by the admin.
  const basePrice = num(fd, "basePrice") ?? basePriceFor(serviceItem, pageCount, settings);
  const complexityMul = num(fd, "complexityMul") ?? complexityMultiplier(complexity, settings);
  const urgencyMul = num(fd, "urgencyMul") ?? urgencyMultiplier(req.deadline, settings);
  const calc = calculateQuote({
    basePrice,
    complexityMul,
    urgencyMul,
    minimumPrice: settings.minimumPrice,
    promotion,
    extraDiscount: num(fd, "extraDiscount") ?? 0,
  });
  const override = num(fd, "total");
  const total = override != null && override >= 0 ? override : calc.total;
  const validDays = Math.max(1, Math.round(num(fd, "validDays") ?? settings.quoteValidityDays));
  const validUntil = new Date(Date.now() + validDays * 86_400_000);
  const send = str(fd, "intent") === "send";

  const quote = await prisma.quotation.create({
    data: {
      number: newQuotationNumber(),
      token: newToken(),
      requestId: id,
      serviceItemId: serviceItem?.id ?? null,
      promotionId: promotion?.id ?? null,
      title:
        str(fd, "title").slice(0, 200) ||
        (serviceItem ? localized(serviceItem, "name", isLocale(req.locale) ? req.locale : defaultLocale) : getDictionary(req.locale).common.division),
      pageCount: pageCount ? Math.round(pageCount) : null,
      complexity,
      basePrice: calc.basePrice,
      complexityMul,
      urgencyMul,
      subtotal: Math.max(calc.subtotal, total),
      discount: Math.max(0, Math.round((calc.subtotal - total) * 100) / 100),
      total,
      currency: settings.currency,
      message: optStr(fd, "message"),
      validUntil,
    },
  });

  if (send) await deliverQuotation(quote.id, admin.name);
  refreshRequest(lang, id);
}

async function deliverQuotation(quoteId: string, by: string) {
  const quote = await prisma.quotation.findUnique({ where: { id: quoteId }, include: { request: true } });
  if (!quote) return;
  const req = quote.request;
  const locale = isLocale(req.locale) ? req.locale : defaultLocale;
  const mail = quotationEmail({
    locale,
    fullName: req.fullName,
    reference: req.reference,
    number: quote.number,
    token: quote.token,
    title: quote.title,
    pageCount: quote.pageCount,
    subtotal: quote.subtotal,
    discount: quote.discount,
    total: quote.total,
    currency: quote.currency,
    validUntil: quote.validUntil,
    message: quote.message,
  });
  const delivered = await sendMail({ to: req.email, ...mail, replyTo: teamEmail() ?? undefined });
  await prisma.$transaction(async (tx) => {
    await tx.quotation.update({ where: { id: quote.id }, data: { status: "SENT", sentAt: new Date() } });
    await tx.requestMessage.create({
      data: { requestId: req.id, subject: mail.subject, body: `[quotation] ${quote.number}`, sentBy: by, delivered },
    });
    if (["NEW", "UNDER_REVIEW"].includes(req.status)) {
      await tx.academicRequest.update({ where: { id: req.id }, data: { status: "QUOTATION_SENT" } });
      await tx.statusChange.create({ data: { requestId: req.id, fromStatus: req.status, toStatus: "QUOTATION_SENT", by } });
    }
  });
}

export async function sendQuotation(fd: FormData) {
  const { admin, lang } = await guard(fd);
  const quoteId = str(fd, "quoteId");
  const q = await prisma.quotation.findUnique({ where: { id: quoteId } });
  if (!q) return;
  await deliverQuotation(quoteId, admin.name);
  refreshRequest(lang, q.requestId);
}

export async function deleteQuotation(fd: FormData) {
  const { lang } = await guard(fd);
  const q = await prisma.quotation.findUnique({ where: { id: str(fd, "quoteId") } });
  if (!q || q.status !== "DRAFT") return;
  await prisma.quotation.delete({ where: { id: q.id } });
  refreshRequest(lang, q.requestId);
}

// ---------------------------------------------------------------------------
// pricing, services, packages, promotions, specialists
// ---------------------------------------------------------------------------

export async function savePricingSettings(fd: FormData) {
  const { lang } = await guard(fd);
  const current = await getPricingSettings();
  const n = (k: keyof typeof current) => {
    const v = num(fd, k as string);
    return v != null && v >= 0 ? v : (current[k] as number);
  };
  await prisma.pricingSettings.update({
    where: { id: "default" },
    data: {
      currency: (str(fd, "currency") || current.currency).toUpperCase().slice(0, 3),
      defaultPerPage: n("defaultPerPage"),
      minimumPrice: n("minimumPrice"),
      complexityLow: n("complexityLow"),
      complexityMedium: n("complexityMedium"),
      complexityHigh: n("complexityHigh"),
      urgentDays: Math.round(n("urgentDays")),
      urgentMultiplier: n("urgentMultiplier"),
      fastDays: Math.round(n("fastDays")),
      fastMultiplier: n("fastMultiplier"),
      quoteValidityDays: Math.max(1, Math.round(n("quoteValidityDays"))),
    },
  });
  revalidatePath(`/${lang}/admin/pricing`);
  revalidatePath("/", "layout");
}

export async function saveService(fd: FormData) {
  const { lang } = await guard(fd);
  const id = optStr(fd, "itemId");
  const data = {
    category: oneOf(str(fd, "category"), SERVICE_CATEGORIES, "WRITING"),
    nameFr: str(fd, "nameFr"),
    nameEn: str(fd, "nameEn") || str(fd, "nameFr"),
    nameAr: str(fd, "nameAr") || str(fd, "nameFr"),
    pricingUnit: oneOf(str(fd, "pricingUnit"), PRICING_UNITS, "ON_QUOTE"),
    price: num(fd, "price"),
    active: bool(fd, "active"),
    sortOrder: Math.round(num(fd, "sortOrder") ?? 0),
  };
  if (!data.nameFr) return;
  if (id) await prisma.serviceItem.update({ where: { id }, data });
  else await prisma.serviceItem.create({ data: { ...data, key: `custom_${newToken().slice(0, 10).toLowerCase()}` } });
  revalidatePath(`/${lang}/admin/pricing`);
  revalidatePath("/", "layout");
}

export async function deleteService(fd: FormData) {
  const { lang } = await guard(fd);
  const id = str(fd, "itemId");
  const item = await prisma.serviceItem.findUnique({ where: { id } });
  if (!item) return;
  // Keep items that requests already reference; just deactivate them.
  const used = await prisma.academicRequest.count({ where: { OR: [{ reportType: item.key }, { service: item.key }] } });
  if (used > 0) await prisma.serviceItem.update({ where: { id }, data: { active: false } });
  else await prisma.serviceItem.delete({ where: { id } });
  revalidatePath(`/${lang}/admin/pricing`);
  revalidatePath("/", "layout");
}

export async function savePackage(fd: FormData) {
  const { lang } = await guard(fd);
  const id = optStr(fd, "packageId");
  const data = {
    nameFr: str(fd, "nameFr"),
    nameEn: str(fd, "nameEn") || str(fd, "nameFr"),
    nameAr: str(fd, "nameAr") || str(fd, "nameFr"),
    descriptionFr: str(fd, "descriptionFr"),
    descriptionEn: str(fd, "descriptionEn"),
    descriptionAr: str(fd, "descriptionAr"),
    inclusionsFr: str(fd, "inclusionsFr"),
    inclusionsEn: str(fd, "inclusionsEn"),
    inclusionsAr: str(fd, "inclusionsAr"),
    price: num(fd, "price"),
    showPrice: bool(fd, "showPrice"),
    highlighted: bool(fd, "highlighted"),
    active: bool(fd, "active"),
    sortOrder: Math.round(num(fd, "sortOrder") ?? 0),
  };
  if (!data.nameFr) return;
  if (id) await prisma.package.update({ where: { id }, data });
  else await prisma.package.create({ data: { ...data, key: `pkg_${newToken().slice(0, 8).toLowerCase()}` } });
  revalidatePath(`/${lang}/admin/packages`);
  revalidatePath("/", "layout");
}

export async function deletePackage(fd: FormData) {
  const { lang } = await guard(fd);
  const pkg = await prisma.package.findUnique({ where: { id: str(fd, "packageId") } });
  if (!pkg) return;
  const used = await prisma.academicRequest.count({ where: { service: `package:${pkg.key}` } });
  if (used > 0) await prisma.package.update({ where: { id: pkg.id }, data: { active: false } });
  else await prisma.package.delete({ where: { id: pkg.id } });
  revalidatePath(`/${lang}/admin/packages`);
  revalidatePath("/", "layout");
}

export async function savePlan(fd: FormData) {
  const { lang } = await guard(fd);
  const id = optStr(fd, "planId");
  const months = Math.round(num(fd, "months") ?? 0);
  const price = num(fd, "price");
  if (months < 1 || months > 36 || price == null || price < 0) return;
  const data = {
    months,
    price,
    highlighted: bool(fd, "highlighted"),
    active: bool(fd, "active"),
    sortOrder: Math.round(num(fd, "sortOrder") ?? months),
  };
  try {
    if (id) await prisma.supportPlan.update({ where: { id }, data });
    else await prisma.supportPlan.create({ data });
  } catch {
    return; // duration already exists
  }
  revalidatePath(`/${lang}/admin/pricing`);
  revalidatePath("/", "layout");
}

export async function deletePlan(fd: FormData) {
  const { lang } = await guard(fd);
  const plan = await prisma.supportPlan.findUnique({ where: { id: str(fd, "planId") } });
  if (!plan) return;
  const used = await prisma.academicRequest.count({ where: { service: `plan:${plan.months}` } });
  if (used > 0) await prisma.supportPlan.update({ where: { id: plan.id }, data: { active: false } });
  else await prisma.supportPlan.delete({ where: { id: plan.id } });
  revalidatePath(`/${lang}/admin/pricing`);
  revalidatePath("/", "layout");
}

export async function savePromotion(fd: FormData) {
  const { lang } = await guard(fd);
  const id = optStr(fd, "promotionId");
  const value = num(fd, "value");
  const code = str(fd, "code").toUpperCase().replace(/\s+/g, "");
  if (!code || value == null || value < 0) return;
  const from = optStr(fd, "validFrom");
  const to = optStr(fd, "validTo");
  const data = {
    code,
    label: str(fd, "label") || code,
    type: str(fd, "type") === "FIXED" ? "FIXED" : "PERCENT",
    value,
    active: bool(fd, "active"),
    validFrom: from ? new Date(from) : null,
    validTo: to ? new Date(`${to}T23:59:59`) : null,
  };
  try {
    if (id) await prisma.promotion.update({ where: { id }, data });
    else await prisma.promotion.create({ data });
  } catch {
    // duplicate code: ignore
  }
  revalidatePath(`/${lang}/admin/promotions`);
}

export async function deletePromotion(fd: FormData) {
  const { lang } = await guard(fd);
  await prisma.promotion.delete({ where: { id: str(fd, "promotionId") } }).catch(() => null);
  revalidatePath(`/${lang}/admin/promotions`);
}

export async function saveSpecialist(fd: FormData) {
  const { lang } = await guard(fd);
  const id = optStr(fd, "specialistId");
  const data = {
    name: str(fd, "name"),
    email: optStr(fd, "email"),
    domains: str(fd, "domains"),
    active: bool(fd, "active"),
  };
  if (!data.name) return;
  if (id) await prisma.specialist.update({ where: { id }, data });
  else await prisma.specialist.create({ data });
  revalidatePath(`/${lang}/admin/specialists`);
}

export async function deleteSpecialist(fd: FormData) {
  const { lang } = await guard(fd);
  await prisma.specialist.delete({ where: { id: str(fd, "specialistId") } }).catch(() => null);
  revalidatePath(`/${lang}/admin/specialists`);
}

export async function saveTestimonial(fd: FormData) {
  const { lang } = await guard(fd);
  const id = optStr(fd, "testimonialId");
  const rating = num(fd, "rating");
  const data = {
    name: optStr(fd, "name")?.slice(0, 60) ?? null,
    detail: optStr(fd, "detail")?.slice(0, 80) ?? null,
    text: str(fd, "text").slice(0, 600),
    published: bool(fd, "published"),
  };
  if (!data.text || rating == null || ![1, 2, 3, 4, 5].includes(rating)) return;
  if (id) await prisma.testimonial.update({ where: { id }, data: { ...data, rating } });
  else await prisma.testimonial.create({ data: { ...data, rating } });
  revalidatePath(`/${lang}/admin/testimonials`);
}

export async function deleteTestimonial(fd: FormData) {
  const { lang } = await guard(fd);
  await prisma.testimonial.delete({ where: { id: str(fd, "testimonialId") } }).catch(() => null);
  revalidatePath(`/${lang}/admin/testimonials`);
}

// ---------------------------------------------------------------------------
// client projects, attestations and certifications (offer 1)
// ---------------------------------------------------------------------------

export async function saveProject(fd: FormData) {
  const { lang } = await guard(fd);
  const id = optStr(fd, "projectId");
  const data = {
    title: str(fd, "title").slice(0, 150),
    client: optStr(fd, "client")?.slice(0, 120) ?? null,
    skills: optStr(fd, "skills")?.slice(0, 200) ?? null,
    description: optStr(fd, "description")?.slice(0, 3000) ?? null,
    places: Math.min(100, Math.max(1, Math.round(num(fd, "places") ?? 1))),
    active: bool(fd, "active"),
  };
  if (!data.title) return;
  if (id) await prisma.clientProject.update({ where: { id }, data });
  else await prisma.clientProject.create({ data });
  revalidatePath(`/${lang}/admin`, "layout");
}

export async function deleteProject(fd: FormData) {
  const { lang } = await guard(fd);
  await prisma.clientProject.delete({ where: { id: str(fd, "projectId") } }).catch(() => null);
  revalidatePath(`/${lang}/admin`, "layout");
}

export async function assignProject(fd: FormData) {
  const { lang } = await guard(fd);
  const id = str(fd, "id");
  const projectId = optStr(fd, "projectId");
  const student = await prisma.academicRequest.findFirst({ where: { id, service: { startsWith: PLAN_PREFIX } } });
  if (!student) return;
  if (projectId && projectId !== student.projectId) {
    const project = await prisma.clientProject.findFirst({
      where: { id: projectId, active: true },
      include: { _count: { select: { requests: { where: { status: { not: "CANCELLED" } } } } } },
    });
    if (!project || project._count.requests >= project.places) return;
  }
  await prisma.academicRequest.update({ where: { id }, data: { projectId } });
  revalidatePath(`/${lang}/admin`, "layout");
}

export async function issueCredential(fd: FormData) {
  const { lang } = await guard(fd);
  const type = oneOf(str(fd, "type"), CREDENTIAL_TYPES, "ATTESTATION");
  const requestId = str(fd, "requestId");
  const title = str(fd, "title").slice(0, 200);
  const startDate = new Date(str(fd, "startDate"));
  const endDate = new Date(str(fd, "endDate"));
  const page = `/${lang}/admin/credentials/${credentialSlug[type]}`;
  // NaN dates fail this comparison too.
  if (!(startDate <= endDate)) redirect(`${page}?student=${encodeURIComponent(requestId)}&error=dates`);

  const student = await prisma.academicRequest.findFirst({
    where: { id: requestId, service: { startsWith: PLAN_PREFIX } },
    select: { id: true },
  });
  const created =
    student && title
      ? await prisma.credential
          .create({ data: { number: newCredentialNumber(type), type, requestId, title, startDate, endDate } })
          .catch(() => null) // already issued
      : null;
  revalidatePath(`/${lang}/admin`, "layout");
  redirect(created ? `/${lang}/admin/documents/${created.id}` : `${page}?error=generic`);
}

export async function deleteCredential(fd: FormData) {
  const { lang } = await guard(fd);
  await prisma.credential.delete({ where: { id: str(fd, "credentialId") } }).catch(() => null);
  revalidatePath(`/${lang}/admin`, "layout");
}

// ---------------------------------------------------------------------------
// internships
// ---------------------------------------------------------------------------

export async function saveInternship(fd: FormData) {
  const { lang } = await guard(fd);
  const id = optStr(fd, "offerId");
  const short = (key: string) => optStr(fd, key)?.slice(0, 150) ?? null;
  const long = (key: string) => optStr(fd, key)?.slice(0, 3000) ?? null;
  const data = {
    titleFr: short("titleFr") ?? "",
    titleEn: short("titleEn"),
    titleAr: short("titleAr"),
    descriptionFr: long("descriptionFr") ?? "",
    descriptionEn: long("descriptionEn"),
    descriptionAr: long("descriptionAr"),
    infoFr: short("infoFr"),
    infoEn: short("infoEn"),
    infoAr: short("infoAr"),
    skills: str(fd, "skills").slice(0, 300),
    active: bool(fd, "active"),
  };
  if (!data.titleFr || !data.descriptionFr) return;
  if (id) {
    await prisma.internshipOffer.update({ where: { id }, data });
  } else {
    const name = data.titleFr.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase().slice(0, 60);
    const slug = `${name || "stage"}-${randomCode(4).toLowerCase()}`;
    await prisma.internshipOffer.create({ data: { ...data, slug, sortOrder: (await prisma.internshipOffer.count()) + 1 } });
  }
  revalidatePath(`/${lang}/admin`, "layout");
}

/** Applications already received are kept. */
export async function deleteInternship(fd: FormData) {
  const { lang } = await guard(fd);
  await prisma.internshipOffer.delete({ where: { id: str(fd, "offerId") } }).catch(() => null);
  revalidatePath(`/${lang}/admin`, "layout");
}

export async function updateApplication(fd: FormData) {
  const { lang } = await guard(fd);
  const status = str(fd, "status");
  if (!(APPLICATION_STATUSES as readonly string[]).includes(status)) return;
  await prisma.internshipApplication.update({ where: { id: str(fd, "id") }, data: { status } }).catch(() => null);
  revalidatePath(`/${lang}/admin`, "layout");
}

export async function deleteApplication(fd: FormData) {
  const { lang } = await guard(fd);
  await prisma.internshipApplication.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  revalidatePath(`/${lang}/admin`, "layout");
}
