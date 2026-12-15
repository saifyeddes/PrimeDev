"use client";

import Image from "next/image";
import { useRef } from "react";
import useScrollProgress from "./useScrollProgress";

/** A large sentence that lights up word by word between two photos moving at different speeds. */
export default function ScrollStatement({ text, images }: { text: string; images: [string, string] }) {
  const ref = useRef<HTMLElement>(null);
  const words = useRef<(HTMLSpanElement | null)[]>([]);
  const first = useRef<HTMLDivElement>(null);
  const second = useRef<HTMLDivElement>(null);
  const list = text.split(" ");

  useScrollProgress(ref, (p) => {
    const lit = ((p - 0.28) / 0.3) * list.length;
    words.current.forEach((el, i) => {
      if (el) el.style.opacity = String(Math.min(1, Math.max(0.15, lit - i)));
    });
    if (first.current) first.current.style.transform = `translate3d(0, ${(0.5 - p) * 160}px, 0)`;
    if (second.current) second.current.style.transform = `translate3d(0, ${(0.5 - p) * -160}px, 0)`;
  });

  const photo = "relative aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl shadow-black/40 will-change-transform";
  return (
    <section ref={ref} className="relative overflow-hidden bg-brand-950 py-28 text-white sm:py-36">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-6">
        <div ref={first} className={`${photo} w-3/5 sm:w-2/5`} aria-hidden>
          <Image src={images[0]} alt="" fill sizes="(min-width: 640px) 40vw, 60vw" className="object-cover" />
        </div>
        <h2 className="relative z-10 my-14 text-4xl leading-[1.15] font-extrabold sm:my-16 sm:text-6xl lg:text-7xl">
          {list.map((w, i) => (
            <span key={`${w}-${i}`}>
              <span
                ref={(el) => {
                  words.current[i] = el;
                }}
                className="transition-opacity duration-200"
              >
                {w}
              </span>{" "}
            </span>
          ))}
        </h2>
        <div ref={second} className={`${photo} ms-auto w-3/5 sm:w-2/5`} aria-hidden>
          <Image src={images[1]} alt="" fill sizes="(min-width: 640px) 40vw, 60vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}
