import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, localized } from "@/i18n";
import { prisma } from "@/lib/db";
import { skillList } from "@/lib/academic";
import Icon from "@/components/Icon";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[lang]/stage">): Promise<Metadata> {
  const { lang } = await params;
  const a = getDictionary(lang).internships;
  return { title: a.title, description: a.subtitle };
}

export default async function InternshipsPage({ params }: PageProps<"/[lang]/stage">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const a = d.internships;
  const offers = await prisma.internshipOffer.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });

  return (
    <div className="bg-slate-50 pb-20">
      <div className="relative overflow-hidden bg-brand-950 text-white">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="animate-drift pointer-events-none absolute -top-24 end-0 h-80 w-80 rounded-full bg-brand-600/40 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-6 pt-14 pb-28">
          <p className="animate-fade-up text-sm font-semibold text-accent-400">{d.common.brand}</p>
          <h1 className="animate-fade-up mt-3 text-3xl font-extrabold [animation-delay:100ms] sm:text-5xl">{a.title}</h1>
          <p className="animate-fade-up mt-4 max-w-2xl text-lg text-brand-100 [animation-delay:200ms]">{a.subtitle}</p>
        </div>
      </div>
      <div className="relative mx-auto -mt-16 max-w-7xl px-6">
        {offers.length === 0 && <p className="rounded-3xl border border-slate-200 bg-surface p-8 text-center text-slate-600 shadow-sm">{a.empty}</p>}
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {offers.map((o, i) => (
            <li key={o.id} className="animate-fade-up" style={{ animationDelay: `${200 + i * 100}ms` }}>
              <Link
                href={`/${lang}/stage/${o.slug}`}
                className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-surface p-7 shadow-sm transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl hover:shadow-brand-900/10"
              >
                <h2 className="text-xl font-bold break-words text-ink">{localized(o, "title", lang)}</h2>
                <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-slate-600">{localized(o, "description", lang)}</p>
                <ul className="mt-5 mb-6 flex flex-wrap gap-2">
                  {skillList(o.skills).map((s) => <li key={s} dir="auto" className="rounded-full bg-tint px-3 py-1 text-xs font-semibold text-link">{s}</li>)}
                </ul>
                <span className="mt-auto inline-flex items-center gap-2 font-semibold text-link">
                  {a.see}
                  <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
