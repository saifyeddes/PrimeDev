"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export type Slide = {
  image: string;
  alt: string;
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  href: string;
};

type Labels = { label: string; previous: string; next: string; goTo: string; pause: string; play: string };

const INTERVAL = 6500;

/** Full-width photo carousel: crossfade, autoplay (paused on hover/focus), arrows, dots, swipe, keyboard. */
export default function HeroCarousel({ slides, labels }: { slides: Slide[]; labels: Labels }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);
  const next = useCallback(() => go(index + 1), [go, index]);
  const prev = useCallback(() => go(index - 1), [go, index]);

  // Respect reduced-motion: start paused.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setPlaying(false));
      return () => cancelAnimationFrame(id);
    }
  }, []);

  useEffect(() => {
    if (!playing || hovered || count < 2) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL);
    return () => window.clearTimeout(id);
  }, [playing, hovered, index, count]);

  const isRtl = () => document.documentElement.dir === "rtl";

  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.label}
      className="group/carousel relative isolate overflow-hidden bg-brand-950 text-white"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") (isRtl() ? prev : next)();
        if (e.key === "ArrowLeft") (isRtl() ? next : prev)();
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) < 40) return;
        const forward = isRtl() ? dx > 0 : dx < 0;
        (forward ? next : prev)();
      }}
    >
      <div className="relative grid">
        {slides.map((s, i) => {
          const active = i === index;
          return (
            <div
              key={s.image + i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${count}`}
              aria-hidden={!active}
              inert={!active}
              className={`relative [grid-area:1/1] transition-opacity duration-1000 ease-out ${active ? "z-10 opacity-100" : "z-0 opacity-0"}`}
            >
              <Image
                src={s.image}
                alt={s.alt}
                fill
                preload={i === 0}
                fetchPriority={i === 0 ? "high" : "auto"}
                sizes="100vw"
                className={`object-cover transition-transform duration-[8000ms] ease-out ${active ? "scale-100" : "scale-110"}`}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-brand-950/95 via-brand-950/75 to-brand-950/20 rtl:bg-gradient-to-l" aria-hidden />
              <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-brand-950/70 to-transparent" aria-hidden />

              <div className="relative mx-auto flex h-full min-h-[32rem] max-w-7xl items-center px-5 pt-14 pb-24 sm:min-h-[36rem] sm:px-6 md:px-24 lg:min-h-[38rem]">
                <div className="max-w-2xl">
                  <p className={`inline-flex rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-accent-400 ring-1 ring-white/20 backdrop-blur transition duration-700 ${active ? "translate-y-0 opacity-100 delay-200" : "translate-y-4 opacity-0"}`}>
                    {s.eyebrow}
                  </p>
                  <h2 className={`mt-5 text-[1.65rem] leading-tight font-extrabold transition duration-700 min-[400px]:text-3xl sm:text-5xl ${active ? "translate-y-0 opacity-100 delay-300" : "translate-y-6 opacity-0"}`}>
                    {s.title}
                  </h2>
                  <p className={`mt-4 max-w-xl text-[0.95rem] leading-relaxed text-brand-100 transition duration-700 sm:mt-5 sm:text-lg ${active ? "translate-y-0 opacity-100 delay-[450ms]" : "translate-y-6 opacity-0"}`}>
                    {s.text}
                  </p>
                  <div className={`mt-8 transition duration-700 ${active ? "translate-y-0 opacity-100 delay-[600ms]" : "translate-y-6 opacity-0"}`}>
                    <Link href={s.href} className="btn glow-cta group rounded-full px-6 py-3 text-sm text-white sm:px-7 sm:py-3.5 sm:text-base">
                      <span className="glow-face" aria-hidden />
                      {s.cta}
                      <svg className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {count > 1 && (
          <>
            {/* Arrows */}
            <button
              type="button"
              onClick={prev}
              aria-label={labels.previous}
              className="absolute top-1/2 start-4 z-20 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 ring-1 ring-white/25 backdrop-blur transition hover:bg-white hover:text-brand-900 md:grid"
            >
              <svg className="h-5 w-5 rtl:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="m15 6-6 6 6 6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={labels.next}
              className="absolute top-1/2 end-4 z-20 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 ring-1 ring-white/25 backdrop-blur transition hover:bg-white hover:text-brand-900 md:grid"
            >
              <svg className="h-5 w-5 rtl:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="m9 6 6 6-6 6" />
              </svg>
            </button>

            {/* Dots + progress + play/pause */}
            <div className="absolute inset-x-0 bottom-6 z-20">
              <div className="mx-auto flex max-w-7xl items-center gap-2 px-5 sm:gap-3 sm:px-6 md:px-24">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => go(i)}
                    aria-label={labels.goTo.replace("{n}", String(i + 1))}
                    aria-current={i === index}
                    className="relative h-1.5 w-9 overflow-hidden rounded-full bg-white/25 transition hover:bg-white/50 sm:w-14"
                  >
                    {i === index && (
                      <span
                        key={`${index}-${playing && !hovered}`}
                        className={`absolute inset-y-0 start-0 rounded-full bg-accent-400 ${playing && !hovered ? "animate-carousel-progress" : "w-full"}`}
                        style={{ animationDuration: `${INTERVAL}ms` }}
                      />
                    )}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? labels.pause : labels.play}
                  className="ms-2 grid h-8 w-8 place-items-center rounded-full bg-white/10 ring-1 ring-white/25 transition hover:bg-white hover:text-brand-900"
                >
                  {playing ? (
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 5h3v14H7zM14 5h3v14h-3z" /></svg>
                  ) : (
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
