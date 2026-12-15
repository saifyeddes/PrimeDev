import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { formatMoney, getDictionary, localized } from "@/i18n";
import { ACADEMIC_LEVELS, DOMAINS, PACKAGE_PREFIX, PLAN_PREFIX, PROJECT_SERVICE } from "@/lib/academic";
import { getPublicCatalogue } from "@/lib/catalogue";
import RequestForm from "@/components/RequestForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[lang]/academic-support/request">): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(lang).form.title };
}

export default async function RequestPage({ params, searchParams }: PageProps<"/[lang]/academic-support/request">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const { services, packages, plans, settings } = await getPublicCatalogue();
  const sp = await searchParams;
  const requested = typeof sp.service === "string" ? sp.service : "";
  const requestedType = typeof sp.type === "string" ? sp.type : "";

  const planOptions = plans.map((p) => ({
    value: `${PLAN_PREFIX}${p.months}`,
    duration: `${p.months} ${p.months > 1 ? d.plans.months : d.plans.month}`,
    price: formatMoney(p.price, settings.currency, lang),
  }));
  // Offer 1 when a duration was chosen, offer 2 (own project, on quotation) otherwise.
  const isPlan = planOptions.some((o) => o.value === requested);

  // Offer 2: keep what was picked on the previous page (package, service or document type).
  const pkg = packages.find((p) => `${PACKAGE_PREFIX}${p.key}` === requested);
  const service = services.find((s) => s.key === requested && (s.category === "WRITING" || s.category === "TECHNICAL"));
  const type = services.find((s) => s.key === requestedType && (s.category === "INTERNSHIP" || s.category === "PFE"));
  const picked = pkg ?? service ?? type;

  const offers = [
    ...(planOptions.length > 0 ? [{ label: d.plans.offer1Title, href: `?service=${isPlan ? requested : planOptions[0].value}`, active: isPlan }] : []),
    { label: d.plans.offer2Title, href: "?", active: !isPlan },
  ];

  return (
    <div className="bg-slate-50 pb-20">
      <div className="relative overflow-hidden bg-brand-950 text-white">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="animate-drift pointer-events-none absolute -top-24 end-0 h-80 w-80 rounded-full bg-brand-600/40 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-3xl px-6 pt-14 pb-28">
          <p className="animate-fade-up text-sm font-semibold text-accent-400">{d.common.division}</p>
          <h1 className="animate-fade-up mt-3 text-3xl font-extrabold [animation-delay:100ms] sm:text-4xl">{isPlan ? d.plans.formTitle : d.plans.projectFormTitle}</h1>
          <p className="animate-fade-up mt-4 text-brand-100 [animation-delay:200ms]">{isPlan ? d.plans.formSubtitle : d.plans.projectFormSubtitle}</p>
        </div>
      </div>
      <div className="relative mx-auto -mt-16 max-w-3xl px-6">
        <div className="animate-fade-up [animation-delay:250ms]">
          <nav aria-label={d.plans.offerSwitch} className="mb-6 grid grid-cols-1 gap-2 rounded-3xl border border-slate-200 bg-surface p-2 shadow-sm sm:grid-cols-2">
            {offers.map((o) => (
              <Link
                key={o.label}
                href={`/${lang}/academic-support/request${o.href}`}
                aria-current={o.active ? "page" : undefined}
                scroll={false}
                className={`rounded-2xl px-4 py-3 text-center text-sm font-semibold transition ${o.active ? "bg-brand-800 dark:bg-brand-600 text-white" : "text-slate-600 hover:bg-tint hover:text-ink"}`}
              >
                {o.label}
              </Link>
            ))}
          </nav>
          <RequestForm
            key={isPlan ? requested : "project"}
            lang={lang}
            d={d}
            levels={ACADEMIC_LEVELS.map((k) => ({ value: k, label: d.academicLevels[k] }))}
            domains={DOMAINS.map((k) => ({ value: k, label: d.domains[k] }))}
            plans={isPlan ? planOptions : undefined}
            service={isPlan ? requested : pkg || service ? requested : PROJECT_SERVICE}
            reportType={type?.key}
            requestedLabel={picked ? localized(picked, "name", lang) : undefined}
          />
        </div>
      </div>
    </div>
  );
}
