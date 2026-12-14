import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getAdmin } from "@/lib/auth";
import LoginForm from "@/components/admin/LoginForm";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import Logo from "@/components/Logo";

export const metadata = { title: "Admin", robots: { index: false } };

export default async function LoginPage({ params }: PageProps<"/[lang]/admin/login">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  if (await getAdmin()) redirect(`/${lang}/admin`);
  const d = getDictionary(lang);
  return (
    <div className="grid min-h-screen place-items-center bg-slate-100 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-between">
          <Logo className="h-12" />
          <LanguageSwitcher current={lang} label={d.common.languageLabel} />
        </div>
        <div className="card p-6">
          <h1 className="mb-5 text-lg font-semibold">{d.admin.login.title}</h1>
          <LoginForm lang={lang} d={d} />
        </div>
      </div>
    </div>
  );
}
