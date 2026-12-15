import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { prisma } from "@/lib/db";
import { PRICING_UNITS, SERVICE_CATEGORIES } from "@/lib/academic";
import { getPricingSettings } from "@/lib/catalogue";
import { deletePlan, deleteService, savePlan, savePricingSettings, saveService } from "../../actions";

export default async function PricingPage({ params }: PageProps<"/[lang]/admin/pricing">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const p = d.admin.pricing;
  const [settings, services, plans] = await Promise.all([
    getPricingSettings(),
    prisma.serviceItem.findMany({ orderBy: [{ sortOrder: "asc" }] }),
    prisma.supportPlan.findMany({ orderBy: [{ sortOrder: "asc" }, { months: "asc" }] }),
  ]);

  const planRow = (pl?: (typeof plans)[number]) => (
    <form key={pl?.id ?? "new-plan"} action={savePlan} className="flex flex-wrap items-end gap-3 border-b border-slate-100 py-3">
      <input type="hidden" name="lang" value={lang} />
      {pl && <input type="hidden" name="planId" value={pl.id} />}
      <div>
        <label className="label">{p.months}</label>
        <input name="months" type="number" min={1} max={36} required defaultValue={pl?.months ?? ""} className="input w-28" />
      </div>
      <div>
        <label className="label">{p.price} ({settings.currency})</label>
        <input name="price" type="number" step="0.01" min={0} required defaultValue={pl?.price ?? ""} className="input w-36" />
      </div>
      <div>
        <label className="label">{p.order}</label>
        <input name="sortOrder" type="number" defaultValue={pl?.sortOrder ?? (plans.at(-1)?.sortOrder ?? 0) + 1} className="input w-20" />
      </div>
      <label className="flex items-center gap-1.5 pb-2.5 text-sm"><input type="checkbox" name="highlighted" defaultChecked={pl?.highlighted ?? false} /> {p.highlighted}</label>
      <label className="flex items-center gap-1.5 pb-2.5 text-sm"><input type="checkbox" name="active" defaultChecked={pl?.active ?? true} /> {p.active}</label>
      <div className="flex gap-2">
        <button className="btn-primary px-4 py-2">{pl ? p.save : `+ ${p.addPlan}`}</button>
        {pl && <button formAction={deletePlan} name="planId" value={pl.id} className="btn-danger px-3 py-2" aria-label={p.delete}>×</button>}
      </div>
    </form>
  );

  const numberFields = [
    ["defaultPerPage", "0.01"], ["minimumPrice", "0.01"],
    ["complexityLow", "0.01"], ["complexityMedium", "0.01"], ["complexityHigh", "0.01"],
    ["urgentDays", "1"], ["urgentMultiplier", "0.01"], ["fastDays", "1"], ["fastMultiplier", "0.01"],
    ["quoteValidityDays", "1"],
  ] as const;

  const row = (s?: (typeof services)[number]) => (
    <form key={s?.id ?? "new"} action={saveService} className="grid grid-cols-1 items-end gap-2 border-b border-slate-100 py-3 sm:grid-cols-2 xl:grid-cols-12">
      <input type="hidden" name="lang" value={lang} />
      {s && <input type="hidden" name="itemId" value={s.id} />}
      <select name="category" defaultValue={s?.category ?? "WRITING"} className="input xl:col-span-2" aria-label={p.category}>
        {SERVICE_CATEGORIES.map((c) => <option key={c} value={c}>{p.categories[c]}</option>)}
      </select>
      <input name="nameFr" defaultValue={s?.nameFr} required placeholder={p.nameFr} aria-label={p.nameFr} className="input xl:col-span-2" dir="ltr" />
      <input name="nameEn" defaultValue={s?.nameEn} placeholder={p.nameEn} aria-label={p.nameEn} className="input xl:col-span-2" dir="ltr" />
      <input name="nameAr" defaultValue={s?.nameAr} placeholder={p.nameAr} aria-label={p.nameAr} className="input xl:col-span-2" dir="rtl" />
      <select name="pricingUnit" defaultValue={s?.pricingUnit ?? "ON_QUOTE"} className="input xl:col-span-1" aria-label={p.unit}>
        {PRICING_UNITS.map((u) => <option key={u} value={u}>{p.units[u]}</option>)}
      </select>
      <input name="price" type="number" step="0.01" min={0} defaultValue={s?.price ?? ""} placeholder={p.price} aria-label={p.price} className="input xl:col-span-1" />
      <div className="flex flex-wrap items-center gap-2 xl:col-span-2">
        <input name="sortOrder" type="number" defaultValue={s?.sortOrder ?? services.length + 1} aria-label={p.order} className="input w-16" />
        <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="active" defaultChecked={s?.active ?? true} /> {p.active}</label>
        <button className="btn-primary px-3 py-1.5">{s ? "✓" : "+"}</button>
        {s && <button formAction={deleteService} name="itemId" value={s.id} className="btn-danger px-2 py-1.5" aria-label={p.delete}>×</button>}
      </div>
    </form>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{p.title}</h2>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">{p.intro}</p>
      </div>

      <section className="card p-5">
        <h3 className="mb-4 font-semibold">{p.settings}</h3>
        <form action={savePricingSettings} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input type="hidden" name="lang" value={lang} />
          <div>
            <label className="label">{p.currency}</label>
            <input name="currency" defaultValue={settings.currency} maxLength={3} className="input uppercase" dir="ltr" />
          </div>
          {numberFields.map(([key, step]) => (
            <div key={key}>
              <label className="label">{p[key]}</label>
              <input name={key} type="number" step={step} min={0} defaultValue={settings[key]} className="input" />
            </div>
          ))}
          <div className="flex items-end">
            <button className="btn-primary w-full">{p.save}</button>
          </div>
        </form>
      </section>

      <section className="card p-5">
        <h3 className="font-semibold">{p.plansTitle}</h3>
        <p className="mt-1 text-sm text-slate-600">{p.plansIntro}</p>
        <div className="mt-2">
          {plans.map((pl) => planRow(pl))}
          {planRow()}
        </div>
      </section>

      {SERVICE_CATEGORIES.map((cat) => (
        <section key={cat} className="card p-5">
          <h3 className="mb-2 font-semibold">{p.categories[cat]}</h3>
          {services.filter((s) => s.category === cat).map((s) => row(s))}
        </section>
      ))}

      <section className="card p-5">
        <h3 className="mb-2 font-semibold">{p.addService}</h3>
        {row()}
      </section>
    </div>
  );
}
