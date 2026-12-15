import Image from "next/image";
import type { Dictionary } from "@/i18n";
import { photos } from "@/lib/photos";
import Icon from "./Icon";

/** Hero visual: a real photo of students with animated status cards on top. */
export default function HeroVisual({ d }: { d: Dictionary }) {
  const v = d.landing.visual;
  return (
    <div className="relative mx-auto aspect-[5/4] w-full max-w-xl">
      <div className="animate-drift absolute -top-10 -end-6 h-64 w-64 rounded-full bg-accent-400/30 blur-3xl" aria-hidden />
      <div className="animate-drift absolute -bottom-10 -start-10 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl [animation-delay:-6s]" aria-hidden />

      {/* Photo */}
      <div className="absolute inset-x-[6%] top-[4%] bottom-[6%] overflow-hidden rounded-[2rem] border-4 border-surface bg-brand-100 dark:bg-tint shadow-2xl shadow-brand-900/25">
        <Image
          src={photos.hero}
          alt={d.photos.hero}
          fill
          preload
          fetchPriority="high"
          sizes="(min-width: 1024px) 560px, 90vw"
          className="animate-ken-burns object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950/45 via-transparent to-transparent" aria-hidden />
        <div className="absolute inset-x-5 bottom-5 rounded-2xl bg-surface/90 p-4 shadow-lg backdrop-blur" aria-hidden>
          <div className="mb-1.5 flex justify-between text-[11px] font-semibold text-slate-600">
            <span>{v.progress}</span>
            <span dir="ltr">85%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div className="animate-grow h-full w-[85%] rounded-full bg-gradient-to-r from-brand-600 to-brand-800 [animation-delay:600ms]" />
          </div>
        </div>
      </div>

      {/* Floating cards */}
      <div className="animate-float absolute top-[12%] -start-2 flex items-center gap-3 rounded-2xl border border-slate-100 bg-surface/95 px-4 py-3 shadow-xl backdrop-blur sm:-start-8" aria-hidden>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Icon name="check" className="h-5 w-5" /></span>
        <div>
          <p className="text-sm font-bold text-slate-900">{v.card1}</p>
          <p className="text-xs text-slate-500">{v.card1Sub}</p>
        </div>
      </div>
      <div className="animate-float absolute top-[42%] -end-2 flex items-center gap-3 rounded-2xl bg-brand-900 px-4 py-3 text-white shadow-xl [animation-delay:-2s] sm:-end-8" aria-hidden>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-accent-400 text-brand-950"><Icon name="tag" className="h-5 w-5" /></span>
        <div>
          <p className="text-sm font-bold">{v.card2}</p>
          <p className="text-xs text-brand-200">{v.card2Sub}</p>
        </div>
      </div>
      <div className="animate-float absolute -bottom-3 end-[8%] hidden items-center gap-3 rounded-2xl border border-slate-100 bg-surface/95 px-4 py-3 shadow-xl backdrop-blur [animation-delay:-4s] sm:flex" aria-hidden>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-tint text-link"><Icon name="pen" className="h-5 w-5" /></span>
        <div>
          <p className="text-sm font-bold text-slate-900">{v.card3}</p>
          <p className="text-xs text-slate-500">{v.card3Sub}</p>
        </div>
      </div>
    </div>
  );
}
