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
