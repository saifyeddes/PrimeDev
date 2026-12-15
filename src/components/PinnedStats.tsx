"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";
import useScrollProgress from "./useScrollProgress";

/** Photos stay pinned and darken while the big figures scroll over them. */
export default function PinnedStats({
  title,
  stats,
  images,
}: {
  title: string;
  stats: { value: ReactNode; label: string }[];
  images: string[];
}) {
  const ref = useRef<HTMLElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const columns = useRef<(HTMLDivElement | null)[]>([]);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useScrollProgress(ref, (p, vh) => {
    if (shade.current) shade.current.style.opacity = String(0.35 + Math.min(1, p * 2.5) * 0.45);
    columns.current.forEach((el, i) => {
      if (el) el.style.transform = `translate3d(0, ${(i % 2 ? 1 : -1) * (p - 0.5) * 120}px, 0) scale(1.08)`;
    });
    items.current.forEach((el) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const away = Math.min(1, Math.abs(r.top + r.height / 2 - vh / 2) / (vh * 0.55));
      el.style.opacity = String(1 - away * 0.85);
      const inner = el.firstElementChild as HTMLElement | null;
      if (inner) inner.style.transform = `scale(${1 - away * 0.18})`;
    });
  });

  return (
    <section ref={ref} aria-label={title} className="relative bg-brand-950 text-white">
      <div className="sticky top-0 h-svh overflow-hidden" aria-hidden>
        <div className="grid h-full grid-cols-2 gap-3 p-3 md:grid-cols-4 md:gap-5 md:p-5">
          {images.map((src, i) => (
            <div
              key={src}
              ref={(el) => {
                columns.current[i] = el;
              }}
              className={`relative overflow-hidden rounded-3xl ${i > 1 ? "hidden md:block" : ""}`}
            >
              <Image src={src} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
            </div>
          ))}
        </div>
        <div ref={shade} className="absolute inset-0 bg-brand-950 opacity-80" />
      </div>
      <ul className="relative -mt-[100svh] pt-[38svh] pb-[30svh]">
        {stats.map((s, i) => (
          <li
            key={s.label}
            ref={(el) => {
              items.current[i] = el;
            }}
            className="flex min-h-[48svh] items-center justify-center px-6 text-center"
          >
            <div className="will-change-transform">
              <p className="text-6xl font-extrabold tracking-tight sm:text-8xl lg:text-9xl" style={{ fontFamily: "var(--font-display)" }}>
                {s.value}
              </p>
              <p className="mt-3 text-xl text-brand-100 sm:text-3xl">{s.label}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
