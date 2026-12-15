import Link from "next/link";
import { notFound } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { isLocale } from "@/i18n/config";
import { formatDate, getDictionary, localized } from "@/i18n";
import { prisma } from "@/lib/db";
import { DOMAINS, REQUEST_STATUSES } from "@/lib/academic";
import { getCatalogueLabels } from "@/lib/labels";
import { DeadlineBadge, ProgressBar, StatusBadge } from "@/components/admin/badges";

function param(v: string | string[] | undefined): string {
  return typeof v === "string" ? v : "";
}

export default async function RequestsPage({ params, searchParams }: PageProps<"/[lang]/admin/requests">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const r = d.admin.requests;
  const sp = await searchParams;
  const status = param(sp.status);
  const domain = param(sp.domain);
  const type = param(sp.type);
  const q = param(sp.q).trim();
  const specialist = param(sp.specialist);
  const sort = param(sp.sort) === "deadline" ? "deadline" : "created";

  const where: Prisma.AcademicRequestWhereInput = {};
  if ((REQUEST_STATUSES as readonly string[]).includes(status)) where.status = status;
  if ((DOMAINS as readonly string[]).includes(domain)) where.domain = domain;
  if (type) where.reportType = type;
  if (specialist) where.specialistId = specialist;
  if (q) {
    const contains = { contains: q, mode: "insensitive" as const };
    where.OR = [{ fullName: contains }, { email: contains }, { reference: contains }, { university: contains }];
  }

  const [requests, reportTypes, specialists, label] = await Promise.all([
    prisma.academicRequest.findMany({
      where,
      include: { specialist: true },
      orderBy: sort === "created" ? { createdAt: "desc" } : { deadline: "asc" },
      take: 200,
    }),
    prisma.serviceItem.findMany({ where: { category: { in: ["INTERNSHIP", "PFE"] } }, orderBy: { sortOrder: "asc" } }),
    prisma.specialist.findMany({ orderBy: { name: "asc" } }),
    getCatalogueLabels(lang),
  ]);

  // Without a precise report type, the chosen offer says more than "Other".
  const requestLabel = (req: (typeof requests)[number]) => label(req.reportType === "other" ? req.service : req.reportType);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">{r.title}</h2>

      <form className="card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 xl:grid-cols-6" method="get">
        <input name="q" defaultValue={q} placeholder={r.search} className="input xl:col-span-2" />
        <select name="status" defaultValue={status} className="input">
          <option value="">{r.allStatuses}</option>
          {REQUEST_STATUSES.map((s) => <option key={s} value={s}>{d.statuses[s]}</option>)}
        </select>
        <select name="domain" defaultValue={domain} className="input">
          <option value="">{r.allDomains}</option>
          {DOMAINS.map((k) => <option key={k} value={k}>{d.domains[k]}</option>)}
        </select>
        <select name="type" defaultValue={type} className="input">
          <option value="">{r.allTypes}</option>
          {reportTypes.map((t) => <option key={t.key} value={t.key}>{localized(t, "name", lang)}</option>)}
          <option value="other">{d.domains.OTHER}</option>
        </select>
        <select name="specialist" defaultValue={specialist} className="input">
          <option value="">{r.specialist}</option>
          {specialists.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select name="sort" defaultValue={sort} className="input">
          <option value="deadline">↑ {r.deadline}</option>
          <option value="created">↓ {r.created}</option>
        </select>
        <div className="flex gap-2 sm:col-span-2 xl:col-span-5">
          <button className="btn-primary">{r.filter}</button>
          <Link href={`/${lang}/admin/requests`} className="btn-ghost">{r.reset}</Link>
        </div>
      </form>

      {/* Phones: one card per request */}
      {requests.length > 0 && (
        <ul className="space-y-3 md:hidden">
          {requests.map((req) => (
            <li key={req.id}>
              <Link href={`/${lang}/admin/requests/${req.id}`} className="card block p-4 transition hover:ring-2 hover:ring-brand-200">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-link-bright" dir="ltr">{req.reference}</p>
                    <p className="mt-1 truncate font-medium">{req.fullName}</p>
                    <p className="truncate text-xs text-slate-500">{requestLabel(req)}</p>
                  </div>
                  <StatusBadge status={req.status} d={d} />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span className="flex items-center gap-2">
                    {req.deadline ? formatDate(req.deadline, lang) : "—"} <DeadlineBadge deadline={req.deadline} status={req.status} d={d} />
                  </span>
                  <span>{req.specialist?.name ?? "—"}</span>
                </div>
                <div className="mt-3"><ProgressBar value={req.progress} /></div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className={`card overflow-x-auto ${requests.length > 0 ? "hidden md:block" : ""}`}>
        {requests.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">{r.empty}</p>
        ) : (
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-start text-xs text-slate-500 uppercase">
              <tr>
                {[r.reference, r.student, r.type, r.domain, r.deadline, r.status, r.specialist, r.progress].map((h) => (
                  <th key={h} className="px-4 py-3 text-start font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link href={`/${lang}/admin/requests/${req.id}`} className="font-mono text-xs font-semibold text-link-bright hover:underline" dir="ltr">
                      {req.reference}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{req.fullName}</div>
                    <div className="text-xs text-slate-500">{req.university}</div>
                  </td>
                  <td className="px-4 py-3">{requestLabel(req)}</td>
                  <td className="px-4 py-3">{d.domains[req.domain as keyof typeof d.domains] ?? req.domain}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div>{req.deadline ? formatDate(req.deadline, lang) : "—"}</div>
                    <DeadlineBadge deadline={req.deadline} status={req.status} d={d} />
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={req.status} d={d} /></td>
                  <td className="px-4 py-3 text-slate-600">{req.specialist?.name ?? "—"}</td>
                  <td className="px-4 py-3"><ProgressBar value={req.progress} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
