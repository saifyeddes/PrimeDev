import "server-only";
import { dirFor, type Locale } from "@/i18n/config";
import { formatDate, formatMoney, getDictionary, t } from "@/i18n";
import { appUrl } from "./mailer";

export function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function nl2br(text: string): string {
  return esc(text).replace(/\r?\n/g, "<br>");
}

function layout(locale: Locale, inner: string): string {
  const dict = getDictionary(locale);
  const dir = dirFor(locale);
  const align = dir === "rtl" ? "right" : "left";
  return `<!DOCTYPE html>
<html lang="${locale}" dir="${dir}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;background:#f4f6fb;font-family:Segoe UI,Tahoma,Arial,sans-serif;color:#0f172a;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;text-align:${align};" dir="${dir}">
<tr><td style="background:#1e3a8a;padding:20px 28px;color:#ffffff;font-size:18px;font-weight:700;">${esc(dict.common.division)}</td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.6;">${inner}
<p style="margin-top:28px;">${esc(dict.emails.signature)}</p></td></tr>
<tr><td style="padding:16px 28px;background:#f8fafc;color:#64748b;font-size:12px;">${esc(dict.emails.footer)}</td></tr>
</table></td></tr></table></body></html>`;
}

function rows(entries: [string, string][]): string {
  return `<table role="presentation" cellpadding="6" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:14px;">${entries
    .map(
      ([k, v]) =>
        `<tr><td style="color:#64748b;border-bottom:1px solid #e2e8f0;width:40%;">${esc(k)}</td><td style="border-bottom:1px solid #e2e8f0;">${esc(v)}</td></tr>`,
    )
    .join("")}</table>`;
}

export interface RequestSummary {
  reference: string;
  fullName: string;
  email: string;
  phone: string;
  university: string;
  academicLevel: string;
  specialty: string;
  reportTypeLabel: string;
  domain: string;
  serviceLabel: string;
  pageCount: number | null;
  deadline: Date;
  /** Real client project + training offer: "deadline" holds the preferred start date. */
  isPlan: boolean;
  documentLanguage: string;
  description: string;
  additionalInstructions: string | null;
  fileCount: number;
  locale: Locale;
}

function summaryRows(r: RequestSummary, locale: Locale): string {
  const d = getDictionary(locale);
  const f = d.form.fields;
  return rows([
    [f.university, r.university],
    [f.academicLevel, d.academicLevels[r.academicLevel as keyof typeof d.academicLevels] ?? r.academicLevel],
    [f.specialty, r.specialty],
    [f.reportType, r.reportTypeLabel],
    [f.domain, d.domains[r.domain as keyof typeof d.domains] ?? r.domain],
    [f.service, r.serviceLabel],
    [f.pageCount, r.pageCount ? String(r.pageCount) : "—"],
    [r.isPlan ? d.plans.startDate : f.deadline, formatDate(r.deadline, locale)],
    [f.documentLanguage, d.documentLanguages[r.documentLanguage as keyof typeof d.documentLanguages] ?? r.documentLanguage],
  ]);
}

export function studentConfirmationEmail(r: RequestSummary) {
  const d = getDictionary(r.locale);
  const e = d.emails;
  const html = layout(
    r.locale,
    `<p>${esc(t(e.greeting, { name: r.fullName }))}</p>
<p>${esc(e.confirmation.intro)}</p>
<p style="font-size:22px;font-weight:700;letter-spacing:1px;color:#1e3a8a;" dir="ltr">${esc(r.reference)}</p>
<p>${esc(r.isPlan ? d.plans.confirmationNext : e.confirmation.next)}</p>
<h3 style="margin-top:24px;font-size:15px;">${esc(e.confirmation.summary)}</h3>
${summaryRows(r, r.locale)}`,
  );
  return { subject: t(e.confirmation.subject, { reference: r.reference }), html };
}

/** Internal notification for the PrimeDev team (always in French). */
export function teamNotificationEmail(r: RequestSummary, adminUrl: string) {
  const d = getDictionary("fr");
  const f = d.form.fields;
  const html = layout(
    "fr",
    `<p><strong>Nouvelle demande d'accompagnement académique</strong></p>
<p style="font-size:20px;font-weight:700;color:#1e3a8a;">${esc(r.reference)}</p>
${rows([
  [f.fullName, r.fullName],
  [f.email, r.email],
  [f.phone, r.phone],
])}
<div style="height:12px"></div>
${summaryRows(r, "fr")}
<p><strong>${esc(f.description)}</strong><br>${nl2br(r.description)}</p>
${r.additionalInstructions ? `<p><strong>${esc(f.additionalInstructions)}</strong><br>${nl2br(r.additionalInstructions)}</p>` : ""}
<p>Documents joints : ${r.fileCount}</p>
<p><a href="${esc(adminUrl)}" style="display:inline-block;background:#1e3a8a;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;">Ouvrir dans l'administration</a></p>`,
  );
  return { subject: `[Academic Support] Nouvelle demande ${r.reference} – ${r.fullName}`, html };
}

export interface QuoteEmailInput {
  locale: Locale;
  fullName: string;
  reference: string;
  number: string;
  token: string;
  title: string;
  pageCount: number | null;
  subtotal: number;
  discount: number;
  total: number;
  currency: string;
  validUntil: Date | null;
  message: string | null;
}

export function quotationEmail(q: QuoteEmailInput) {
  const d = getDictionary(q.locale);
  const e = d.emails;
  const link = `${appUrl()}/${q.locale}/academic-support/quote/${q.token}`;
  const money = (n: number) => formatMoney(n, q.currency, q.locale);
  const entries: [string, string][] = [
    [d.quote.number, q.number],
    [d.quote.reference, q.reference],
    [d.quote.service, q.title],
  ];
  if (q.pageCount) entries.push([d.quote.pages, String(q.pageCount)]);
  if (q.discount > 0) {
    entries.push([d.quote.subtotal, money(q.subtotal)]);
    entries.push([d.quote.discount, `− ${money(q.discount)}`]);
  }
  entries.push([d.quote.total, money(q.total)]);
  if (q.validUntil) entries.push([d.quote.validUntil, formatDate(q.validUntil, q.locale)]);
  const html = layout(
    q.locale,
    `<p>${esc(t(e.greeting, { name: q.fullName }))}</p>
<p>${esc(e.quotation.intro)}</p>
${rows(entries)}
${q.message ? `<p style="margin-top:18px;"><strong>${esc(d.quote.message)}</strong><br>${nl2br(q.message)}</p>` : ""}
<p style="margin-top:22px;"><a href="${esc(link)}" style="display:inline-block;background:#1e3a8a;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">${esc(e.quotation.view)}</a></p>
<p>${esc(e.quotation.questions)}</p>`,
  );
  return { subject: t(e.quotation.subject, { number: q.number, reference: q.reference }), html };
}

export function studentMessageEmail(locale: Locale, fullName: string, reference: string, subject: string, body: string) {
  const d = getDictionary(locale);
  const html = layout(locale, `<p>${esc(t(d.emails.greeting, { name: fullName }))}</p><p>${nl2br(body)}</p>`);
  return { subject: t(d.emails.message.subject, { reference, subject }), html };
}

export function statusUpdateEmail(locale: Locale, fullName: string, reference: string, status: string) {
  const d = getDictionary(locale);
  const label = d.statuses[status as keyof typeof d.statuses] ?? status;
  const html = layout(
    locale,
    `<p>${esc(t(d.emails.greeting, { name: fullName }))}</p><p>${esc(t(d.emails.status.text, { status: label }))}</p>`,
  );
  return { subject: t(d.emails.status.subject, { reference }), html };
}
