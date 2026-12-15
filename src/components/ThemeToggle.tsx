"use client";

import { useEffect } from "react";

const KEY = "primedev-theme";

/** Runs before the first paint: the visitor's last choice, otherwise the device setting. */
export const themeScript = `(function(){var t;try{t=localStorage.getItem("${KEY}")}catch(e){}if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t})()`;

export function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: themeScript }}
    />
  );
}

/** Light / dark switch. With `texts`, a full-width button with a label (mobile menu). */
export default function ThemeToggle({
  label,
  texts,
  className = "",
}: {
  label: string;
  texts?: { light: string; dark: string };
  className?: string;
}) {
  useEffect(() => {
    // Changing language replaces <html>: put the theme back.
    if (!document.documentElement.dataset.theme) new Function(themeScript)();
  });

  function toggle() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {}
  }

  const icon = { fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={texts ? undefined : label}
      title={texts ? undefined : label}
      className={`items-center justify-center gap-2 rounded-full border border-slate-200 text-slate-700 transition hover:bg-slate-100 ${texts ? "w-full py-3 font-semibold" : "h-10 w-10 shrink-0"} ${className}`}
    >
      <svg {...icon} className="h-5 w-5 dark:hidden" aria-hidden>
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
      <svg {...icon} className="hidden h-5 w-5 dark:block" aria-hidden>
        <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      {texts && <><span className="dark:hidden">{texts.dark}</span><span className="hidden dark:inline">{texts.light}</span></>}
    </button>
  );
}
