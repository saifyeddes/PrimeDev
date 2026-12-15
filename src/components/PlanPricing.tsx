import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { formatMoney, type Dictionary } from "@/i18n";
import Icon from "./Icon";
import Reveal from "./Reveal";

const offer2Icons = ["academic", "code", "doc", "users"];

type Plan = { id: string; months: number; price: number; highlighted: boolean };

/** The two offers: real client project + training (prices managed in the admin), and support on quotation. */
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

        {/* Offer 1: real client project + training */}
        <Reveal>
          <div className="mt-14 text-center">
            <span className="inline-flex rounded-full bg-brand-800 px-3.5 py-1.5 text-xs font-bold text-white">{t.offer1Badge}</span>
            <h3 className="mt-4 text-2xl font-bold text-slate-900">{t.offer1Title}</h3>
            <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-slate-600">{t.offer1Text}</p>
          </div>
        </Reveal>

        <div className={`mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 ${plans.length >= 4 ?"lg:grid-cols-4" : "lg:grid-cols-3"}`}>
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

        {/* Offer 2: support on the student's own project, on quotation */}
        <Reveal delay={150}>
          <div id="projet" className="mt-16 grid scroll-mt-28 grid-cols-1 gap-8 rounded-3xl border border-brand-200 bg-white p-7 shadow-sm sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="min-w-0">
              <span className="inline-flex rounded-full bg-accent-400 px-3.5 py-1.5 text-xs font-bold text-brand-950">{t.offer2Badge}</span>
              <h3 className="mt-4 text-2xl font-bold text-slate-900">{t.offer2Title}</h3>
              <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">{t.offer2Text}</p>
              <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {t.offer2Items.map((item, i) => (
                  <li key={item} className="flex items-center gap-3 rounded-2xl bg-brand-50 px-4 py-3 font-semibold text-brand-900">
                    <Icon name={offer2Icons[i] ?? "check"} className="h-5 w-5 shrink-0 text-brand-700" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col items-start gap-1 lg:items-center lg:border-s lg:border-slate-200 lg:ps-10 lg:text-center">
              <p className="text-3xl font-extrabold text-brand-900" style={{ fontFamily: "var(--font-display)" }}>{t.offer2Price}</p>
              <p className="text-sm text-slate-500">{t.offer2PriceNote}</p>
              <Link href={`/${lang}/academic-support/request`} className="btn-accent mt-5 rounded-full px-6 py-3 text-sm">
                {t.offer2Cta}
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
