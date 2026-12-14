import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { formatMoney, getDictionary, localized, type Dictionary } from "@/i18n";
import { SERVICE_CATEGORIES } from "@/lib/academic";
import { getPublicCatalogue } from "@/lib/catalogue";
import Icon from "@/components/Icon";
import CtaBand from "@/components/CtaBand";
import Faq from "@/components/Faq";
import Image from "next/image";
import PackageCards from "@/components/PackageCards";
import PlanPricing from "@/components/PlanPricing";
import { photos } from "@/lib/photos";
import Reveal from "@/components/Reveal";
import Steps from "@/components/Steps";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[lang]/academic-support">): Promise<Metadata> {
  const { lang } = await params;
  const d = getDictionary(lang);
  return { title: d.meta.academicTitle, description: d.meta.academicDescription };
}

const categoryIcons = { INTERNSHIP: "doc", PFE: "academic", WRITING: "pen", TECHNICAL: "code" } as const;

function priceLabel(
  item: { pricingUnit: string; price: number | null },
  currency: string,
  lang: Locale,
  d: Dictionary,
): string | null {
  if (item.pricingUnit === "ON_QUOTE" || item.price == null) return null;
  const money = formatMoney(item.price, currency, lang);
  return item.pricingUnit === "PER_PAGE"
    ? `${d.academic.pricing.from} ${money} ${d.academic.pricing.perPage}`
    : `${d.academic.pricing.from} ${money}`;
}

export default async function AcademicSupportPage({ params }: PageProps<"/[lang]/academic-support">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const a = d.academic;
  const { byCategory, packages, plans, settings } = await getPublicCatalogue();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-950 text-white">
        <Image src={photos.defense} alt="" fill preload sizes="100vw" className="animate-ken-burns object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-950 via-brand-950/85 to-brand-950/40 rtl:bg-gradient-to-l" aria-hidden />
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="animate-drift pointer-events-none absolute -top-32 end-0 h-[30rem] w-[30rem] rounded-full bg-brand-600/40 blur-3xl" aria-hidden />
        <div className="animate-drift pointer-events-none absolute -bottom-40 start-10 h-80 w-80 rounded-full bg-accent-400/20 blur-3xl [animation-delay:-8s]" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-6 py-20 sm:py-28">
          <span className="animate-fade-up inline-flex items-center gap-2 rounded-full bg-accent-400 px-3.5 py-1.5 text-xs font-bold text-brand-950">
            <Icon name="tag" className="h-4 w-4" /> {a.heroBadge}
          </span>
          <h1 className="animate-fade-up mt-6 text-[2rem] font-extrabold [animation-delay:100ms] min-[400px]:text-4xl sm:text-6xl" dir="ltr" style={{ textAlign: "start" }}>
            {a.heroTitle}
          </h1>
          <p className="animate-fade-up mt-6 max-w-3xl text-lg leading-relaxed text-brand-100 [animation-delay:200ms]">{a.heroSubtitle}</p>
          <div className="animate-fade-up mt-10 flex flex-wrap gap-3 [animation-delay:300ms]">
            <Link href={`/${lang}/academic-support/request`} className="btn-accent group rounded-full px-7 py-3.5 text-base shadow-lg shadow-accent-500/25">
              {a.heroCta}
              <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </Link>
            <a href="#packages" className="btn rounded-full border border-white/30 px-7 py-3.5 text-base text-white hover:bg-white/10">{a.heroSecondary}</a>
          </div>
          <nav className="animate-fade-up mt-14 flex flex-wrap gap-2 [animation-delay:400ms]">
            {SERVICE_CATEGORIES.map((cat) => (
              <a key={cat} href={`#${cat.toLowerCase()}`} className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white ring-1 ring-white/15 transition hover:bg-white hover:text-brand-900">
                {a.categories[cat].title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* Academic integrity */}
      <section className="relative z-10 mx-auto -mt-8 max-w-6xl px-6">
        <Reveal>
          <div className="flex gap-4 rounded-3xl border border-emerald-200 bg-white p-6 shadow-xl shadow-emerald-900/5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-100 text-emerald-700">
              <Icon name="shield" className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-emerald-900">{a.integrityTitle}</h2>
              <p className="mt-1 text-sm leading-relaxed text-emerald-800">{a.integrityText}</p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Services */}
      <section className="mx-auto grid grid-cols-1 max-w-7xl gap-6 px-6 py-24 md:grid-cols-2">
        {SERVICE_CATEGORIES.map((cat, i) => (
          <Reveal key={cat} delay={(i % 2) * 120} className="h-full">
            <article id={cat.toLowerCase()} className="h-full scroll-mt-28 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-900/10">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-700 to-brand-950 text-white shadow-md shadow-brand-900/20">
                  <Icon name={categoryIcons[cat]} className="h-6 w-6" />
                </span>
                <h2 className="text-xl font-bold text-slate-900">{a.categories[cat].title}</h2>
              </div>
              <p className="mt-4 text-sm text-slate-600">{a.categories[cat].intro}</p>
              <ul className="mt-5 divide-y divide-slate-100">
                {byCategory[cat].map((item) => {
                  const price = priceLabel(item, settings.currency, lang, d);
                  return (
                    <li key={item.id} className="group flex items-start justify-between gap-3 py-2.5 text-sm">
                      <span className="flex items-start gap-2.5 text-slate-700 transition group-hover:text-brand-800">
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                          <Icon name="check" className="h-3 w-3" />
                        </span>
                        {localized(item, "name", lang)}
                      </span>
                      {price && <span className="shrink-0 rounded-full bg-accent-400/15 px-2 py-0.5 text-xs font-semibold text-brand-900">{price}</span>}
                    </li>
                  );
                })}
              </ul>
            </article>
          </Reveal>
        ))}
      </section>

      {/* Packages */}
      {plans.length > 0 && <PlanPricing lang={lang} d={d} plans={plans} currency={settings.currency} />}

      <section id="packages" className="scroll-mt-24 bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <div className="text-center">
              <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">{a.packagesTitle}</h2>
              <p className="mx-auto mt-3 max-w-2xl text-slate-600">{a.packagesSubtitle}</p>
            </div>
          </Reveal>
          <div className="mt-14">
            <PackageCards lang={lang} d={d} packages={packages} currency={settings.currency} />
          </div>
          <Reveal>
            <p className="mx-auto mt-10 max-w-3xl text-center text-sm text-slate-500">{a.pricing.note}</p>
          </Reveal>
        </div>
      </section>

      <Steps title={a.stepsTitle} steps={a.steps} />
      <Faq title={d.landing.faqTitle} items={d.landing.faq} />
      <CtaBand href={`/${lang}/academic-support/request`} title={a.ctaTitle} text={a.ctaText} cta={a.heroCta} />
    </>
  );
}
