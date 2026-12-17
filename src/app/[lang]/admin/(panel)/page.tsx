import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { formatDate, formatMoney, getDictionary } from "@/i18n";
import { prisma } from "@/lib/db";
import { OPEN_STATUSES, PLAN_PREFIX, REQUEST_STATUSES } from "@/lib/academic";
import { getPricingSettings } from "@/lib/catalogue";
import { DeadlineBadge, StatusBadge } from "@/components/admin/badges";

export default async function DashboardPage({ params }: PageProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const s = d.admin.dashboard;
  const now = new Date();
  const in7 = new Date(now.getTime() + 7 * 86_400_000);

  const [total, open, fresh, dueSoon, overdue, grouped, payments, upcoming, latest, settings, students1, projects, certifications, attestations, applications] = await Promise.all([
    prisma.academicRequest.count(),
    prisma.academicRequest.count({ where: { status: { in: OPEN_STATUSES } } }),
    prisma.academicRequest.count({ where: { status: "NEW" } }),
    prisma.academicRequest.count({ where: { status: { in: OPEN_STATUSES }, deadline: { gte: now, lte: in7 } } }),
    prisma.academicRequest.count({ where: { status: { in: OPEN_STATUSES }, deadline: { lt: now } } }),
    prisma.academicRequest.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.payment.aggregate({ _sum: { amount: true } }),
    prisma.academicRequest.findMany({
      where: { status: { in: OPEN_STATUSES }, deadline: { not: null } },
      orderBy: { deadline: "asc" },
      take: 6,
    }),
    prisma.academicRequest.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    getPricingSettings(),
    prisma.academicRequest.count({ where: { service: { startsWith: PLAN_PREFIX } } }),
    prisma.clientProject.findMany({
      where: { active: true },
      select: { places: true, _count: { select: { requests: { where: { status: { not: "CANCELLED" } } } } } },
    }),
    prisma.credential.count({ where: { type: "CERTIFICATION" } }),
    prisma.credential.count({ where: { type: "ATTESTATION" } }),
    prisma.internshipApplication.count(),
  ]);
  const counts = Object.fromEntries(grouped.map((g) => [g.status, g._count._all]));
  const base = `/${lang}/admin/requests`;

  const n = d.admin.nav;
  const root = `/${lang}/admin`;
  const shortcuts = [
    { label: n.students1, value: students1, href: `${root}/students/1` },
    { label: n.students2, value: total - students1, href: `${root}/students/2` },
    { label: n.applications, value: applications, href: `${root}/applications` },
    { label: n.projects, value: projects.filter((p) => p._count.requests < p.places).length, href: `${root}/projects` },
    { label: n.certifications, value: certifications, href: `${root}/credentials/certifications` },
    { label: n.attestations, value: attestations, href: `${root}/credentials/attestations` },
  ];

  const stats = [
    { label: s.total, value: total, href: base },
    { label: s.open, value: open, href: base },
    { label: s.newRequests, value: fresh, href: `${base}?status=NEW`, tone: "text-sky-700" },
    { label: s.dueSoon, value: dueSoon, href: base, tone: "text-amber-700" },
    { label: s.overdue, value: overdue, href: base, tone: "text-red-700" },
    { label: s.revenue, value: formatMoney(payments._sum.amount ?? 0, settings.currency, lang), href: base },
  ];

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">{n.dashboard}</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {shortcuts.map((x) => (
          <Link key={x.href} href={x.href} className="rounded-2xl bg-brand-900 p-5 text-white transition hover:bg-brand-800">
            <p className="text-3xl font-bold">{x.value}</p>
            <p className="mt-1 text-sm text-brand-100">{x.label}</p>
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((st) => (
          <Link key={st.label} href={st.href} className="card p-5 hover:border-brand-200">
            <p className="text-sm text-slate-500">{st.label}</p>
            <p className={`mt-1 text-3xl font-bold ${st.tone ?? "text-slate-900"}`}>{st.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="card p-5">
          <h3 className="mb-4 font-semibold">{s.byStatus}</h3>
          <ul className="space-y-2">
            {REQUEST_STATUSES.map((st) => (
              <li key={st}>
                <Link href={`${base}?status=${st}`} className="flex items-center justify-between rounded-lg px-2 py-1 hover:bg-slate-50">
                  <StatusBadge status={st} d={d} />
                  <span className="font-semibold">{counts[st] ?? 0}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5 xl:col-span-2">
          <h3 className="mb-4 font-semibold">{s.upcoming}</h3>
          {upcoming.length === 0 ? (
            <p className="text-sm text-slate-500">{s.none}</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcoming.map((r) => (
                <li key={r.id}>
                  <Link href={`${base}/${r.id}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5 hover:bg-slate-50">
                    <span>
                      <span className="font-mono text-xs text-slate-500" dir="ltr">{r.reference}</span>
                      <span className="ms-2 font-medium">{r.fullName}</span>
                    </span>
                    <span className="flex items-center gap-2 text-sm">
                      {r.deadline && formatDate(r.deadline, lang)} <DeadlineBadge deadline={r.deadline} status={r.status} d={d} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card p-5">
        <h3 className="mb-4 font-semibold">{s.latest}</h3>
        {latest.length === 0 ? (
          <p className="text-sm text-slate-500">{s.none}</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {latest.map((r) => (
              <li key={r.id}>
                <Link href={`${base}/${r.id}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5 hover:bg-slate-50">
                  <span>
                    <span className="font-mono text-xs text-slate-500" dir="ltr">{r.reference}</span>
                    <span className="ms-2 font-medium">{r.fullName}</span>
                    <span className="ms-2 text-sm text-slate-500">{r.university}</span>
                  </span>
                  <span className="flex items-center gap-3 text-sm text-slate-500">
                    {formatDate(r.createdAt, lang)} <StatusBadge status={r.status} d={d} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
