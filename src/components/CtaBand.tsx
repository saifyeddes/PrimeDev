import Link from "next/link";
import Icon from "./Icon";
import Reveal from "./Reveal";

export default function CtaBand({ href, title, text, cta }: { href: string; title: string; text: string; cta: string }) {
  return (
    <section className="mx-auto max-w-7xl px-6 pb-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-800 via-brand-900 to-brand-950 px-8 py-16 text-center text-white shadow-2xl shadow-brand-900/30">
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden />
          <div className="animate-drift pointer-events-none absolute -top-20 -end-10 h-72 w-72 rounded-full bg-accent-400/25 blur-3xl" aria-hidden />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-3xl font-bold sm:text-4xl">{title}</h2>
            <p className="mt-3 text-brand-100">{text}</p>
            <Link href={href} className="btn glow-cta group mt-10 rounded-full px-8 py-3.5 text-base text-white">
              <span className="glow-face" aria-hidden />
              {cta}
              <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
