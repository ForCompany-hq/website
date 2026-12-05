import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing, type Locale } from "@/lib/i18n/routing";

export type PageParams = Promise<{ locale: string }>;

/** Validates the locale segment and enables static rendering for the page. */
export async function setupPage(params: PageParams): Promise<Locale> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return locale;
}

/** Locale of a metadata call; invalid locales are already 404 in the layout. */
export async function metadataLocale(params: PageParams): Promise<Locale> {
  const { locale } = await params;
  return hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
}
