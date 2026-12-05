import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { fontVariables } from "@/lib/fonts";
import { directionOf, homePath, routing } from "@/lib/i18n/routing";
import { site } from "@/lib/site";
import "@/styles/tokens.css";
import "@/styles/globals.css";

type Params = Promise<{ locale: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });

  return {
    metadataBase: new URL(site.url),
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: homePath(locale),
      languages: {
        ar: homePath("ar"),
        en: homePath("en"),
        "x-default": homePath(routing.defaultLocale),
      },
    },
    openGraph: {
      type: "website",
      siteName: "FOR Academy",
      title: t("title"),
      description: t("description"),
      url: homePath(locale),
      locale: locale === "ar" ? "ar" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar"],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
    },
    icons: {
      icon: [
        { url: "/brand/favicon/for-icon-16.png", sizes: "16x16", type: "image/png" },
        { url: "/brand/favicon/for-icon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/brand/favicon/for-icon-48.png", sizes: "48x48", type: "image/png" },
        { url: "/brand/favicon/for-icon-192.png", sizes: "192x192", type: "image/png" },
      ],
      apple: [{ url: "/brand/favicon/for-icon-180.png", sizes: "180x180", type: "image/png" }],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#F2EFE7",
  colorScheme: "light",
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Params;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "common" });

  return (
    // The page is designed light-first with its own graphite bands, so the
    // brand's automatic dark theme is switched off here.
    <html lang={locale} dir={directionOf(locale)} data-theme="light" className={fontVariables}>
      <body>
        <a href="#main" className="skip-link">
          {t("skipToContent")}
        </a>
        {children}
      </body>
    </html>
  );
}
