import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { isLocale } from "@/i18n/config";
import { formatDate, formatMoney, getDictionary, localized } from "@/i18n";
import { prisma } from "@/lib/db";
import { PAYMENT_METHODS, PLAN_PREFIX, REQUEST_STATUSES } from "@/lib/academic";
import { getPricingSettings } from "@/lib/catalogue";
import { getCatalogueLabels } from "@/lib/labels";
import { DeadlineBadge, StatusBadge } from "@/components/admin/badges";
import QuoteBuilder from "@/components/admin/QuoteBuilder";
import {
  addNote,
  contactStudent,
  deletePayment,
  deleteQuotation,
  recordPayment,
  sendQuotation,
  updateRequestTracking,
} from "../../../actions";

function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="card p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="font-semibold">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default async function RequestDetailPage({ params }: PageProps<"/[lang]/admin/requests/[id]">) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const t = d.admin.detail;
  const f = d.form.fields;

  const req = await prisma.academicRequest.findUnique({
    where: { id },
    include: {
      files: { orderBy: { createdAt: "asc" } },
      notes: { orderBy: { createdAt: "desc" } },
      quotations: { orderBy: { createdAt: "desc" } },
      payments: { orderBy: { paidAt: "desc" } },
      messages: { orderBy: { createdAt: "desc" } },
      history: { orderBy: { createdAt: "desc" } },
      specialist: true,
      project: { select: { title: true } },
    },
  });
  if (!req) notFound();

  const [specialists, services, promotions, settings, label] = await Promise.all([
    prisma.specialist.findMany({ where: { OR: [{ active: true }, { id: req.specialistId ?? "" }] }, orderBy: { name: "asc" } }),
    prisma.serviceItem.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.promotion.findMany({
      where: {
        active: true,
        AND: [
          { OR: [{ validFrom: null }, { validFrom: { lte: new Date() } }] },
          { OR: [{ validTo: null }, { validTo: { gte: new Date() } }] },
        ],
      },
    }),
    getPricingSettings(),
    getCatalogueLabels(lang),
  ]);
  const money = (n: number) => formatMoney(n, settings.currency, lang);
  const paid = req.payments.reduce((sum, p) => sum + p.amount, 0);
  const acceptedQuote = req.quotations.find((q) => q.status === "ACCEPTED");
  const defaultService = services.find((s) => s.key === req.service) ?? services.find((s) => s.key === req.reportType);

  const info: [string, ReactNode][] = [
    [f.fullName, req.fullName],
    [f.email, <a key="e" href={`mailto:${req.email}`} className="text-link-bright hover:underline" dir="ltr">{req.email}</a>],
    [f.phone, <a key="p" href={`tel:${req.phone}`} className="text-link-bright hover:underline" dir="ltr">{req.phone}</a>],
    [f.university, req.university],
    [f.academicLevel, d.academicLevels[req.academicLevel as keyof typeof d.academicLevels] ?? req.academicLevel],
    [f.specialty, req.specialty],
  ];
  // Only the fields the student was asked for (older requests have more).
  const isPlan = req.service.startsWith(PLAN_PREFIX);
  const project: [string, ReactNode][] = [[f.service, label(req.service)]];
  if (req.planPrice != null) project.push([d.plans.chosenPrice, money(req.planPrice)]);
  if (isPlan) project.push([d.admin.students.project, req.project?.title ?? d.admin.students.noProject]);
  project.push([f.domain, d.domains[req.domain as keyof typeof d.domains] ?? req.domain]);
  if (!isPlan) project.push([f.reportType, label(req.reportType)]);
  if (req.pageCount) project.push([f.pageCount, req.pageCount]);
  if (req.deadline) {
    project.push([
      isPlan ? d.plans.startDate : f.deadline,
      <span key="dl" className="inline-flex items-center gap-2">{formatDate(req.deadline, lang)} <DeadlineBadge deadline={req.deadline} status={req.status} d={d} /></span>,
    ]);
  }

  const hidden = (
    <>
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="id" value={req.id} />
    </>
  );

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/${lang}/admin/requests`} className="text-sm text-link-bright hover:underline">← {t.back}</Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h2 className="font-mono text-2xl font-bold" dir="ltr">{req.reference}</h2>
          <StatusBadge status={req.status} d={d} />
          <span className="text-sm text-slate-500">{formatDate(req.createdAt, lang, true)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Left column */}
        <div className="space-y-6 xl:col-span-2">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Section title={t.student}>
              <dl className="space-y-2 text-sm">
                {info.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3"><dt className="text-slate-500">{k}</dt><dd className="min-w-0 text-end font-medium break-words">{v}</dd></div>
                ))}
              </dl>
            </Section>
            <Section title={t.project}>
              <dl className="space-y-2 text-sm">
                {project.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3"><dt className="text-slate-500">{k}</dt><dd className="min-w-0 text-end font-medium break-words">{v}</dd></div>
                ))}
              </dl>
            </Section>
          </div>

          <Section title={t.description}>
            <p className="text-sm whitespace-pre-line">{req.description || "—"}</p>
            {req.additionalInstructions && (
              <>
                <h4 className="mt-4 text-sm font-semibold text-slate-500">{t.instructions}</h4>
                <p className="mt-1 text-sm whitespace-pre-line">{req.additionalInstructions}</p>
              </>
            )}
          </Section>

          <Section title={t.files}>
            {req.files.length === 0 ? (
              <p className="text-sm text-slate-500">{t.noFiles}</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {req.files.map((file) => (
                  <li key={file.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="min-w-0 truncate" dir="ltr">{file.originalName} <span className="text-xs text-slate-400">({formatSize(file.size)})</span></span>
                    <a href={`/api/admin/files/${file.id}`} className="btn-ghost shrink-0 py-1">{t.download}</a>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title={t.quotations}>
            {req.quotations.length === 0 ? (
              <p className="mb-4 text-sm text-slate-500">{t.noQuotations}</p>
            ) : (
              <ul className="mb-6 divide-y divide-slate-100 text-sm">
                {req.quotations.map((q) => (
                  <li key={q.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <div className="font-mono text-xs text-slate-500" dir="ltr">{q.number}</div>
                      <div className="font-medium">{q.title}</div>
                      <div className="text-xs text-slate-500">
                        {money(q.subtotal)}{q.discount > 0 && ` − ${money(q.discount)}`} → <strong>{money(q.total)}</strong>
                        {q.validUntil && ` · ${d.quote.validUntil} ${formatDate(q.validUntil, lang)}`}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold">{t.quoteStatus[q.status as keyof typeof t.quoteStatus]}</span>
                      <a href={`/${req.locale}/academic-support/quote/${q.token}`} target="_blank" className="text-xs text-link-bright hover:underline" rel="noreferrer">↗</a>
                      {q.status === "DRAFT" && (
                        <>
                          <form action={sendQuotation}><input type="hidden" name="lang" value={lang} /><input type="hidden" name="quoteId" value={q.id} /><button className="btn-primary py-1">{t.send}</button></form>
                          <form action={deleteQuotation}><input type="hidden" name="lang" value={lang} /><input type="hidden" name="quoteId" value={q.id} /><button className="btn-danger py-1">×</button></form>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <details className="rounded-xl border border-slate-200 p-4" open={req.quotations.length === 0}>
              <summary className="cursor-pointer font-semibold text-link">{t.newQuotation}</summary>
              <div className="mt-4">
                <QuoteBuilder
                  lang={lang}
                  requestId={req.id}
                  d={d}
                  services={services.map((s) => ({
                    id: s.id,
                    label: localized(s, "name", lang),
                    pricingUnit: s.pricingUnit,
                    price: s.price,
                    group: d.admin.pricing.categories[s.category as keyof typeof d.admin.pricing.categories] ?? s.category,
                  }))}
                  promotions={promotions.map((x) => ({ id: x.id, label: x.label, type: x.type, value: x.value }))}
                  settings={settings}
                  deadline={req.deadline?.toISOString() ?? null}
                  defaultPages={req.pageCount}
                  defaultServiceId={defaultService?.id ?? null}
                />
              </div>
            </details>
          </Section>

          <Section title={t.contact}>
            <form action={contactStudent} className="space-y-3">
              {hidden}
              <div>
                <label className="label">{t.subject}</label>
                <input name="subject" required maxLength={200} className="input" />
              </div>
              <div>
                <label className="label">{t.messageBody}</label>
                <textarea name="body" required rows={5} className="input" />
              </div>
              <button className="btn-primary">{t.sendMessage}</button>
            </form>
            {req.messages.length > 0 && (
              <>
                <h4 className="mt-6 mb-2 text-sm font-semibold text-slate-500">{t.messages}</h4>
                <ul className="space-y-2 text-sm">
                  {req.messages.map((m) => (
                    <li key={m.id} className="rounded-lg bg-slate-50 p-3">
                      <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                        <span>{m.sentBy} · {formatDate(m.createdAt, lang, true)}</span>
                        <span className={m.delivered ? "text-emerald-700" : "text-amber-700"}>{m.delivered ? t.delivered : t.notDelivered}</span>
                      </div>
                      <div className="mt-1 font-medium">{m.subject}</div>
                      {!m.body.startsWith("[") && <p className="mt-1 whitespace-pre-line text-slate-700">{m.body}</p>}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Section>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <Section title={t.management}>
            <form action={updateRequestTracking} className="space-y-3">
              {hidden}
              <div>
                <label className="label">{t.status}</label>
                <select name="status" defaultValue={req.status} className="input">
                  {REQUEST_STATUSES.map((s) => <option key={s} value={s}>{d.statuses[s]}</option>)}
                </select>
              </div>
              <div>
                <label className="label">{t.specialist}</label>
                <select name="specialistId" defaultValue={req.specialistId ?? ""} className="input">
                  <option value="">{t.unassigned}</option>
                  {specialists.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">{t.progress}</label>
                <input name="progress" type="range" min={0} max={100} step={5} defaultValue={req.progress} className="w-full accent-brand-800" />
                <div className="text-xs text-slate-500">{req.progress}%</div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="notify" className="h-4 w-4" /> {t.notifyStudent}
              </label>
              <button className="btn-primary w-full">{t.save}</button>
            </form>
          </Section>

          <Section title={t.payments} aside={<span className="text-sm font-semibold">{t.paidTotal}: {money(paid)}{acceptedQuote && <span className="text-slate-400"> / {money(acceptedQuote.total)}</span>}</span>}>
            {req.payments.length === 0 ? (
              <p className="mb-4 text-sm text-slate-500">{t.noPayments}</p>
            ) : (
              <ul className="mb-4 divide-y divide-slate-100 text-sm">
                {req.payments.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2 py-2">
                    <div>
                      <div className="font-semibold">{formatMoney(p.amount, p.currency, lang)}</div>
                      <div className="text-xs text-slate-500">
                        {t.methods[p.method as keyof typeof t.methods]} · {formatDate(p.paidAt, lang)}{p.reference && ` · ${p.reference}`}
                      </div>
                      {p.note && <div className="text-xs text-slate-500">{p.note}</div>}
                    </div>
                    <form action={deletePayment}><input type="hidden" name="lang" value={lang} /><input type="hidden" name="paymentId" value={p.id} /><button className="text-xs text-red-600 hover:underline">×</button></form>
                  </li>
                ))}
              </ul>
            )}
            <form action={recordPayment} className="space-y-3">
              {hidden}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">{t.amount} ({settings.currency})</label>
                  <input name="amount" type="number" step="0.01" min={0.01} required className="input" />
                </div>
                <div>
                  <label className="label">{t.method}</label>
                  <select name="method" className="input">
                    {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{t.methods[m]}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">{t.paymentRef}</label>
                  <input name="reference" className="input" />
                </div>
                <div>
                  <label className="label">{t.paidAt}</label>
                  <input name="paidAt" type="date" className="input" />
                </div>
              </div>
              <input name="note" placeholder={t.paymentNote} className="input" />
              <button className="btn-ghost w-full">{t.recordPayment}</button>
            </form>
          </Section>

          <Section title={t.notes}>
            <form action={addNote} className="space-y-2">
              {hidden}
              <textarea name="body" required rows={3} placeholder={t.notePlaceholder} className="input" />
              <button className="btn-ghost w-full">{t.addNote}</button>
            </form>
            <ul className="mt-4 space-y-2 text-sm">
              {req.notes.map((n) => (
                <li key={n.id} className="rounded-lg bg-amber-50 p-3">
                  <div className="text-xs text-slate-500">{n.author} · {formatDate(n.createdAt, lang, true)}</div>
                  <p className="mt-1 whitespace-pre-line">{n.body}</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section title={t.history}>
            <ol className="space-y-2 text-sm">
              {req.history.map((h) => (
                <li key={h.id} className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-500">{formatDate(h.createdAt, lang, true)}</span>
                  {h.fromStatus ? <><StatusBadge status={h.fromStatus} d={d} /> →</> : null}
                  <StatusBadge status={h.toStatus} d={d} />
                  <span className="text-xs text-slate-500">{h.by === "student" ? d.admin.requests.student : h.by}</span>
                </li>
              ))}
            </ol>
          </Section>
        </div>
      </div>
    </div>
  );
}
