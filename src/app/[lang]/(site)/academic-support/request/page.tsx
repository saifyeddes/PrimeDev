import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n/config";
import { formatMoney, getDictionary, localized } from "@/i18n";
import { ACADEMIC_LEVELS, DOMAINS, PACKAGE_PREFIX, PLAN_PREFIX } from "@/lib/academic";
import { planLabel } from "@/lib/labels";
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
  const { byCategory, packages, plans, settings } = await getPublicCatalogue();
  const sp = await searchParams;
  const requested = typeof sp.service === "string" ? sp.service : undefined;
  const requestedType = typeof sp.type === "string" ? sp.type : undefined;
  const reportKeys = new Set([...byCategory.INTERNSHIP, ...byCategory.PFE].map((s) => s.key));

  const packageOptions = packages.map((p) => ({ value: `${PACKAGE_PREFIX}${p.key}`, label: localized(p, "name", lang) }));
  const planOptions = plans.map((p) => ({
    value: `${PLAN_PREFIX}${p.months}`,
    label: `${planLabel(d, p.months)} · ${formatMoney(p.price, settings.currency, lang)}`,
  }));
  const serviceOptions = [...byCategory.WRITING, ...byCategory.TECHNICAL].map((s) => ({
    value: s.key,
    label: localized(s, "name", lang),
  }));
  const allowed = new Set([...planOptions, ...packageOptions, ...serviceOptions].map((o) => o.value));

  const isPlan = requested?.startsWith(PLAN_PREFIX) && allowed.has(requested);

  return (
    <div className="bg-slate-50 pb-20">
      <div className="relative overflow-hidden bg-brand-950 text-white">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="animate-drift pointer-events-none absolute -top-24 end-0 h-80 w-80 rounded-full bg-brand-600/40 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-3xl px-6 pt-14 pb-28">
          <p className="animate-fade-up text-sm font-semibold text-accent-400">{d.common.division}</p>
          <h1 className="animate-fade-up mt-3 text-3xl font-extrabold [animation-delay:100ms] sm:text-4xl">{isPlan ? d.plans.formTitle : d.form.title}</h1>
          <p className="animate-fade-up mt-4 text-brand-100 [animation-delay:200ms]">{isPlan ? d.plans.formSubtitle : d.form.subtitle}</p>
        </div>
      </div>
      <div className="relative mx-auto -mt-16 max-w-3xl px-6">
        <div className="animate-fade-up [animation-delay:250ms]">
          <RequestForm
            lang={lang}
            d={d}
            reportTypes={[
              { group: d.academic.categories.INTERNSHIP.title, options: byCategory.INTERNSHIP.map((s) => ({ value: s.key, label: localized(s, "name", lang) })) },
              { group: d.academic.categories.PFE.title, options: byCategory.PFE.map((s) => ({ value: s.key, label: localized(s, "name", lang) })) },
            ]}
            services={serviceOptions}
            packages={packageOptions}
            plans={planOptions}
            levels={ACADEMIC_LEVELS.map((k) => ({ value: k, label: d.academicLevels[k] }))}
            domains={DOMAINS.map((k) => ({ value: k, label: d.domains[k] }))}
            languages={locales.map((k) => ({ value: k, label: d.documentLanguages[k] }))}
            defaultService={requested && allowed.has(requested) ? requested : undefined}
            defaultReportType={requestedType && reportKeys.has(requestedType) ? requestedType : undefined}
          />
        </div>
      </div>
    </div>
  );
}
