import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { formatMoney, t as fill, type Dictionary } from "@/i18n";
import { photos } from "@/lib/photos";
import Icon from "./Icon";
import OfferJourney from "./OfferJourney";
import Reveal from "./Reveal";

export type Plan = { id: string; months: number; price: number; highlighted: boolean };

const stepIcons = ["users", "code", "doc", "academic"];

/** PrimeDev's main offer: a real client project with training. */
export default function OfferShowcase({
  lang,
  d,
  plans,
  currency,
  id,
}: {
  lang: Locale;
  d: Dictionary;
  plans: Plan[];
  currency: string;
  id: string;
}) {
  const t = d.plans;
  const money = (n: number) => formatMoney(n, currency, lang);
  // Savings are computed against the shortest plan's monthly price.
  const base = [...plans].sort((a, b) => a.months - b.months)[0];
  const cheapest = Math.min(...plans.map((p) => p.price));

  return (
    <section id={id} className="relative scroll-mt-16 overflow-hidden bg-brand-950 py-24 text-white sm:py-28">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div className="animate-drift pointer-events-none absolute -top-40 -end-20 h-[32rem] w-[32rem] rounded-full bg-brand-600/50 blur-3xl" aria-hidden />
      <div className="animate-drift pointer-events-none absolute start-0 bottom-0 h-96 w-96 rounded-full bg-accent-400/20 blur-3xl [animation-delay:-9s]" aria-hidden />

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2">
          <div>
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full bg-accent-400 px-4 py-1.5 text-xs font-bold text-brand-950">
                <Icon name="bolt" className="h-4 w-4" /> {t.star}
              </span>
            </Reveal>
            <Reveal delay={100}>
              <h2 className="text-shine mt-6 text-4xl leading-[1.12] font-extrabold sm:text-5xl xl:text-6xl">{t.offer1Title}</h2>
            </Reveal>
            <Reveal delay={200}>
              <p className="mt-5 max-w-lg text-lg text-brand-100">{t.offer1Text}</p>
            </Reveal>
            <Reveal delay={300}>
              <div className="mt-9 flex flex-wrap items-center gap-6">
                <a href={`#${id}-plans`} className="btn glow-cta group rounded-full px-8 py-3.5 text-base text-white">
                  <span className="glow-face" aria-hidden />
                  {t.choose}
                </a>
                <p className="text-lg font-bold text-accent-400">{fill(t.fromPrice, { price: money(cheapest) })}</p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={150}>
            <div className="relative mx-auto max-w-lg pb-6 sm:px-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl shadow-black/50 ring-1 ring-white/15">
                <Image src={photos.teamwork} alt={d.photos.hero} fill sizes="(min-width: 1024px) 40vw, 90vw" className="animate-ken-burns object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-950/60 to-transparent" aria-hidden />
              </div>
              {[t.features[2], t.features[3]].map((label, i) => (
                <div
                  key={label}
                  className={`absolute flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-brand-900 shadow-xl ${
                    i === 0 ? "animate-float -top-4 end-2 sm:end-0" : "animate-float-slow start-2 bottom-0 sm:start-0"
                  }`}
                  aria-hidden
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-accent-400 text-brand-950">
                    <Icon name={stepIcons[i + 2]} className="h-4 w-4" />
                  </span>
                  {label}
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* What the student gets, step by step */}
        <OfferJourney features={t.features} icons={stepIcons} />

        {/* Prices by duration */}
        <div id={`${id}-plans`} className={`mt-20 grid scroll-mt-28 grid-cols-1 gap-6 sm:grid-cols-2 ${plans.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          {plans.map((p, i) => {
            const saving = Math.round((base.price / base.months) * p.months - p.price);
            const hl = p.highlighted;
            return (
              <Reveal key={p.id} delay={i * 100} className="h-full">
                <div
                  className={`relative flex h-full flex-col rounded-3xl p-7 transition-transform duration-300 hover:-translate-y-2 ${
                    hl ? "glow-cta" : "bg-white/[0.06] ring-1 ring-white/15 hover:bg-white/10 hover:ring-accent-400/50"
                  }`}
                >
                  {hl && (
                    <>
                      <span className="glow-face" aria-hidden />
                      <span className="absolute -top-3.5 start-1/2 -translate-x-1/2 rounded-full bg-accent-400 px-4 py-1 text-xs font-bold whitespace-nowrap text-brand-950 shadow rtl:translate-x-1/2">
                        {t.popular}
                      </span>
                    </>
                  )}
                  <p className="text-lg font-bold text-accent-400">
                    <span dir="ltr">{p.months}</span> {p.months > 1 ? t.months : t.month}
                  </p>
                  <p className="mt-3 text-4xl font-extrabold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                    <span dir="ltr">{money(p.price)}</span>
                  </p>
                  <p className="mt-1 text-sm text-brand-200">{fill(t.perMonth, { price: money(Math.round(p.price / p.months)) })}</p>
                  <p className="mt-4 h-7 flex-1">
                    {saving > 0 && (
                      <span className="inline-flex rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-bold text-emerald-300">
                        {fill(t.save, { amount: money(saving) })}
                      </span>
                    )}
                  </p>
                  <Link
                    href={`/${lang}/academic-support/request?service=plan:${p.months}`}
                    className={`btn mt-6 rounded-full py-3 ${hl ? "bg-accent-400 text-brand-950 hover:bg-accent-500" : "bg-white text-brand-900 hover:bg-accent-400"}`}
                  >
                    {t.cta}
                  </Link>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
