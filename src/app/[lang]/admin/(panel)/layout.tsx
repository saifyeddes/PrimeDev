import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "../actions";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import Logo from "@/components/Logo";
import AdminNav from "@/components/admin/AdminNav";

export const metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const admin = await requireAdmin(lang);
  const d = getDictionary(lang);
  const n = d.admin.nav;
  const base = `/${lang}/admin`;
  const items = [
    { href: base, label: n.dashboard, exact: true },
    { href: `${base}/requests`, label: n.requests },
    { href: `${base}/students/1`, label: n.students1 },
    { href: `${base}/students/2`, label: n.students2 },
    { href: `${base}/applications`, label: n.applications },
    { href: `${base}/internships`, label: n.internships },
    { href: `${base}/projects`, label: n.projects },
    { href: `${base}/credentials/certifications`, label: n.certifications },
    { href: `${base}/credentials/attestations`, label: n.attestations },
    { href: `${base}/pricing`, label: n.pricing },
    { href: `${base}/packages`, label: n.packages },
    { href: `${base}/promotions`, label: n.promotions },
    { href: `${base}/specialists`, label: n.specialists },
    { href: `${base}/testimonials`, label: n.testimonials },
  ];
  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="hidden w-60 shrink-0 flex-col border-e border-slate-200 bg-surface lg:flex">
        <div className="border-b border-slate-200 p-5">
          <Logo className="h-12" />
          <p className="mt-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">{d.admin.academicSupport}</p>
        </div>
        <AdminNav items={items} />
        <div className="mt-auto space-y-2 border-t border-slate-200 p-4 text-sm">
          <p className="truncate text-slate-500">{admin.name}</p>
          <Link href={`/${lang}`} className="block text-link-bright hover:underline">{n.viewSite}</Link>
          <form action={logoutAction}>
            <input type="hidden" name="lang" value={lang} />
            <button className="text-slate-600 hover:text-red-600">{n.logout}</button>
          </form>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-surface px-4 py-3 lg:px-8">
          <div className="lg:hidden"><Logo className="h-9" /></div>
          <h1 className="hidden font-semibold text-slate-700 lg:block">{d.admin.title} · {d.admin.academicSupport}</h1>
          <div className="flex items-center gap-3">
            <ThemeToggle label={d.common.theme.label} className="flex" />
            <LanguageSwitcher current={lang} label={d.common.languageLabel} />
            <form action={logoutAction} className="lg:hidden">
              <input type="hidden" name="lang" value={lang} />
              <button className="text-sm text-slate-600">{n.logout}</button>
            </form>
          </div>
        </header>
        <div className="overflow-x-auto border-b border-slate-200 bg-surface lg:hidden">
          <AdminNav items={items} horizontal />
        </div>
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
