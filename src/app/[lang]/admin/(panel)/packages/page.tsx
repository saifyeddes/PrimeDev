import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { prisma } from "@/lib/db";
import { getPricingSettings } from "@/lib/catalogue";
import { deletePackage, savePackage } from "../../actions";

const LANGS = [
  { key: "Fr", label: "FR", dir: "ltr" },
  { key: "En", label: "EN", dir: "ltr" },
  { key: "Ar", label: "AR", dir: "rtl" },
] as const;

export default async function PackagesPage({ params }: PageProps<"/[lang]/admin/packages">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const p = d.admin.packages;
  const [packages, settings] = await Promise.all([
    prisma.package.findMany({ orderBy: { sortOrder: "asc" } }),
    getPricingSettings(),
  ]);

  const form = (pkg?: (typeof packages)[number]) => (
    <form key={pkg?.id ?? "new"} action={savePackage} className="card space-y-4 p-5">
      <input type="hidden" name="lang" value={lang} />
      {pkg && <input type="hidden" name="packageId" value={pkg.id} />}
      {!pkg && <h3 className="font-semibold">{p.add}</h3>}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {LANGS.map((l) => (
          <div key={l.key} className="space-y-2 rounded-xl bg-slate-50 p-3" dir={l.dir}>
            <span className="text-xs font-bold text-slate-500">{l.label}</span>
            <input name={`name${l.key}`} defaultValue={pkg?.[`name${l.key}`]} required={l.key === "Fr"} placeholder={p.name} aria-label={`${p.name} ${l.label}`} className="input font-semibold" />
            <textarea name={`description${l.key}`} defaultValue={pkg?.[`description${l.key}`]} rows={2} placeholder={p.description} aria-label={`${p.description} ${l.label}`} className="input" />
            <textarea name={`inclusions${l.key}`} defaultValue={pkg?.[`inclusions${l.key}`]} rows={5} placeholder={p.inclusions} aria-label={`${p.inclusions} ${l.label}`} className="input" />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label className="label">{p.price} ({settings.currency})</label>
          <input name="price" type="number" step="0.01" min={0} defaultValue={pkg?.price ?? ""} className="input w-36" />
        </div>
        <div>
          <label className="label">{p.order}</label>
          <input name="sortOrder" type="number" defaultValue={pkg?.sortOrder ?? packages.length + 1} className="input w-20" />
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="showPrice" defaultChecked={pkg?.showPrice ?? false} /> {p.showPrice}</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="highlighted" defaultChecked={pkg?.highlighted ?? false} /> {p.highlighted}</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={pkg?.active ?? true} /> {p.active}</label>
        <div className="ms-auto flex gap-2">
          {pkg && <button formAction={deletePackage} className="btn-danger">{p.delete}</button>}
          <button className="btn-primary">{pkg ? p.save : p.add}</button>
        </div>
      </div>
    </form>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{p.title}</h2>
        <p className="mt-1 text-sm text-slate-600">{p.intro}</p>
      </div>
      {packages.map((pkg) => form(pkg))}
      {form()}
    </div>
  );
}
