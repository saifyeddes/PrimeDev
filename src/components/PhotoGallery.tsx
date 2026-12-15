import Image from "next/image";
import type { Dictionary } from "@/i18n";
import { photos } from "@/lib/photos";
import Reveal from "./Reveal";

/** Three real photos illustrating the student journey: report, defense, diploma. */
export default function PhotoGallery({ d }: { d: Dictionary }) {
  const p = d.photos;
  const items = [
    { src: photos.studying, alt: p.studying, step: p.steps[0] },
    { src: photos.defense, alt: p.defense, step: p.steps[1] },
    { src: photos.graduation, alt: p.graduation, step: p.steps[2] },
  ];
  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <Reveal>
        <div className="max-w-2xl">
          <span className="text-sm font-semibold text-link-bright">{p.galleryEyebrow}</span>
          <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">{p.galleryTitle}</h2>
          <p className="mt-3 text-slate-600">{p.gallerySubtitle}</p>
        </div>
      </Reveal>
      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {items.map((it, i) => (
          <Reveal key={it.src} delay={i * 120}>
            <figure className={`group relative overflow-hidden rounded-3xl bg-brand-100 dark:bg-tint shadow-lg shadow-brand-900/10 ${i === 1 ? "md:translate-y-8" : ""}`}>
              <div className="relative aspect-[4/5]">
                <Image
                  src={it.src}
                  alt={it.alt}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition duration-700 ease-out group-hover:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/80 via-brand-950/10 to-transparent" aria-hidden />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-6 text-white">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent-400 text-sm font-bold text-brand-950" dir="ltr">
                  {i + 1}
                </span>
                <span className="text-lg font-semibold">{it.step}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
