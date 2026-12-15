"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { localeLabels, locales, type Locale } from "@/i18n/config";
import { saveLocalePreference } from "@/lib/actions/locale";

/** FR | EN | AR selector. Remembers the visitor's choice in a cookie for future visits. */
export default function LanguageSwitcher({ current, label }: { current: Locale; label: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function choose(locale: Locale) {
    startTransition(async () => {
      await saveLocalePreference(locale);
      if (locale === current) return;
      const parts = pathname.split("/");
      parts[1] = locale;
      const query = window.location.search;
      router.push(parts.join("/") + query);
    });
  }

  return (
    <div
      role="group"
      aria-label={label}
      aria-busy={pending}
      className="flex items-center rounded-lg border border-slate-200 bg-surface p-0.5 text-xs font-semibold"
      dir="ltr"
    >
      {locales.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span className="px-0.5 text-slate-300" aria-hidden>|</span>}
          <button
            type="button"
            onClick={() => choose(l)}
            aria-pressed={l === current}
            lang={l}
            className={`rounded-md px-2 py-1 transition ${l === current ? "bg-brand-800 dark:bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}
          >
            {localeLabels[l]}
          </button>
        </span>
      ))}
    </div>
  );
}
