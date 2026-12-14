import Link from "next/link";
import type { Package } from "@prisma/client";
import type { Locale } from "@/i18n/config";
import { formatMoney, localized, type Dictionary } from "@/i18n";
import Icon from "./Icon";
import Reveal from "./Reveal";

export default function PackageCards({
  lang,
  d,
  packages,
  currency,
}: {
  lang: Locale;
  d: Dictionary;
  packages: Package[];
  currency: string;
}) {
  const a = d.academic;
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {packages.map((p, i) => (
        <Reveal key={p.id} delay={i * 120} className="h-full">
          <article
            className={`group relative flex h-full flex-col rounded-3xl p-7 transition duration-300 hover:-translate-y-1.5 ${
              p.highlighted
                ? "bg-gradient-to-b from-brand-800 to-brand-950 text-white shadow-2xl shadow-brand-900/30"
                : "border border-slate-200 bg-white shadow-sm hover:shadow-xl hover:shadow-brand-900/10"
            }`}
          >
            {p.highlighted && (
              <span className="absolute -top-3 start-7 rounded-full bg-accent-400 px-3 py-1 text-xs font-bold text-brand-950 shadow">
                {a.popular}
              </span>
            )}
            <h3 className="text-2xl font-bold">{localized(p, "name", lang)}</h3>
            <p className={`mt-2 text-sm leading-relaxed ${p.highlighted ? "text-brand-100" : "text-slate-600"}`}>
              {localized(p, "description", lang)}
            </p>
            <p className={`mt-6 text-3xl font-extrabold ${p.highlighted ? "text-white" : "text-brand-800"}`}>
              {p.showPrice && p.price != null ? (
                <>
                  <span className="text-sm font-semibold opacity-70">{a.pricing.from} </span>
                  {formatMoney(p.price, currency, lang)}
                </>
              ) : (
                a.pricing.onQuote
              )}
            </p>
            <ul className={`mt-6 flex-1 space-y-3 text-sm ${p.highlighted ? "text-brand-50" : "text-slate-700"}`}>
              {localized(p, "inclusions", lang)
                .split(/\r?\n/)
                .filter(Boolean)
                .map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${p.highlighted ? "bg-accent-400 text-brand-950" : "bg-emerald-100 text-emerald-700"}`}>
                      <Icon name="check" className="h-3 w-3" />
                    </span>
                    {line}
                  </li>
                ))}
            </ul>
            <Link
              href={`/${lang}/academic-support/request?service=package:${p.key}`}
              className={`mt-8 rounded-full py-3 ${p.highlighted ? "btn-accent" : "btn-primary"}`}
            >
              {a.packageCta}
            </Link>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
