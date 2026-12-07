import { defineRouting } from "next-intl/routing";

/**
 * Arabic is the default and lives at `/`; English lives at `/en`.
 * Locale detection is off so `/` is always Arabic, whatever the browser asks for,
 * and the site sets no cookies.
 */
export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "ar",
  localePrefix: "as-needed",
  localeDetection: false,
  // No language cookie: the URL alone decides the language, and /privacy promises no cookies.
  localeCookie: false,
});

export type Locale = (typeof routing.locales)[number];

export const directionOf = (locale: Locale): "rtl" | "ltr" => (locale === "ar" ? "rtl" : "ltr");

/** Path of the home page for a locale, e.g. `/` or `/en`. */
export const homePath = (locale: Locale): string =>
  locale === routing.defaultLocale ? "/" : `/${locale}`;
