import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { formatMoney, type Dictionary } from "@/i18n";
import Icon from "./Icon";
import Reveal from "./Reveal";

type Plan = { id: string; months: number; price: number; highlighted: boolean };

/** Monthly support prices (managed in the admin) plus the "report writing on quotation" card. */
export default function PlanPricing({
  lang,
  d,
  plans,
  currency,
  id = "tarifs",
}: {
  lang: Locale;
  d: Dictionary;
  plans: Plan[];
  currency: string;
  id?: string;
}) {
  const t = d.plans;
  const money = (n: number) => formatMoney(n, currency, lang);
  // Savings are computed against the shortest plan's monthly price.
  const base = [...plans].sort((a, b) => a.months - b.months)[0];
  const baseMonthly = base ? base.price / base.months : 0;

  return (
    <section id={id} className="relative scroll-mt-24 overflow-hidden bg-gradient-to-b from-white via-brand-50/60 to-white py-24">
      <div className="pointer-events-none absolute inset-0 [background-image:radial-gradient(circle_at_1px_1px,rgb(30_58_138/0.06)_1px,transparent_0)] [background-size:28px_28px]" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="text-center">
            <span className="inline-flex rounded-full bg-accent-400/20 px-3.5 py-1.5 text-xs font-bold text-brand-900">{t.eyebrow}</span>
            <h2 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">{t.title}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-slate-600">{t.subtitle}</p>
          </div>
        </Reveal>

        <div className={`mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 ${plans.length >= 4 ?"lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          {plans.map((p, i) => {
            const saving = Math.round(baseMonthly * p.months - p.price);
            const hl = p.highlighted;
            return (
              <Reveal key={p.id} delay={i * 100} className="h-full">
                <div
                  className={`relative flex h-full flex-col rounded-3xl p-7 transition duration-300 hover:-translate-y-1.5 ${
                    hl
                      ? "bg-brand-900 text-white shadow-2xl shadow-brand-900/30 ring-2 ring-accent-400 lg:-my-3 lg:py-10"
                      : "border border-slate-200 bg-white shadow-sm hover:shadow-xl hover:shadow-brand-900/10"
                  }`}
                >
                  {hl && (
                    <span className="absolute -top-3.5 start-1/2 -translate-x-1/2 rounded-full bg-accent-400 px-4 py-1 text-xs font-bold whitespace-nowrap text-brand-950 shadow rtl:translate-x-1/2">
                      {t.popular}
                    </span>
                  )}
                  <p className={`text-sm font-semibold ${hl ? "text-accent-400" : "text-brand-700"}`}>
                    <span dir="ltr">{p.months}</span> {p.months > 1 ? t.months : t.month}
                  </p>
                  <p className="mt-3 text-4xl font-extrabold tracking-tight" style={{ fontFamily: "var(--font-display)" }} dir="ltr">
                    {money(p.price)}
                  </p>
                  <p className={`mt-1 text-sm ${hl ? "text-brand-200" : "text-slate-500"}`}>
                    {t.perMonth.replace("{price}", money(Math.round(p.price / p.months)))}
                  </p>
                  <p className="mt-3 h-7">
                    {saving > 0 && (
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${hl ? "bg-accent-400/20 text-accent-400" : "bg-emerald-50 text-emerald-700"}`}>
                        {t.save.replace("{amount}", money(saving))}
                      </span>
                    )}
                  </p>
                  <ul className="mt-5 flex-1 space-y-2.5 text-sm">
                    {t.features.map((f) => (
                      <li key={f} className="flex gap-2">
                        <Icon name="check" className={`mt-0.5 h-4 w-4 shrink-0 ${hl ? "text-accent-400" : "text-emerald-600"}`} />
                        <span className={hl ? "text-brand-100" : "text-slate-600"}>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/${lang}/academic-support/request?service=plan:${p.months}`}
                    className={`mt-7 rounded-full py-3 text-center text-sm ${hl ? "btn-accent shadow-lg shadow-accent-500/25" : "btn-primary"}`}
                  >
                    {t.cta}
                  </Link>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Report writing: on quotation */}
        <Reveal delay={150}>
          <div className="mt-10 flex flex-col items-start gap-6 rounded-3xl border border-dashed border-brand-300 bg-white p-7 sm:flex-row sm:items-center">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-800">
              <Icon name="pen" className="h-7 w-7" />
            </span>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-slate-900">{t.writingTitle}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{t.writingText}</p>
            </div>
            <div className="flex flex-col items-start gap-3 sm:items-end">
              <span className="text-2xl font-extrabold text-brand-900" style={{ fontFamily: "var(--font-display)" }}>{t.writingPrice}</span>
              <Link href={`/${lang}/academic-support/request`} className="btn-ghost rounded-full border border-brand-200 px-5 py-2.5 text-sm">
                {t.writingCta}
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
