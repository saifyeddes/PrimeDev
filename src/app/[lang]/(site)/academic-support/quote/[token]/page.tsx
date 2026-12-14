import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { formatDate, formatMoney, getDictionary } from "@/i18n";
import { prisma } from "@/lib/db";
import { respondToQuote } from "./actions";

export const dynamic = "force-dynamic";

export const metadata = { robots: { index: false } };

export default async function QuotePage({ params }: PageProps<"/[lang]/academic-support/quote/[token]">) {
  const { lang, token } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const q = d.quote;
  const quote = await prisma.quotation.findUnique({ where: { token }, include: { request: true } });

  if (!quote || quote.status === "DRAFT") {
    return <p className="mx-auto max-w-xl px-4 py-24 text-center text-slate-600">{q.notFound}</p>;
  }
  const expired = quote.status === "SENT" && quote.validUntil != null && quote.validUntil < new Date();
  const money = (n: number) => formatMoney(n, quote.currency, lang);

  const rows: [string, string][] = [
    [q.number, quote.number],
    [q.reference, quote.request.reference],
    [q.service, quote.title],
  ];
  if (quote.pageCount) rows.push([q.pages, String(quote.pageCount)]);
  if (quote.discount > 0) {
    rows.push([q.subtotal, money(quote.subtotal)]);
    rows.push([q.discount, `− ${money(quote.discount)}`]);
  }
  if (quote.validUntil) rows.push([q.validUntil, formatDate(quote.validUntil, lang)]);

  return (
    <div className="bg-slate-50">
      <div className="mx-auto max-w-2xl px-4 py-16">
        <p className="text-sm font-semibold text-brand-700">{d.common.division}</p>
        <h1 className="mt-2 text-3xl font-bold">{q.title}</h1>
        <div className="card mt-8 overflow-hidden">
          <dl className="divide-y divide-slate-100">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-6 py-3 text-sm">
                <dt className="text-slate-500">{k}</dt>
                <dd className="text-end font-medium">{v}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 bg-brand-50 px-6 py-4">
              <dt className="font-semibold">{q.total}</dt>
              <dd className="text-xl font-bold text-brand-800">{money(quote.total)}</dd>
            </div>
          </dl>
        </div>
        {quote.message && (
          <div className="card mt-6 p-6">
            <h2 className="text-sm font-semibold text-slate-500">{q.message}</h2>
            <p className="mt-2 text-sm whitespace-pre-line">{quote.message}</p>
          </div>
        )}
        <div className="mt-8">
          {quote.status === "ACCEPTED" && <p className="rounded-lg bg-emerald-50 p-4 text-emerald-800">{q.accepted}</p>}
          {quote.status === "DECLINED" && <p className="rounded-lg bg-slate-100 p-4 text-slate-700">{q.declined}</p>}
          {expired && <p className="rounded-lg bg-amber-50 p-4 text-amber-800">{q.expired}</p>}
          {quote.status === "SENT" && !expired && (
            <form action={respondToQuote} className="flex flex-wrap gap-3">
              <input type="hidden" name="token" value={token} />
              <input type="hidden" name="lang" value={lang} />
              <button name="decision" value="ACCEPTED" className="btn-primary px-6 py-3">{q.accept}</button>
              <button name="decision" value="DECLINED" className="btn-ghost px-6 py-3">{q.decline}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
