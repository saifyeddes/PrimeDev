import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { prisma } from "@/lib/db";
import { OPEN_STATUSES } from "@/lib/academic";
import { deleteSpecialist, saveSpecialist } from "../../actions";

export default async function SpecialistsPage({ params }: PageProps<"/[lang]/admin/specialists">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const p = d.admin.specialists;
  const specialists = await prisma.specialist.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { requests: { where: { status: { in: OPEN_STATUSES } } } } } },
  });

  const row = (s?: (typeof specialists)[number]) => (
    <form key={s?.id ?? "new"} action={saveSpecialist} className="grid grid-cols-1 items-end gap-2 border-b border-slate-100 py-3 sm:grid-cols-2 xl:grid-cols-12">
      <input type="hidden" name="lang" value={lang} />
      {s && <input type="hidden" name="specialistId" value={s.id} />}
      <div className="xl:col-span-3"><label className="label">{p.name}</label><input name="name" required defaultValue={s?.name} className="input" /></div>
      <div className="xl:col-span-3"><label className="label">{p.email}</label><input name="email" type="email" defaultValue={s?.email ?? ""} className="input" dir="ltr" /></div>
      <div className="xl:col-span-3"><label className="label">{p.domains}</label><input name="domains" defaultValue={s?.domains} className="input" /></div>
      <div className="flex items-center gap-2 xl:col-span-3">
        <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="active" defaultChecked={s?.active ?? true} /> {p.active}</label>
        <button className="btn-primary px-3 py-1.5">{s ? p.save : p.add}</button>
        {s && <button formAction={deleteSpecialist} className="btn-danger px-2 py-1.5" aria-label={p.delete}>×</button>}
        {s && (
          <Link href={`/${lang}/admin/requests?specialist=${s.id}`} className="text-xs text-link-bright hover:underline">
            {p.assigned}: {s._count.requests}
          </Link>
        )}
      </div>
    </form>
  );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">{p.title}</h2>
      <section className="card p-5">
        {specialists.length === 0 && <p className="text-sm text-slate-500">{p.empty}</p>}
        {specialists.map((s) => row(s))}
        <h3 className="mt-6 font-semibold">{p.add}</h3>
        {row()}
      </section>
    </div>
  );
}
