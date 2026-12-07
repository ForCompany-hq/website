import { routing, type Locale } from "@/lib/i18n/routing";

/** Every page of the site, as its path without the locale prefix. */
export const PAGES = {
  home: "/",
  academy: "/academy",
  course: "/academy/python-ai-engineering",
  join: "/academy/join",
  tech: "/tech",
  how: "/how-we-work",
  about: "/about",
  contact: "/contact",
  privacy: "/privacy",
} as const;

export type PageKey = keyof typeof PAGES;
export type PagePath = (typeof PAGES)[PageKey];

/** Public URL path of a page in a locale: Arabic unprefixed, English under /en. */
export function localePath(locale: Locale, page: PagePath): string {
  if (locale === routing.defaultLocale) return page;
  return page === "/" ? `/${locale}` : `/${locale}${page}`;
}
