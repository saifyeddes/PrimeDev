import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { prisma } from "@/lib/db";
import { deletePromotion, savePromotion } from "../../actions";

const day = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");

export default async function PromotionsPage({ params }: PageProps<"/[lang]/admin/promotions">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const p = d.admin.promotions;
  const promotions = await prisma.promotion.findMany({ orderBy: { createdAt: "desc" } });

  const row = (x?: (typeof promotions)[number]) => (
    <form key={x?.id ?? "new"} action={savePromotion} className="grid grid-cols-1 items-end gap-2 border-b border-slate-100 py-3 sm:grid-cols-2 xl:grid-cols-12">
      <input type="hidden" name="lang" value={lang} />
      {x && <input type="hidden" name="promotionId" value={x.id} />}
      <div className="xl:col-span-2"><label className="label">{p.code}</label><input name="code" required defaultValue={x?.code} className="input uppercase" dir="ltr" /></div>
      <div className="xl:col-span-3"><label className="label">{p.label}</label><input name="label" defaultValue={x?.label} className="input" /></div>
      <div className="xl:col-span-2">
        <label className="label">{p.type}</label>
        <select name="type" defaultValue={x?.type ?? "PERCENT"} className="input">
          <option value="PERCENT">{p.percent}</option>
          <option value="FIXED">{p.fixed}</option>
        </select>
      </div>
      <div className="xl:col-span-1"><label className="label">{p.value}</label><input name="value" type="number" step="0.01" min={0} required defaultValue={x?.value} className="input" /></div>
      <div className="xl:col-span-1"><label className="label">{p.validFrom}</label><input name="validFrom" type="date" defaultValue={day(x?.validFrom ?? null)} className="input px-1" /></div>
      <div className="xl:col-span-1"><label className="label">{p.validTo}</label><input name="validTo" type="date" defaultValue={day(x?.validTo ?? null)} className="input px-1" /></div>
      <div className="flex items-center gap-2 xl:col-span-2">
        <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="active" defaultChecked={x?.active ?? true} /> {p.active}</label>
        <button className="btn-primary px-3 py-1.5">{x ? p.save : p.add}</button>
        {x && <button formAction={deletePromotion} className="btn-danger px-2 py-1.5" aria-label={p.delete}>×</button>}
      </div>
    </form>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{p.title}</h2>
        <p className="mt-1 text-sm text-slate-600">{p.intro}</p>
      </div>
      <section className="card p-5">
        {promotions.length === 0 && <p className="text-sm text-slate-500">{p.empty}</p>}
        {promotions.map((x) => row(x))}
        <h3 className="mt-6 font-semibold">{p.add}</h3>
        {row()}
      </section>
    </div>
  );
}
