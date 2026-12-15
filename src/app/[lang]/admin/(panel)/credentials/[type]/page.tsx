import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { formatDate, getDictionary } from "@/i18n";
import { prisma } from "@/lib/db";
import { CREDENTIAL_TYPES, PLAN_PREFIX, credentialSlug } from "@/lib/academic";
import { deleteCredential, issueCredential } from "../../../actions";

/** Internship attestations and training certifications issued to students of offer 1. */
export default async function CredentialsPage({ params, searchParams }: PageProps<"/[lang]/admin/credentials/[type]">) {
  const { lang, type: slug } = await params;
  const type = CREDENTIAL_TYPES.find((x) => credentialSlug[x] === slug);
  if (!isLocale(lang) || !type) notFound();
  const d = getDictionary(lang);
  const a = d.admin.credentials;
  const own = a[type];
  const sp = await searchParams;

  const [issued, eligible] = await Promise.all([
    prisma.credential.findMany({
      where: { type },
      include: { request: { select: { id: true, fullName: true, reference: true } } },
      orderBy: { issuedAt: "desc" },
    }),
    prisma.academicRequest.findMany({
      where: { service: { startsWith: PLAN_PREFIX }, status: { not: "CANCELLED" }, credentials: { none: { type } } },
      select: { id: true, fullName: true, reference: true, project: { select: { title: true } } },
      orderBy: { fullName: "asc" },
    }),
  ]);
  const chosen = eligible.find((s) => s.id === sp.student);
  const error = sp.error === "dates" ? a.errorDates : sp.error ? a.errorGeneric : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{own.title}</h2>
        <p className="mt-1 text-sm text-slate-600">{own.intro}</p>
      </div>

      <section className="card p-5">
        <h3 className="mb-4 font-semibold">{own.add}</h3>
        {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {eligible.length === 0 ? (
          <p className="text-sm text-slate-500">{a.noStudent}</p>
        ) : (
          <form key={`${chosen?.id}-${issued.length}`} action={issueCredential} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="type" value={type} />
            <label className="label">
              {a.student}
              <select name="requestId" required defaultValue={chosen?.id ?? ""} className="input mt-1">
                <option value="" disabled>{d.form.select}</option>
                {eligible.map((s) => <option key={s.id} value={s.id}>{s.fullName} ({s.reference})</option>)}
              </select>
            </label>
            <label className="label">
              {own.subject}
              <input name="title" required maxLength={200} defaultValue={type === "ATTESTATION" ? (chosen?.project?.title ?? "") : ""} className="input mt-1" />
            </label>
            <label className="label">{a.start}<input name="startDate" type="date" required className="input mt-1" /></label>
            <label className="label">{a.end}<input name="endDate" type="date" required className="input mt-1" /></label>
            <div><button className="btn-primary">{a.create}</button></div>
          </form>
        )}
      </section>

      <section className="card p-5">
        <h3 className="mb-2 font-semibold">{a.issued} ({issued.length})</h3>
        {issued.length === 0 ? (
          <p className="text-sm text-slate-500">{a.empty}</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {issued.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <Link href={`/${lang}/admin/requests/${c.request.id}`} className="font-semibold text-brand-800 hover:underline">{c.request.fullName}</Link>
                  <p className="break-words">{c.title}</p>
                  <p className="text-xs text-slate-500">
                    <span className="font-mono" dir="ltr">{c.number}</span> · {formatDate(c.startDate, lang)} – {formatDate(c.endDate, lang)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/${lang}/admin/documents/${c.id}`} className="btn-primary">{a.open}</Link>
                  <form action={deleteCredential}>
                    <input type="hidden" name="lang" value={lang} />
                    <input type="hidden" name="credentialId" value={c.id} />
                    <button className="btn-danger">{a.delete}</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
