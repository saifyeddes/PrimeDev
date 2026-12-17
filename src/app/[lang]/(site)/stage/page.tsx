import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, localized } from "@/i18n";
import { prisma } from "@/lib/db";
import { commaList, offerContent } from "@/lib/academic";
import { photos } from "@/lib/photos";
import Icon from "@/components/Icon";
import OfferBadge from "@/components/OfferBadge";
import Steps from "@/components/Steps";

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
    <div className="bg-slate-50">
      <div className="relative overflow-hidden bg-brand-950 text-white">
        <Image src={photos.teamwork} alt="" fill preload sizes="100vw" className="animate-ken-burns object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/70 to-brand-950/30" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-6 pt-16 pb-32 sm:pt-24 sm:pb-40">
          <p className="animate-fade-up text-sm font-semibold text-accent-400">{d.common.brand}</p>
          <h1 className="animate-fade-up mt-3 text-4xl font-extrabold [animation-delay:100ms] sm:text-6xl">{a.title}</h1>
          <p className="animate-fade-up mt-5 max-w-2xl text-lg text-brand-100 [animation-delay:200ms] sm:text-xl">{a.subtitle}</p>
        </div>
      </div>
      <div className="relative mx-auto -mt-20 max-w-7xl px-6 sm:-mt-24">
        {offers.length === 0 && <p className="rounded-3xl border border-slate-200 bg-surface p-8 text-center text-slate-600 shadow-sm">{a.empty}</p>}
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {offers.map((o, i) => {
            const { intro, missions } = offerContent(localized(o, "description", lang));
            const href = `/${lang}/stage/${o.slug}`;
            return (
              <li
                key={o.id}
                className="animate-fade-up flex flex-col rounded-3xl border border-slate-200 bg-surface p-7 shadow-lg shadow-brand-900/5 transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl hover:shadow-brand-900/10"
                style={{ animationDelay: `${200 + i * 100}ms` }}
              >
                <OfferBadge slug={o.slug} order={o.sortOrder} />
                <h2 className="mt-5 text-2xl font-bold break-words text-ink">{localized(o, "title", lang)}</h2>
                <Badges info={localized(o, "info", lang)} />
                <p className="mt-3 line-clamp-4 leading-relaxed break-words text-slate-600">{intro}</p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                  {missions.slice(0, 3).map((m) => (
                    <li key={m} className="flex gap-2.5"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /><span className="min-w-0 break-words">{m}</span></li>
                  ))}
                </ul>
                <ul className="mt-5 mb-7 flex flex-wrap gap-2">
                  {commaList(o.skills).map((s) => <li key={s} dir="auto" className="rounded-full bg-tint px-3 py-1 text-xs font-semibold text-link">{s}</li>)}
                </ul>
                <Link
                  href={`${href}#postuler`}
                  aria-label={`${a.apply} : ${localized(o, "title", lang)}`}
                  className="btn-primary group mt-auto w-full rounded-full py-3.5 text-base"
                >
                  {a.apply}
                  <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                </Link>
                <Link href={href} className="mt-3 py-1 text-center text-sm font-semibold text-link hover:underline">{a.see}</Link>
              </li>
            );
          })}
        </ul>
      </div>
      <Steps title={a.stepsTitle} steps={a.steps} />
    </div>
  );
}

function Badges({ info }: { info: string }) {
  const items = commaList(info);
  if (items.length === 0) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {items.map((x) => <li key={x} className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">{x}</li>)}
    </ul>
  );
}
