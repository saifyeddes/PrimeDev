import fr, { type Dictionary } from "./dictionaries/fr";
import en from "./dictionaries/en";
import ar from "./dictionaries/ar";
import { defaultLocale, intlLocale, isLocale, type Locale } from "./config";

export type { Dictionary };

const dictionaries: Record<Locale, Dictionary> = { fr, en, ar };

/** Returns the dictionary for a locale, falling back to French. */
export function getDictionary(locale: string | undefined | null): Dictionary {
  return dictionaries[isLocale(locale) ? locale : defaultLocale];
}

/** Replaces {placeholders} in a translated string. */
export function t(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] === undefined ? `{${key}}` : String(vars[key]),
  );
}

/** Picks the right column (nameFr / nameEn / nameAr…) for a locale. */
export function localized<T extends Record<string, unknown>>(
  row: T,
  field: string,
  locale: Locale,
): string {
  const suffix = locale.charAt(0).toUpperCase() + locale.slice(1);
  const value = row[`${field}${suffix}`] ?? row[`${field}Fr`];
  return typeof value === "string" ? value : "";
}

export function formatDate(date: Date | string, locale: Locale, withTime = false): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(intlLocale[locale], {
    dateStyle: "medium",
    ...(withTime ? { timeStyle: "short" } : {}),
    numberingSystem: "latn",
  }).format(d);
}

export function formatMoney(amount: number, currency: string, locale: Locale): string {
  try {
    return new Intl.NumberFormat(intlLocale[locale], {
      style: "currency",
      currency,
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      maximumFractionDigits: 2,
      numberingSystem: "latn",
    }).format(amount);
  } catch {
    return `${Number.isInteger(amount) ? amount : amount.toFixed(2)} ${currency}`;
  }
}
