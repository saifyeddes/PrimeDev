import Reveal from "./Reveal";

export default function Steps({ title, steps }: { title: string; steps: { title: string; text: string }[] }) {
  return (
    <section className="bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <h2 className="text-center text-3xl font-bold text-slate-900 sm:text-4xl">{title}</h2>
        </Reveal>
        <ol className={`relative mt-14 grid grid-cols-1 gap-8 ${steps.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4"}`}>
          <div className="absolute top-7 right-[12%] left-[12%] hidden h-0.5 bg-gradient-to-r from-brand-200 via-brand-400 to-brand-200 md:block" aria-hidden />
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 140} className="relative text-center">
              <span className="relative mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-800 dark:bg-brand-600 text-lg font-bold text-white shadow-lg shadow-brand-800/30 ring-8 ring-slate-50">
                {i + 1}
              </span>
              <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-600">{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
