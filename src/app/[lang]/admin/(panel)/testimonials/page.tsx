import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { formatDate, getDictionary } from "@/i18n";
import { prisma } from "@/lib/db";
import { deleteTestimonial, saveTestimonial } from "../../actions";

export default async function TestimonialsPage({ params }: PageProps<"/[lang]/admin/testimonials">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const a = d.admin.testimonials;
  const r = d.reviews;
  // Reviews waiting for approval come first.
  const items = await prisma.testimonial.findMany({
    include: { request: { select: { reference: true, fullName: true } } },
    orderBy: [{ published: "asc" }, { createdAt: "desc" }],
  });

  const row = (x?: (typeof items)[number]) => (
    <form key={x ? `${x.id}-${x.published}` : `new-${items.length}`} action={saveTestimonial} className="card space-y-3 p-5">
      <input type="hidden" name="lang" value={lang} />
      {x && <input type="hidden" name="testimonialId" value={x.id} />}
      {x && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className={`rounded-full px-2.5 py-0.5 font-semibold ${x.published ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
            {x.published ? a.published : a.pending}
          </span>
          <span className="text-slate-500">{x.request ? `${x.request.reference} · ${x.request.fullName}` : formatDate(x.createdAt, lang, true)}</span>
        </div>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="label">{r.name}<input name="name" maxLength={60} placeholder={r.anonymous} defaultValue={x?.name ?? ""} className="input mt-1" /></label>
        <label className="label">{r.detail}<input name="detail" maxLength={80} defaultValue={x?.detail ?? ""} className="input mt-1" /></label>
        <label className="label">
          {r.rating}
          <select name="rating" required defaultValue={x?.rating ?? ""} className="input mt-1">
            <option value="" disabled>{d.form.select}</option>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
          </select>
        </label>
      </div>
      <label className="label">{r.text}<textarea name="text" required maxLength={600} rows={3} defaultValue={x?.text} className="input mt-1" /></label>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={x?.published ?? false} /> {a.show}</label>
        <button className="btn-primary">{x ? a.save : a.add}</button>
        {x && <button formAction={deleteTestimonial} formNoValidate className="btn-danger">{a.delete}</button>}
      </div>
    </form>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{a.title}</h2>
        <p className="mt-1 text-sm text-slate-600">{a.intro}</p>
      </div>
      {items.length === 0 && <p className="text-sm text-slate-500">{a.empty}</p>}
      {items.map((x) => row(x))}
      <h3 className="font-semibold">{a.add}</h3>
      {row()}
    </div>
  );
}
