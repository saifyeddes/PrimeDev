import Reveal from "./Reveal";

export default function Faq({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  return (
    <section className="mx-auto max-w-4xl px-6 py-24">
      <Reveal>
        <h2 className="text-center text-3xl font-bold text-slate-900 sm:text-4xl">{title}</h2>
      </Reveal>
      <div className="mt-12 space-y-3">
        {items.map((item, i) => (
          <Reveal key={item.q} delay={i * 70}>
            <details className="faq group rounded-2xl border border-slate-200 bg-white px-6 shadow-sm transition hover:border-brand-200 open:shadow-md">
              <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 text-start text-base font-semibold text-slate-900">
                {item.q}
                <span className="faq-icon grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-xl leading-none text-brand-800 transition-transform duration-300">
                  +
                </span>
              </summary>
              <p className="faq-body pb-5 text-sm leading-relaxed text-slate-600">{item.a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
