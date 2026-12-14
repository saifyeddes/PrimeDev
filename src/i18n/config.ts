export const locales = ["fr", "en", "ar"] as const;
export type Locale = (typeof locales)[number];

/** French is always the default and fallback language. */
export const defaultLocale: Locale = "fr";

/** Cookie that stores the language a visitor picked in the FR | EN | AR selector. */
export const LOCALE_COOKIE = "PRIMEDEV_LOCALE";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // one year

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

/** Arabic is the only right-to-left language, and only when it is explicitly selected. */
export function dirFor(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

export const localeLabels: Record<Locale, string> = {
  fr: "FR",
  en: "EN",
  ar: "AR",
};

/** Intl locale used to format dates and amounts. */
export const intlLocale: Record<Locale, string> = {
  fr: "fr-FR",
  en: "en-GB",
  ar: "ar-TN",
};
