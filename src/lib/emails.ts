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

export interface NewRequestEmailInput {
  id: string;
  reference: string;
  fullName: string;
  email: string;
  phone: string;
  university: string;
  academicLevel: string;
  specialty: string;
  domain: string;
  /** Offer or service asked for, already in French. */
  service: string;
  price: string | null;
  description: string | null;
  files: string[];
}

/** Tells the team about a new request (always in French). Never sent to the student. */
export function newRequestEmail(r: NewRequestEmailInput) {
  const d = getDictionary("fr");
  const f = d.form.fields;
  const pick = (labels: Record<string, string>, key: string) => labels[key] ?? key;
  const link = `${appUrl()}/fr/admin/requests/${r.id}`;
  const entries: [string, string][] = [
    ["Référence", r.reference],
    ["Offre", r.price ? `${r.service} (${r.price})` : r.service],
    [f.fullName, r.fullName],
    [f.email, r.email],
    [f.phone, r.phone],
    [f.university, r.university],
    [f.academicLevel, pick(d.academicLevels, r.academicLevel)],
    [f.specialty, r.specialty],
    [f.domain, pick(d.domains, r.domain)],
  ];
  if (r.files.length) entries.push(["Fichiers", r.files.join(", ")]);
  const html = layout(
    "fr",
    `<p><strong>Nouvelle demande reçue sur le site.</strong></p>
${rows(entries)}
${r.description ? `<p style="margin-top:18px;"><strong>${esc(f.description)}</strong><br>${nl2br(r.description)}</p>` : ""}
<p style="margin-top:22px;"><a href="${esc(link)}" style="display:inline-block;background:#1e3a8a;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">Ouvrir dans l'admin</a></p>
<p>Répondez à cet e-mail pour écrire directement à l'étudiant.</p>`,
  );
  return { subject: `Nouvelle demande : ${r.fullName} (${r.reference})`, html };
}

/** Confirmation sent to the student right after the form, in the language of the form. */
export function requestReceivedEmail(r: {
  locale: Locale;
  fullName: string;
  reference: string;
  service: string;
  price: string | null;
  isPlan: boolean;
}) {
  const d = getDictionary(r.locale);
  const s = d.form.success;
  const c = d.emails.confirmation;
  // Anyone can type any name and any address in the form: only a plain name is repeated,
  // so that the site cannot be used to send a link or an advert to somebody else.
  const name = /^[\p{L}\p{M}' -]{1,60}$/u.test(r.fullName) ? r.fullName : "";
  const html = layout(
    r.locale,
    `<p>${esc(name ? t(d.emails.greeting, { name }) : c.greeting)}</p>
<p>${esc(c.received)}<br>${esc(r.isPlan ? d.plans.confirmationNext : s.text)}</p>
${rows([
  [s.reference, r.reference],
  [c.offer, r.price ? `${r.service} (${r.price})` : r.service],
])}
<p style="margin-top:18px;">${esc(s.next)}</p>
<p style="color:#64748b;font-size:13px;">${esc(c.notYou)}</p>`,
  );
  return { subject: t(c.subject, { reference: r.reference }), html };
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
