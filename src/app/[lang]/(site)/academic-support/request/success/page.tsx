import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import Icon from "@/components/Icon";

export default async function SuccessPage({ params, searchParams }: PageProps<"/[lang]/academic-support/request/success">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const sp = await searchParams;
  const ref = typeof sp.ref === "string" && /^PDA-[0-9]{6}-[A-Z0-9]{5}$/.test(sp.ref) ? sp.ref : null;
  return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <span className="animate-fade-up mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-100 text-emerald-700 ring-8 ring-emerald-50">
        <Icon name="check" className="h-8 w-8" />
      </span>
      <h1 className="mt-6 text-3xl font-bold">{d.form.success.title}</h1>
      <p className="mt-4 text-lg text-slate-700">{sp.offer === "client" ? d.plans.confirmationNext : d.form.success.text}</p>
      {ref && (
        <div className="animate-fade-up mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-brand-900/5 [animation-delay:200ms]">
          <p className="text-sm text-slate-500">{d.form.success.reference}</p>
          <p className="mt-1 text-2xl font-bold tracking-wider text-brand-800" dir="ltr">{ref}</p>
        </div>
      )}
      <p className="mt-6 text-sm text-slate-600">{d.form.success.next}</p>
      <Link href={`/${lang}`} className="btn-primary mt-8 rounded-full px-6">{d.common.backHome}</Link>
    </div>
  );
}
