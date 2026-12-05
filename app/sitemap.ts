import type { MetadataRoute } from "next";
import { homePath, routing } from "@/lib/i18n/routing";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    routing.locales.map((locale) => [locale, `${site.url}${homePath(locale)}`]),
  );
  return routing.locales.map((locale) => ({
    url: `${site.url}${homePath(locale)}`,
    alternates: { languages },
  }));
}
