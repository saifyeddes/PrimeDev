import Link from "next/link";
import { notFound } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { isLocale } from "@/i18n/config";
import { formatDate, getDictionary, localized, t } from "@/i18n";
import { prisma } from "@/lib/db";
import { APPLICATION_STATUSES } from "@/lib/academic";
import { deleteApplication, updateApplication } from "../../actions";

const colors: Record<string, string> = {
  NEW: "bg-sky-100 text-sky-800",
  REVIEWING: "bg-indigo-100 text-indigo-800",
  INTERVIEW: "bg-amber-100 text-amber-800",
  ACCEPTED: "bg-emerald-100 text-emerald-800",
  REJECTED: "bg-slate-200 text-slate-600",
};

/** Internship applications received from the Stage page. */
export default async function ApplicationsPage({ params, searchParams }: PageProps<"/[lang]/admin/applications">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const a = d.admin.applications;
  const r = d.admin.requests;
  const f = d.form.fields;
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const offer = typeof sp.offer === "string" ? sp.offer : "";

  const where: Prisma.InternshipApplicationWhereInput = {};
  if ((APPLICATION_STATUSES as readonly string[]).includes(status)) where.status = status;
  if (offer) where.offerId = offer;
  if (q) {
    const contains = { contains: q, mode: "insensitive" as const };
    where.OR = [{ fullName: contains }, { email: contains }, { phone: contains }, { reference: contains }, { university: contains }];
  }

  const [applications, offers] = await Promise.all([
    prisma.internshipApplication.findMany({ where, include: { offer: true }, orderBy: { createdAt: "desc" }, take: 300 }),
    prisma.internshipOffer.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{a.title}</h2>
        <p className="mt-1 text-sm text-slate-600">{t(a.count, { n: applications.length })}</p>
      </div>

      <form method="get" className="card flex flex-wrap gap-3 p-4">
        <input name="q" defaultValue={q} placeholder={r.search} aria-label={r.search} className="input min-w-56 flex-1" />
        <select name="offer" defaultValue={offer} aria-label={d.admin.internships.title} className="input w-auto max-w-full">
          <option value="">{a.allOffers}</option>
          {offers.map((o) => <option key={o.id} value={o.id}>{localized(o, "title", lang)}</option>)}
        </select>
        <select name="status" defaultValue={status} aria-label={r.status} className="input w-auto">
          <option value="">{r.allStatuses}</option>
          {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{a.statuses[s]}</option>)}
        </select>
        <button className="btn-primary">{r.filter}</button>
        <Link href={`/${lang}/admin/applications`} className="btn-ghost">{r.reset}</Link>
      </form>

      {applications.length === 0 && <p className="card p-6 text-sm text-slate-500">{a.empty}</p>}

      <ul className="space-y-4">
        {applications.map((x) => (
          <li key={x.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-lg font-semibold break-words">{x.fullName}</p>
                <p className="text-sm font-medium break-words text-link">{x.offer ? localized(x.offer, "title", lang) : x.offerTitle}</p>
                <p className="text-xs text-slate-500"><span className="font-mono" dir="ltr">{x.reference}</span> · {formatDate(x.createdAt, lang, true)}</p>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors[x.status] ?? "bg-slate-100"}`}>
                {a.statuses[x.status as keyof typeof a.statuses] ?? x.status}
              </span>
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 xl:grid-cols-4">
              <div className="min-w-0">
                <dt className="text-xs text-slate-500">{d.admin.students.contact}</dt>
                <dd className="break-words"><a href={`mailto:${x.email}`} dir="ltr" className="text-link-bright hover:underline">{x.email}</a></dd>
                <dd><a href={`tel:${x.phone}`} dir="ltr" className="text-link-bright hover:underline">{x.phone}</a></dd>
              </div>
              <div className="min-w-0"><dt className="text-xs text-slate-500">{f.university}</dt><dd className="break-words">{x.university}</dd></div>
              <div className="min-w-0"><dt className="text-xs text-slate-500">{f.academicLevel}</dt><dd>{d.academicLevels[x.academicLevel as keyof typeof d.academicLevels] ?? x.academicLevel}</dd></div>
              <div className="min-w-0"><dt className="text-xs text-slate-500">{f.specialty}</dt><dd className="break-words">{x.specialty}</dd></div>
            </dl>
            {x.message && <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm break-words whitespace-pre-line" dir="auto">{x.message}</p>}

            <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-slate-100 pt-4">
              <form key={x.status} action={updateApplication} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="lang" value={lang} />
                <input type="hidden" name="id" value={x.id} />
                <label className="label mb-0">
                  {r.status}
                  <select name="status" defaultValue={x.status} className="input mt-1 w-auto">
                    {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{a.statuses[s]}</option>)}
                  </select>
                </label>
                <button className="btn-ghost py-2.5">{a.save}</button>
              </form>
              <div className="flex flex-wrap items-center gap-3">
                <a href={`/api/admin/cv/${x.id}`} className="btn-primary">{a.cv}</a>
                {/* Two steps: the CV and the contact details cannot be recovered. */}
                <details className="text-sm">
                  <summary className="cursor-pointer text-slate-500 hover:text-red-600">{a.delete}</summary>
                  <form action={deleteApplication} className="mt-2">
                    <input type="hidden" name="lang" value={lang} />
                    <input type="hidden" name="id" value={x.id} />
                    <button className="btn-danger">{a.confirmDelete}</button>
                  </form>
                </details>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
