import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import Icon from "./Icon";
import OfferShowcase, { type Plan } from "./OfferShowcase";
import Reveal from "./Reveal";

const offer2Icons = ["academic", "code", "doc", "users"];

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
  return (
    <>
      <OfferShowcase lang={lang} d={d} plans={plans} currency={currency} id={id} />

      {/* Offer 2: support on the student's own project, on quotation */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <Reveal>
          <div id="projet" className="grid scroll-mt-28 grid-cols-1 gap-8 rounded-3xl border border-brand-200 dark:border-brand-700 bg-surface p-7 shadow-sm sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="min-w-0">
              <span className="inline-flex rounded-full bg-accent-400 px-3.5 py-1.5 text-xs font-bold text-brand-950">{t.offer2Badge}</span>
              <h2 className="mt-4 text-2xl font-bold text-slate-900">{t.offer2Title}</h2>
              <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">{t.offer2Text}</p>
              <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {t.offer2Items.map((item, i) => (
                  <li key={item} className="flex items-center gap-3 rounded-2xl bg-tint px-4 py-3 font-semibold text-ink">
                    <Icon name={offer2Icons[i] ?? "check"} className="h-5 w-5 shrink-0 text-link-bright" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col items-start gap-1 lg:items-center lg:border-s lg:border-slate-200 lg:ps-10 lg:text-center">
              <p className="text-3xl font-extrabold text-ink" style={{ fontFamily: "var(--font-display)" }}>{t.offer2Price}</p>
              <p className="text-sm text-slate-500">{t.offer2PriceNote}</p>
              <Link href={`/${lang}/academic-support/request`} className="btn-accent mt-5 rounded-full px-6 py-3 text-sm">
                {t.offer2Cta}
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
