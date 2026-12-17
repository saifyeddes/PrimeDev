import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, localized } from "@/i18n";
import { prisma } from "@/lib/db";
import { ACADEMIC_LEVELS, skillList } from "@/lib/academic";
import Icon from "@/components/Icon";
import ApplicationForm from "@/components/ApplicationForm";

export const dynamic = "force-dynamic";

const findOffer = (slug: string) => prisma.internshipOffer.findFirst({ where: { slug, active: true } });

export async function generateMetadata({ params }: PageProps<"/[lang]/stage/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const offer = await findOffer(slug);
  if (!offer || !isLocale(lang)) return {};
  return { title: localized(offer, "title", lang), description: localized(offer, "description", lang).slice(0, 160) };
}

export default async function InternshipPage({ params }: PageProps<"/[lang]/stage/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const offer = await findOffer(slug);
  if (!offer) notFound();
  const d = getDictionary(lang);
  const a = d.internships;
  const skills = skillList(offer.skills);

  return (
    <div className="bg-slate-50 pb-20">
      <div className="relative overflow-hidden bg-brand-950 text-white">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="relative mx-auto max-w-3xl px-6 pt-10 pb-28">
          <Link href={`/${lang}/stage`} className="inline-flex items-center gap-2 text-sm font-semibold text-brand-100 hover:text-white">
            <Icon name="arrow" className="h-4 w-4 rotate-180 rtl:rotate-0" />
            {a.back}
          </Link>
          <h1 className="animate-fade-up mt-6 text-3xl font-extrabold break-words sm:text-4xl">{localized(offer, "title", lang)}</h1>
        </div>
      </div>
      <div className="relative mx-auto -mt-16 max-w-3xl space-y-6 px-6">
        <section className="animate-fade-up rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm sm:p-8">
          <p className="leading-relaxed break-words whitespace-pre-line text-slate-700">{localized(offer, "description", lang)}</p>
          {skills.length > 0 && (
            <>
              <h2 className="mt-7 font-bold text-ink">{a.skills}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {skills.map((s) => <li key={s} dir="auto" className="rounded-full bg-tint px-3 py-1 text-sm font-semibold text-link">{s}</li>)}
              </ul>
            </>
          )}
        </section>
        <ApplicationForm lang={lang} d={d} offer={offer.slug} levels={ACADEMIC_LEVELS.map((k) => ({ value: k, label: d.academicLevels[k] }))} />
      </div>
    </div>
  );
}
