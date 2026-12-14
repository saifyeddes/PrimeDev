import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import Icon from "./Icon";
import Reveal from "./Reveal";

const icons = ["users", "tag", "user", "lock", "academic", "bolt"];

/** Homepage section promoting PrimeDev Academic Support. */
export default function AcademicHighlight({ lang, d }: { lang: Locale; d: Dictionary }) {
  const a = d.home.academic;
  return (
    <section id="academic-support" className="relative overflow-hidden bg-brand-950 py-24 text-white">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div className="animate-drift pointer-events-none absolute -top-40 end-0 h-[28rem] w-[28rem] rounded-full bg-brand-600/40 blur-3xl" aria-hidden />
      <div className="animate-drift pointer-events-none absolute -bottom-40 start-0 h-96 w-96 rounded-full bg-accent-400/15 blur-3xl [animation-delay:-9s]" aria-hidden />
      <div className="relative mx-auto grid grid-cols-1 max-w-7xl gap-14 px-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Reveal>
            <span className="inline-flex rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-accent-400 ring-1 ring-white/20">
              {a.badge}
            </span>
          </Reveal>
          <Reveal delay={100}>
            <h2 className="mt-6 text-3xl leading-tight font-bold sm:text-[2.6rem]">{a.title}</h2>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-5 text-lg leading-relaxed text-brand-100">{a.subtitle}</p>
          </Reveal>
          <Reveal delay={300}>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent-400/15 px-4 py-2 text-sm font-semibold text-accent-400">
              <Icon name="tag" className="h-4 w-4" /> {a.affordable}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/${lang}/academic-support/request`} className="btn-accent group rounded-full px-7 py-3.5 text-base shadow-lg shadow-accent-500/25">
                {a.cta}
                <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </Link>
              <Link href={`/${lang}/academic-support`} className="btn rounded-full border border-white/30 px-7 py-3.5 text-base text-white hover:bg-white/10">
                {a.secondaryCta}
              </Link>
            </div>
          </Reveal>
        </div>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-3">
          {a.highlights.map((h, i) => (
            <Reveal as="li" key={h.title} delay={i * 90}>
              <div className="group h-full rounded-2xl bg-white/[0.04] p-6 ring-1 ring-white/10 transition duration-300 hover:-translate-y-1 hover:bg-white/[0.08] hover:ring-accent-400/40">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-400/15 text-accent-400 transition group-hover:scale-110 group-hover:bg-accent-400 group-hover:text-brand-950">
                  <Icon name={icons[i] ?? "check"} />
                </span>
                <h3 className="mt-4 font-semibold">{h.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-brand-200">{h.text}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
