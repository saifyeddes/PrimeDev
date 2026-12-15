import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, t } from "@/i18n";
import { prisma } from "@/lib/db";
import { deleteProject, saveProject } from "../../actions";

/** Client projects that students of offer 1 can be assigned to. */
export default async function ProjectsPage({ params }: PageProps<"/[lang]/admin/projects">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const a = d.admin.projects;
  const projects = await prisma.clientProject.findMany({
    include: { requests: { where: { status: { not: "CANCELLED" } }, select: { id: true, fullName: true }, orderBy: { fullName: "asc" } } },
    orderBy: [{ active: "desc" }, { createdAt: "desc" }],
  });

  const row = (p?: (typeof projects)[number]) => {
    const taken = p?.requests.length ?? 0;
    const state = !p ? null : !p.active ? "closed" : taken >= p.places ? "full" : "available";
    return (
      <form key={p ? `${p.id}-${p.active}` : `new-${projects.length}`} action={saveProject} className="card space-y-3 p-5">
        <input type="hidden" name="lang" value={lang} />
        {p && <input type="hidden" name="projectId" value={p.id} />}
        {p && state && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                state === "available" ? "bg-emerald-100 text-emerald-800" : state === "full" ? "bg-amber-100 text-amber-800" : "bg-slate-200 text-slate-600"
              }`}
            >
              {a[state]}
            </span>
            <span className="text-slate-600">{t(a.taken, { n: taken, total: p.places })}</span>
            {p.requests.map((r) => (
              <Link key={r.id} href={`/${lang}/admin/requests/${r.id}`} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-800 hover:underline">
                {r.fullName}
              </Link>
            ))}
          </div>
        )}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <label className="label sm:col-span-2">{a.name}<input name="title" required maxLength={150} defaultValue={p?.title} className="input mt-1" /></label>
          <label className="label">{a.client}<input name="client" maxLength={120} defaultValue={p?.client ?? ""} className="input mt-1" /></label>
          <label className="label">{a.places}<input name="places" type="number" min={1} max={100} required defaultValue={p?.places ?? 1} className="input mt-1" /></label>
        </div>
        <label className="label">{a.skills}<input name="skills" maxLength={200} defaultValue={p?.skills ?? ""} className="input mt-1" /></label>
        <label className="label">{a.description}<textarea name="description" rows={3} maxLength={3000} defaultValue={p?.description ?? ""} className="input mt-1" /></label>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} /> {a.open}</label>
          <button className="btn-primary">{p ? a.save : a.add}</button>
          {p && taken === 0 && <button formAction={deleteProject} formNoValidate className="btn-danger">{a.delete}</button>}
        </div>
      </form>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{a.title}</h2>
        <p className="mt-1 text-sm text-slate-600">{a.intro}</p>
      </div>
      {projects.length === 0 && <p className="text-sm text-slate-500">{a.empty}</p>}
      {projects.map((p) => row(p))}
      <h3 className="font-semibold">{a.add}</h3>
      {row()}
    </div>
  );
}
