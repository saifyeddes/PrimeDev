import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n/config";
import { formatDate, getDictionary, t } from "@/i18n";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { credentialSlug, type CredentialType } from "@/lib/academic";
import Logo from "@/components/Logo";
import PrintButton from "@/components/admin/PrintButton";

export const metadata = { title: "Document", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Printable attestation or certification (A4 landscape), outside the admin panel so nothing else prints. */
export default async function DocumentPage({ params }: PageProps<"/[lang]/admin/documents/[id]">) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  await requireAdmin(lang);
  const doc = await prisma.credential.findUnique({ where: { id }, include: { request: true } });
  if (!doc) notFound();
  const a = getDictionary(lang).admin.credentials;
  const type = doc.type as CredentialType;
  const own = a[type];

  return (
    <div className="force-light min-h-screen bg-slate-200 p-4 sm:p-8 print:bg-white print:p-0">
      <style>{"@page { size: A4 landscape; margin: 0 } @media print { * { print-color-adjust: exact; -webkit-print-color-adjust: exact } }"}</style>
      <div className="mx-auto mb-6 flex max-w-5xl flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/${lang}/admin/credentials/${credentialSlug[type]}`} className="btn-ghost">← {own.title}</Link>
        <div className="flex items-center gap-2">
          {locales.map((l) => (
            <Link key={l} href={`/${l}/admin/documents/${id}`} aria-current={l === lang ? "page" : undefined} className={l === lang ? "btn-primary" : "btn-ghost"}>
              {l.toUpperCase()}
            </Link>
          ))}
          <PrintButton label={a.print} />
        </div>
      </div>

      <article className="mx-auto flex max-w-5xl flex-col border-[12px] border-brand-900 bg-white p-6 text-center shadow-xl sm:aspect-[297/210] sm:p-12 print:aspect-auto print:h-[209mm] print:w-full print:max-w-none print:p-12 print:shadow-none">
        <Logo className="mx-auto h-16 sm:h-20" priority />
        <h1 className="mt-8 text-3xl font-extrabold text-brand-900 sm:text-4xl">{own.heading}</h1>
        <div className="mx-auto mt-4 h-1 w-24 rounded-full bg-accent-400" />
        <p className="mt-8 text-lg text-slate-600">{own.before}</p>
        <p className="mt-2 text-3xl font-bold break-words text-slate-900 sm:text-4xl">{doc.request.fullName}</p>
        <p className="mt-2 text-slate-600">{doc.request.specialty} · {doc.request.university}</p>
        <p className="mt-6 text-lg text-slate-600">{own.after}</p>
        <p className="mt-2 text-2xl font-bold break-words text-brand-800">{doc.title}</p>
        <p className="mt-3 text-slate-700">{t(a.period, { start: formatDate(doc.startDate, lang), end: formatDate(doc.endDate, lang) })}</p>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-8 pt-10 text-start text-sm text-slate-600">
          <div>
            <p>{t(a.issuedOn, { date: formatDate(doc.issuedAt, lang) })}</p>
            <p className="mt-1">{a.number} <span className="font-mono font-semibold" dir="ltr">{doc.number}</span></p>
          </div>
          <div className="w-60 border-t border-slate-400 pt-2 text-center">{a.signature}</div>
        </div>
      </article>
    </div>
  );
}
