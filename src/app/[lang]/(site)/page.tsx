import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { formatMoney, getDictionary, localized } from "@/i18n";
import { photos } from "@/lib/photos";
import { SERVICE_CATEGORIES } from "@/lib/academic";
import { getPublicCatalogue } from "@/lib/catalogue";
import AcademicHighlight from "@/components/AcademicHighlight";
import CountUp from "@/components/CountUp";
import CtaBand from "@/components/CtaBand";
import Faq from "@/components/Faq";
import HeroCarousel from "@/components/HeroCarousel";
import HeroFinder from "@/components/HeroFinder";
import HeroVisual from "@/components/HeroVisual";
import Icon from "@/components/Icon";
import Marquee from "@/components/Marquee";
import PackageCards from "@/components/PackageCards";
import PhotoGallery from "@/components/PhotoGallery";
import PlanPricing from "@/components/PlanPricing";
import Reveal from "@/components/Reveal";
import Steps from "@/components/Steps";

export const dynamic = "force-dynamic";

const categoryIcons = { INTERNSHIP: "doc", PFE: "academic", WRITING: "pen", TECHNICAL: "code" } as const;

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const L = d.landing;
  const { services, byCategory, packages, plans, settings } = await getPublicCatalogue();

  const finderOptions = [
    ...byCategory.INTERNSHIP.filter((s) => ["internship_technical", "internship_engineering", "internship_summer"].includes(s.key)),
    ...byCategory.PFE.filter((s) => ["pfe_engineering", "pfe_bachelor", "pfe_master", "pfe_computer_science"].includes(s.key)),
  ].map((s) => ({ value: s.key, label: localized(s, "name", lang) }));

  const stats = [
    { value: <CountUp value={services.length} suffix="+" />, label: L.stats.services, icon: "doc" },
    { value: <CountUp value={SERVICE_CATEGORIES.length} />, label: L.stats.categories, icon: "academic" },
    { value: <CountUp value={3} />, label: L.stats.languages, icon: "users" },
    { value: <span dir="ltr">0 {settings.currency}</span>, label: L.stats.free, icon: "tag" },
  ];

  const linkFor = (category: string, key: string) =>
    category === "INTERNSHIP" || category === "PFE"
      ? `/${lang}/academic-support/request?type=${key}`
      : `/${lang}/academic-support/request?service=${key}`;

  const c = d.carousel;
  const cheapest = plans.length ? Math.min(...plans.map((p) => p.price)) : null;
  const slideMeta = [
    { image: photos.cap, alt: d.photos.graduation, href: `/${lang}/academic-support` },
    { image: photos.laptop, alt: d.photos.studying, href: `/${lang}#tarifs` },
    { image: photos.teamwork, alt: d.photos.hero, href: `/${lang}/academic-support/request?service=writing_defense` },
    { image: photos.student, alt: d.photos.studying, href: `/${lang}/academic-support/request` },
  ];
  const slides = c.slides
    .map((s, i) => ({
      ...slideMeta[i],
      ...s,
      title: s.title.replace("{price}", cheapest != null ? formatMoney(cheapest, settings.currency, lang) : ""),
    }))
    // Hide the pricing slide when no plan is active.
    .filter((_, i) => i !== 1 || cheapest != null);

  return (
    <>
      <HeroCarousel slides={slides} labels={c} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white">
        <div className="pointer-events-none absolute inset-0 [background-image:radial-gradient(circle_at_1px_1px,rgb(30_58_138/0.08)_1px,transparent_0)] [background-size:28px_28px]" aria-hidden />
        <div className="relative mx-auto grid grid-cols-1 max-w-7xl items-center gap-14 px-6 pt-14 pb-20 lg:grid-cols-2 lg:pt-20 lg:pb-28">
          <div>
            <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3.5 py-1.5 text-xs font-bold text-brand-800 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-500" />
              </span>
              {L.heroEyebrow}
            </span>
            <h1 className="animate-fade-up mt-6 text-[2rem] leading-[1.12] font-extrabold text-slate-900 min-[400px]:text-4xl [animation-delay:100ms] sm:text-5xl lg:text-[2.9rem] xl:text-[3.1rem]">
              {L.heroTitle}
            </h1>
            <p className="animate-fade-up mt-6 max-w-xl text-lg leading-relaxed text-slate-600 [animation-delay:200ms]">{L.heroSubtitle}</p>
            <div className="animate-fade-up mt-8 [animation-delay:300ms]">
              <HeroFinder lang={lang} title={L.finderTitle} hint={L.finderHint} cta={L.finderCta} options={finderOptions} />
            </div>
          </div>
          <div className="animate-fade-up [animation-delay:250ms]">
            <HeroVisual d={d} />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative z-10 mx-auto -mt-10 max-w-6xl px-6">
        <div className="grid grid-cols-2 divide-slate-100 rounded-3xl border border-slate-200 bg-white shadow-xl shadow-brand-900/5 md:grid-cols-4 md:divide-x rtl:md:divide-x-reverse">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 100} className="flex min-w-0 flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-6">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-800">
                <Icon name={s.icon} className="h-6 w-6" />
              </span>
              <div>
                <p className="text-2xl font-extrabold text-slate-900" style={{ fontFamily: "var(--font-display)" }}>{s.value}</p>
                <p className="text-xs leading-snug text-slate-500">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {plans.length > 0 && <PlanPricing lang={lang} d={d} plans={plans} currency={settings.currency} />}

      {/* Domains panel */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <Reveal>
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">{L.domainsTitle}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-slate-600">{L.domainsSubtitle}</p>
          </div>
        </Reveal>
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {SERVICE_CATEGORIES.map((cat, i) => (
            <Reveal key={cat} delay={i * 100} className="h-full">
              <div className={`h-full rounded-3xl p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl ${i === 0 || i === 3 ? "bg-brand-900 text-white hover:shadow-brand-900/30" : "border border-slate-200 bg-white hover:shadow-brand-900/10"}`}>
                <div className="flex items-center gap-3">
                  <span className={`grid h-11 w-11 place-items-center rounded-xl ${i === 0 || i === 3 ? "bg-white/10 text-accent-400" : "bg-brand-50 text-brand-800"}`}>
                    <Icon name={categoryIcons[cat]} className="h-6 w-6" />
                  </span>
                  <h3 className="text-xl font-bold">{d.academic.categories[cat].title}</h3>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {byCategory[cat].slice(0, 7).map((s) => (
                    <Link
                      key={s.key}
                      href={linkFor(cat, s.key)}
                      className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                        i === 0 || i === 3
                          ? "bg-white/10 text-white ring-1 ring-white/15 hover:bg-white hover:text-brand-900"
                          : "bg-slate-50 text-slate-700 ring-1 ring-slate-200 hover:bg-brand-800 hover:text-white hover:ring-brand-800"
                      }`}
                    >
                      {localized(s, "name", lang)}
                    </Link>
                  ))}
                </div>
                <Link href={`/${lang}/academic-support#${cat.toLowerCase()}`} className={`link-underline mt-6 inline-block text-sm font-semibold ${i === 0 || i === 3 ? "text-accent-400" : "text-brand-700"}`}>
                  {L.allServices} →
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Marquee items={[...byCategory.WRITING, ...byCategory.TECHNICAL].map((s) => localized(s, "name", lang))} />

      <PhotoGallery d={d} />

      <AcademicHighlight lang={lang} d={d} />

      {/* Packages */}
      <section id="packages" className="mx-auto max-w-7xl px-6 py-24">
        <Reveal>
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">{L.packagesTitle}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-slate-600">{L.packagesSubtitle}</p>
          </div>
        </Reveal>
        <div className="mt-14">
          <PackageCards lang={lang} d={d} packages={packages} currency={settings.currency} />
        </div>
      </section>

      <Steps title={d.academic.stepsTitle} steps={d.academic.steps} />
      <Faq title={L.faqTitle} items={L.faq} />
      <CtaBand
        href={`/${lang}/academic-support/request`}
        title={d.academic.ctaTitle}
        text={d.academic.ctaText}
        cta={d.academic.heroCta}
      />
    </>
  );
}

