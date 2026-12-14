import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, LOCALE_COOKIE } from "@/i18n/config";

/**
 * Language routing.
 *
 * - Every page lives under /fr, /en or /ar.
 * - A URL without a language (e.g. "/" or "/academic-support") is redirected to
 *   the language saved in the PRIMEDEV_LOCALE cookie (set only when the visitor
 *   picks a language in the FR | EN | AR selector), otherwise to French.
 * - The browser's Accept-Language header is deliberately ignored: French is
 *   always the default.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const first = pathname.split("/")[1];

  if (isLocale(first)) return NextResponse.next();

  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(saved) ? saved : defaultLocale;
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  url.search = search;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip API routes, Next.js internals and files with an extension (favicon.ico, images…)
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
