import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing, type Locale } from "@/lib/i18n/routing";
import { localePath, PAGES, type PageKey } from "@/lib/pages";

/**
 * Title, description, canonical, hreflang and Open Graph for one page.
 * Copy comes from `pages.<key>.title` / `pages.<key>.description` in messages.
 */
export async function pageMetadata(locale: Locale, key: PageKey): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "pages" });
  const path = PAGES[key];
  const title = t(`${key}.title`);
  const description = t(`${key}.description`);
  const url = localePath(locale, path);
  const og = locale === "ar" ? "/opengraph-image" : "/en/opengraph-image";

  return {
    // Each page title is written in full in messages, so the layout template is skipped.
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: {
        ar: localePath("ar", path),
        en: localePath("en", path),
        "x-default": localePath(routing.defaultLocale, path),
      },
    },
    openGraph: {
      type: "website",
      siteName: "FOR",
      title,
      description,
      url,
      locale: locale === "ar" ? "ar" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar"],
      images: [{ url: og, width: 1200, height: 630, alt: "FOR" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [og] },
  };
}
