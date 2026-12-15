import type { Locale } from "@/i18n/config";
import { t, type Dictionary } from "@/i18n";
import Reveal from "./Reveal";
import ReviewForm from "./ReviewForm";

type Testimonial = { id: string; name: string; detail: string | null; text: string; rating: number };

function Stars({ rating, label }: { rating: number; label: string }) {
  return (
    <span role="img" aria-label={label} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 20 20" className={`h-5 w-5 ${n <= rating ? "text-accent-400" : "text-slate-200"}`} fill="currentColor" aria-hidden>
          <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L1.6 7.7l5.8-.8L10 1.6z" />
        </svg>
      ))}
    </span>
  );
}

const layouts: Record<number, string> = { 1: "max-w-xl", 2: "max-w-4xl md:grid-cols-2" };

/** Student reviews published by the admin. The form to send one is right below. */
export default function Testimonials({ lang, d, items }: { lang: Locale; d: Dictionary; items: Testimonial[] }) {
  const r = d.reviews;
  return (
    <section id="avis" className="scroll-mt-24 overflow-hidden bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="text-center">
            <span className="inline-flex rounded-full bg-accent-400/20 px-3.5 py-1.5 text-xs font-bold text-brand-900">{r.eyebrow}</span>
            <h2 className="mt-4 text-3xl font-bold text-slate-900 sm:text-5xl">{items.length > 0 ? r.title : r.emptyTitle}</h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600">{items.length > 0 ? r.subtitle : r.empty}</p>
          </div>
        </Reveal>

        {items.length > 0 && (
          <ul className={`mx-auto mt-14 grid grid-cols-1 gap-6 ${layouts[items.length] ?? "md:grid-cols-2 lg:grid-cols-3"}`}>
            {items.map((x, i) => (
              <Reveal as="li" key={x.id} delay={(i % 3) * 130} className="h-full">
                <figure className="lift flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                  <Stars rating={x.rating} label={t(r.ratingLabel, { n: x.rating })} />
                  <blockquote className="mt-4 flex-1 leading-relaxed break-words whitespace-pre-line text-slate-700">{x.text}</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-800 font-bold text-white" aria-hidden>
                      {Array.from(x.name)[0]?.toUpperCase()}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-slate-900">{x.name}</span>
                      {x.detail && <span className="block truncate text-sm text-slate-500">{x.detail}</span>}
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </ul>
        )}

        <Reveal delay={120}>
          <div className="mx-auto mt-12 max-w-2xl">
            {items.length > 0 && <h3 className="mb-6 text-center text-2xl font-bold text-slate-900">{r.formTitle}</h3>}
            <ReviewForm lang={lang} d={d} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
