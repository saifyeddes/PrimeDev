import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import ReviewForm from "@/components/ReviewForm";

export async function generateMetadata({ params }: PageProps<"/[lang]/avis">): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(lang).reviews.formTitle };
}

export default async function ReviewPage({ params }: PageProps<"/[lang]/avis">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  return (
    <div className="bg-slate-50 px-6 py-16 sm:py-20">
      <div className="mx-auto max-w-2xl">
        <h1 className="animate-fade-up text-3xl font-extrabold sm:text-4xl">{d.reviews.formTitle}</h1>
        <p className="animate-fade-up mt-3 mb-8 text-slate-600 [animation-delay:100ms]">{d.reviews.formText}</p>
        <ReviewForm lang={lang} d={d} />
      </div>
    </div>
  );
}
