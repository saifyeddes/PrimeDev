import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Cairo, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { dirFor, isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { ThemeScript } from "@/components/ThemeToggle";
import "../globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo" });

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const d = getDictionary(lang);
  const description = d.meta.homeDescription;
  return {
    // Absolute address for the link preview on Facebook, WhatsApp…
    metadataBase: new URL(process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:3000"),
    title: { default: d.meta.siteTitle, template: `%s · ${d.meta.siteTitle}` },
    description,
    openGraph: { type: "website", siteName: d.common.brand, title: d.meta.siteTitle, description, locale: lang },
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `/${l}`])) },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} dir={dirFor(lang)} className={`${inter.variable} ${jakarta.variable} ${cairo.variable}`} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-screen flex-col">
        <noscript>
          <style>{".reveal{opacity:1!important;transform:none!important}"}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
