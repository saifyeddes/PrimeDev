"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "./Icon";

/** "What do you need?" picker: choose a document type, then go to the pre-filled request form. */
export default function HeroFinder({
  lang,
  title,
  hint,
  cta,
  options,
}: {
  lang: string;
  title: string;
  hint: string;
  cta: string;
  options: { value: string; label: string }[];
}) {
  const [selected, setSelected] = useState(options[0]?.value ?? "");
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-surface/90 p-5 shadow-xl shadow-brand-900/5 backdrop-blur sm:p-6">
      <p className="text-sm font-bold text-slate-900">{title}</p>
      <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={title}>
        {options.map((o) => {
          const active = o.value === selected;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setSelected(o.value)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${
                active
                  ? "border-brand-800 bg-brand-800 dark:bg-brand-600 text-white shadow-md shadow-brand-800/20"
                  : "border-slate-200 bg-surface text-slate-700 hover:border-brand-300 hover:bg-tint"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">{hint}</p>
        <Link
          href={`/${lang}/academic-support/request${selected ? `?type=${encodeURIComponent(selected)}` : ""}`}
          className="btn-accent group shrink-0 rounded-full px-6 py-3 text-base whitespace-nowrap shadow-lg shadow-accent-500/30"
        >
          {cta}
          <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
        </Link>
      </div>
    </div>
  );
}
