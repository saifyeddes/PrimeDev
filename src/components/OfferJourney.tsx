"use client";

import { useRef } from "react";
import Icon from "./Icon";
import useScrollProgress from "./useScrollProgress";

/** The steps of the main offer, which light up one after the other on scroll. */
export default function OfferJourney({ features, icons }: { features: string[]; icons: string[] }) {
  const journey = useRef<HTMLOListElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const steps = useRef<(HTMLLIElement | null)[]>([]);
  useScrollProgress(journey, (p) => {
    const lit = Math.min(1, Math.max(0, (p - 0.12) / 0.33));
    if (line.current) line.current.style.transform = `scaleX(${lit})`;
    steps.current.forEach((el, i) => el?.toggleAttribute("data-off", lit < i / features.length + 0.05));
  });

  return (
    <div className="relative mt-20">
      <div className="absolute inset-x-[12.5%] top-8 hidden h-1 rounded-full bg-white/10 lg:block" aria-hidden>
        <div ref={line} className="h-full origin-left rounded-full bg-gradient-to-r from-accent-400 to-accent-500 rtl:origin-right" />
      </div>
      <ol ref={journey} className="relative grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
        {features.map((f, i) => (
          <li
            key={f}
            ref={(el) => {
              steps.current[i] = el;
            }}
            className="group text-center transition duration-500 data-off:opacity-40"
          >
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-accent-400 text-brand-950 shadow-lg shadow-accent-500/30 transition duration-500 group-data-off:scale-75 group-data-off:bg-brand-800 dark:group-data-off:bg-brand-600 group-data-off:text-white group-data-off:shadow-none">
              <Icon name={icons[i] ?? "check"} className="h-7 w-7" />
            </span>
            <p className="mx-auto mt-4 max-w-44 font-semibold">{f}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
