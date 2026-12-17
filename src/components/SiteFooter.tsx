import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import Logo from "./Logo";

export default function SiteFooter({ lang, d }: { lang: Locale; d: Dictionary }) {
  const cats = d.academic.categories;
  return (
    <footer className="relative mt-auto overflow-hidden bg-brand-950 text-brand-100">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      <div className="relative mx-auto grid grid-cols-1 max-w-7xl gap-10 px-6 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Logo tone="light" className="h-16" />
          <p className="mt-4 text-sm leading-relaxed text-brand-200">{d.common.footer.tagline}</p>
          <Link href={`/${lang}/academic-support/request`} className="btn-accent mt-6 rounded-full px-5">
            {d.common.nav.requestQuote}
          </Link>
        </div>
        <div>
          <h3 className="text-sm font-bold tracking-wider text-white uppercase">{d.common.division}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {(["INTERNSHIP", "PFE", "WRITING", "TECHNICAL"] as const).map((c) => (
              <li key={c}>
                <Link href={`/${lang}/academic-support#${c.toLowerCase()}`} className="link-underline hover:text-white">
                  {cats[c].title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold tracking-wider text-white uppercase">PrimeDev</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href={`/${lang}`} className="link-underline hover:text-white">{d.common.nav.home}</Link></li>
            <li><Link href={`/${lang}/academic-support`} className="link-underline hover:text-white">{d.common.nav.academicSupport}</Link></li>
            <li><Link href={`/${lang}/academic-support#packages`} className="link-underline hover:text-white">{d.common.nav.packages}</Link></li>
            <li><Link href={`/${lang}/stage`} className="link-underline hover:text-white">{d.common.nav.internships}</Link></li>
            <li><Link href={`/${lang}/academic-support/request`} className="link-underline hover:text-white">{d.common.nav.requestQuote}</Link></li>
          </ul>
        </div>
        <p className="text-xs leading-relaxed text-brand-200/80">{d.common.footer.integrity}</p>
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-6 py-5 text-xs text-brand-200/80">
          <span>© {new Date().getFullYear()} PrimeDev. {d.common.footer.rights}</span>
          <span dir="ltr">FR · EN · AR</span>
        </div>
      </div>
    </footer>
  );
}
