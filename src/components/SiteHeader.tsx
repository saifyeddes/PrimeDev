"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import LanguageSwitcher from "./LanguageSwitcher";
import Logo from "./Logo";
import Icon from "./Icon";
import ThemeToggle from "./ThemeToggle";
import WhatsAppLink from "./WhatsAppLink";

export default function SiteHeader({ lang, d }: { lang: Locale; d: Dictionary }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const links = [
    { href: `/${lang}`, label: d.common.nav.home, exact: true },
    { href: `/${lang}/academic-support`, label: d.common.nav.academicSupport },
    { href: `/${lang}#tarifs`, label: d.common.nav.pricing },
    { href: `/${lang}/academic-support#packages`, label: d.common.nav.packages },
    { href: `/${lang}/stage`, label: d.common.nav.internships },
  ];
  const isActive = (href: string, exact?: boolean) =>
    !href.includes("#") && (exact ? pathname === href : pathname.startsWith(href));

  return (
    <>
      {/* Utility bar */}
      <div className="hidden bg-brand-950 text-xs text-brand-100 md:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-6">
          <span className="flex items-center gap-2">
            <Icon name="shield" className="h-4 w-4 text-accent-400" />
            {d.landing.topbar}
          </span>
          <div className="flex items-center gap-5">
            <Link href={`/${lang}/academic-support/request`} className="link-underline font-semibold text-white">
              {d.landing.topbarCta}
            </Link>
          </div>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled ? "border-b border-slate-200/80 bg-surface/95 shadow-lg shadow-brand-900/5 backdrop-blur-xl" : "bg-surface"
        }`}
      >
        <div className={`mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 transition-all duration-300 sm:gap-6 sm:px-6 ${scrolled ? "h-16" : "h-[4.5rem] sm:h-20"}`}>
          <Link href={`/${lang}`} aria-label={d.common.brand} className="shrink-0">
            <Logo priority className={`transition-all duration-300 ${scrolled ? "h-10 sm:h-12" : "h-11 sm:h-14 xl:h-16"}`} />
          </Link>

          <nav className="hidden items-center gap-6 text-[15px] font-semibold text-slate-700 lg:flex xl:gap-8">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href, l.exact) ? "page" : undefined}
                className="link-underline py-1 transition-colors hover:text-link"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden min-[360px]:block">
              <LanguageSwitcher current={lang} label={d.common.languageLabel} />
            </div>
            <ThemeToggle label={d.common.theme.label} className="hidden min-[430px]:flex" />
            <WhatsAppLink className="h-10 px-2.5 md:px-4 lg:px-2.5 xl:px-4" numberClass="hidden md:inline lg:hidden xl:inline" />
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-slate-700 lg:hidden"
              aria-label={d.landing.menu}
              aria-expanded={open}
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-50 transition-[visibility] lg:hidden ${open ? "visible" : "pointer-events-none invisible delay-300"}`}
        aria-hidden={!open}
      >
        <div
          className={`absolute inset-0 bg-brand-950/60 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
          onClick={() => setOpen(false)}
        />
        <div
          className={`absolute inset-y-0 end-0 flex w-80 max-w-[85%] flex-col bg-surface shadow-2xl transition-transform duration-300 ease-out ${
            open ? "translate-x-0" : "translate-x-full rtl:-translate-x-full"
          }`}
        >
          <div className="flex h-20 items-center justify-between border-b border-slate-100 px-5">
            <Logo className="h-11" />
            <button type="button" onClick={() => setOpen(false)} aria-label={d.landing.close} className="grid h-10 w-10 place-items-center rounded-full hover:bg-slate-100">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <nav className="flex flex-col gap-1 p-4 text-lg font-semibold">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 text-slate-800 hover:bg-tint">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto space-y-4 p-6">
            <div className="flex justify-center min-[360px]:hidden">
              <LanguageSwitcher current={lang} label={d.common.languageLabel} />
            </div>
            <ThemeToggle label={d.common.theme.label} texts={d.common.theme} className="flex" />
            <WhatsAppLink className="w-full py-3 text-base" />
          </div>
        </div>
      </div>
    </>
  );
}
