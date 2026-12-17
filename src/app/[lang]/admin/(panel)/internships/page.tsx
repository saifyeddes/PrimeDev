import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, t } from "@/i18n";
import { prisma } from "@/lib/db";
import { deleteInternship, saveInternship } from "../../actions";

/** Internship offers shown on the public Stage page. */
export default async function InternshipsAdminPage({ params }: PageProps<"/[lang]/admin/internships">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const a = d.admin.internships;
  const offers = await prisma.internshipOffer.findMany({
    include: { _count: { select: { applications: true } } },
    orderBy: [{ active: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
  });

  const row = (o?: (typeof offers)[number]) => (
    <form key={o ? `${o.id}-${o.active}` : `new-${offers.length}`} action={saveInternship} className="card space-y-3 p-5">
      <input type="hidden" name="lang" value={lang} />
      {o && <input type="hidden" name="offerId" value={o.id} />}
      {o && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className={`rounded-full px-2.5 py-0.5 font-semibold ${o.active ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>{o.active ? a.shown : a.hidden}</span>
          <Link href={`/${lang}/admin/applications?offer=${o.id}`} className="text-link-bright hover:underline">{t(d.admin.applications.count, { n: o._count.applications })}</Link>
        </div>
      )}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {(["Fr", "En", "Ar"] as const).map((l) => (
          <div key={l} className="space-y-3">
            <label className="label">{a.name} ({l.toUpperCase()})<input name={`title${l}`} required={l === "Fr"} maxLength={150} dir={l === "Ar" ? "rtl" : "ltr"} defaultValue={o?.[`title${l}`] ?? ""} className="input mt-1" /></label>
            <label className="label">{a.description} ({l.toUpperCase()})<textarea name={`description${l}`} required={l === "Fr"} rows={5} maxLength={3000} dir={l === "Ar" ? "rtl" : "ltr"} defaultValue={o?.[`description${l}`] ?? ""} className="input mt-1" /></label>
            <label className="label">{a.info} ({l.toUpperCase()})<input name={`info${l}`} maxLength={150} dir={l === "Ar" ? "rtl" : "ltr"} defaultValue={o?.[`info${l}`] ?? ""} className="input mt-1" /></label>
          </div>
        ))}
      </div>
      <label className="label">{a.skills}<input name="skills" maxLength={300} defaultValue={o?.skills} className="input mt-1" /></label>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={o?.active ?? true} /> {a.open}</label>
        <button className="btn-primary">{o ? a.save : a.add}</button>
        {o && o._count.applications === 0 && <button formAction={deleteInternship} formNoValidate className="btn-danger">{a.delete}</button>}
      </div>
    </form>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{a.title}</h2>
        <p className="mt-1 text-sm text-slate-600">{a.intro}</p>
      </div>
      {offers.map((o) => row(o))}
      <h3 className="font-semibold">{a.add}</h3>
      {row()}
    </div>
  );
}
