import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, localized } from "@/i18n";
import { prisma } from "@/lib/db";
import { commaList, offerContent } from "@/lib/academic";
import Icon from "@/components/Icon";
import OfferBadge from "@/components/OfferBadge";
import ApplicationForm from "@/components/ApplicationForm";

export const dynamic = "force-dynamic";

const findOffer = (slug: string) => prisma.internshipOffer.findFirst({ where: { slug, active: true } });

export async function generateMetadata({ params }: PageProps<"/[lang]/stage/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const offer = await findOffer(slug);
  if (!offer || !isLocale(lang)) return {};
  return { title: localized(offer, "title", lang), description: offerContent(localized(offer, "description", lang)).intro.slice(0, 160) };
}

export default async function InternshipPage({ params }: PageProps<"/[lang]/stage/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const offer = await findOffer(slug);
  if (!offer) notFound();
  const d = getDictionary(lang);
  const a = d.internships;
  const { intro, missions } = offerContent(localized(offer, "description", lang));
  const skills = commaList(offer.skills);
  const info = commaList(localized(offer, "info", lang));

  return (
    <div className="bg-slate-50 pb-20">
      <div className="relative overflow-hidden bg-brand-950 text-white">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="animate-drift pointer-events-none absolute -top-24 end-0 h-80 w-80 rounded-full bg-brand-600/40 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-6 pt-8 pb-28">
          <Link href={`/${lang}/stage`} className="inline-flex items-center gap-2 text-sm font-semibold text-brand-100 hover:text-white">
            <Icon name="arrow" className="h-4 w-4 rotate-180 rtl:rotate-0" />
            {a.back}
          </Link>
          <div className="animate-fade-up mt-6 flex items-center gap-4">
            <OfferBadge slug={offer.slug} order={offer.sortOrder} />
            <h1 className="min-w-0 text-3xl font-extrabold break-words sm:text-5xl">{localized(offer, "title", lang)}</h1>
          </div>
          {info.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2">
              {info.map((x) => <li key={x} className="rounded-full bg-white/15 px-3 py-1 text-sm font-semibold">{x}</li>)}
            </ul>
          )}
          <a href="#postuler" className="btn-accent mt-6 rounded-full px-8 py-3 text-base lg:hidden">{a.apply}</a>
        </div>
      </div>
      <div className="relative mx-auto -mt-16 grid max-w-6xl grid-cols-1 items-start gap-6 px-6 lg:grid-cols-2">
        <section className="animate-fade-up rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm sm:p-8">
          <p className="text-lg leading-relaxed break-words whitespace-pre-line text-slate-700">{intro}</p>
          {missions.length > 0 && (
            <>
              <h2 className="mt-7 text-lg font-bold text-ink">{a.missions}</h2>
              <ul className="mt-4 space-y-3 text-slate-700">
                {missions.map((m) => (
                  <li key={m} className="flex gap-3">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Icon name="check" className="h-3.5 w-3.5" /></span>
                    <span className="min-w-0 break-words">{m}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {skills.length > 0 && (
            <>
              <h2 className="mt-7 text-lg font-bold text-ink">{a.skills}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {skills.map((s) => <li key={s} dir="auto" className="rounded-full bg-tint px-3 py-1 text-sm font-semibold text-link">{s}</li>)}
              </ul>
            </>
          )}
        </section>
        <div id="postuler" className="scroll-mt-24">
          <ApplicationForm lang={lang} d={d} offer={offer.slug} />
        </div>
      </div>
    </div>
  );
}
