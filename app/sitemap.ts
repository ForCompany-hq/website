import type { MetadataRoute } from "next";
import { routing } from "@/lib/i18n/routing";
import { localePath, PAGES } from "@/lib/pages";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(PAGES).flatMap((page) => {
    const languages = Object.fromEntries(
      routing.locales.map((locale) => [locale, `${site.url}${localePath(locale, page)}`]),
    );
    return routing.locales.map((locale) => ({
      url: `${site.url}${localePath(locale, page)}`,
      alternates: { languages },
    }));
  });
}
