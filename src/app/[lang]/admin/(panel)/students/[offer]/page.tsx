import Link from "next/link";
import { notFound } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { isLocale } from "@/i18n/config";
import { formatDate, formatMoney, getDictionary, t } from "@/i18n";
import { prisma } from "@/lib/db";
import { CREDENTIAL_TYPES, PLAN_PREFIX, REQUEST_STATUSES, credentialSlug } from "@/lib/academic";
import { getPricingSettings } from "@/lib/catalogue";
import { getCatalogueLabels } from "@/lib/labels";
import { StatusBadge } from "@/components/admin/badges";
import { assignProject } from "../../../actions";

/** Students by offer: 1 = real client project + training, 2 = support on their own project. */
export default async function StudentsPage({ params, searchParams }: PageProps<"/[lang]/admin/students/[offer]">) {
  const { lang, offer } = await params;
  if (!isLocale(lang) || (offer !== "1" && offer !== "2")) notFound();
  const d = getDictionary(lang);
  const a = d.admin.students;
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const isPlan = offer === "1";

  const inOffer: Prisma.AcademicRequestWhereInput = isPlan
    ? { service: { startsWith: PLAN_PREFIX } }
    : { NOT: { service: { startsWith: PLAN_PREFIX } } };
  const where: Prisma.AcademicRequestWhereInput = { AND: [inOffer] };
  if ((REQUEST_STATUSES as readonly string[]).includes(status)) where.status = status;
  if (q) {
    const contains = { contains: q, mode: "insensitive" as const };
    where.OR = [{ fullName: contains }, { email: contains }, { phone: contains }, { reference: contains }, { university: contains }];
  }

  const [students, projects, settings, label] = await Promise.all([
    prisma.academicRequest.findMany({
      where,
      include: {
        payments: { select: { amount: true } },
        credentials: { select: { id: true, type: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 300,
    }),
    isPlan
      ? prisma.clientProject.findMany({
          include: { _count: { select: { requests: { where: { status: { not: "CANCELLED" } } } } } },
          orderBy: { createdAt: "desc" },
        })
      : [],
    getPricingSettings(),
    getCatalogueLabels(lang),
  ]);
  const money = (n: number) => formatMoney(n, settings.currency, lang);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{isPlan ? a.title1 : a.title2}</h2>
        <p className="mt-1 text-sm text-slate-600">
          {isPlan ? d.plans.offer1Title : d.plans.offer2Title} · {t(a.count, { n: students.length })}
        </p>
      </div>

      <form method="get" className="card flex flex-wrap gap-3 p-4">
        <input name="q" defaultValue={q} placeholder={d.admin.requests.search} aria-label={d.admin.requests.search} className="input min-w-56 flex-1" />
        <select name="status" defaultValue={status} aria-label={d.admin.requests.status} className="input w-auto">
          <option value="">{d.admin.requests.allStatuses}</option>
          {REQUEST_STATUSES.map((s) => <option key={s} value={s}>{d.statuses[s]}</option>)}
        </select>
        <button className="btn-primary">{d.admin.requests.filter}</button>
        <Link href={`/${lang}/admin/students/${offer}`} className="btn-ghost">{d.admin.requests.reset}</Link>
      </form>

      {students.length === 0 && <p className="card p-6 text-sm text-slate-500">{a.empty}</p>}

      <ul className="space-y-4">
        {students.map((s) => {
          const paid = s.payments.reduce((sum, p) => sum + p.amount, 0);
          return (
            <li key={s.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/${lang}/admin/requests/${s.id}`} className="text-lg font-semibold text-brand-800 hover:underline">{s.fullName}</Link>
                  <p className="text-xs text-slate-500">
                    <span className="font-mono" dir="ltr">{s.reference}</span> · {formatDate(s.createdAt, lang)}
                  </p>
                </div>
                <StatusBadge status={s.status} d={d} />
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 xl:grid-cols-4">
                <div className="min-w-0">
                  <dt className="text-xs text-slate-500">{a.contact}</dt>
                  <dd className="break-words"><a href={`mailto:${s.email}`} dir="ltr" className="text-brand-700 hover:underline">{s.email}</a></dd>
                  <dd><a href={`tel:${s.phone}`} dir="ltr" className="text-brand-700 hover:underline">{s.phone}</a></dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-xs text-slate-500">{d.form.fields.university}</dt>
                  <dd className="break-words">{s.university}</dd>
                  <dd className="break-words text-slate-600">{s.specialty}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-xs text-slate-500">{d.form.fields.service}</dt>
                  <dd>{label(isPlan || s.reportType === "other" ? s.service : s.reportType)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">{a.paid}</dt>
                  <dd className="font-semibold">
                    {money(paid)}
                    {s.planPrice != null && <span className="font-normal text-slate-500"> / {money(s.planPrice)}</span>}
                  </dd>
                </div>
              </dl>

              {isPlan && (
                <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-slate-100 pt-4">
                  <form key={s.projectId ?? "none"} action={assignProject} className="flex min-w-0 flex-wrap items-end gap-2">
                    <input type="hidden" name="lang" value={lang} />
                    <input type="hidden" name="id" value={s.id} />
                    <label className="label mb-0 min-w-0">
                      {a.project}
                      <select name="projectId" defaultValue={s.projectId ?? ""} className="input mt-1 max-w-full sm:w-72">
                        <option value="">{a.noProject}</option>
                        {projects
                          .filter((p) => p.active || p.id === s.projectId)
                          .map((p) => {
                            const full = p._count.requests >= p.places && p.id !== s.projectId;
                            return <option key={p.id} value={p.id} disabled={full}>{p.title}{full ? ` (${d.admin.projects.full})` : ""}</option>;
                          })}
                      </select>
                    </label>
                    <button className="btn-ghost py-2.5">{a.assign}</button>
                  </form>
                  <div className="flex flex-wrap gap-2">
                    {CREDENTIAL_TYPES.map((type) => {
                      const doc = s.credentials.find((c) => c.type === type);
                      const c = d.admin.credentials[type];
                      return doc ? (
                        <Link key={type} href={`/${lang}/admin/documents/${doc.id}`} className="btn border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100">✓ {c.one}</Link>
                      ) : (
                        <Link key={type} href={`/${lang}/admin/credentials/${credentialSlug[type]}?student=${s.id}`} className="btn-ghost">+ {c.one}</Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
