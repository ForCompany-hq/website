import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Academy } from "@/components/sections/Academy";
import { Approach } from "@/components/sections/Approach";
import { Beliefs } from "@/components/sections/Beliefs";
import { Hero } from "@/components/sections/Hero";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { SiteHeader } from "@/components/sections/SiteHeader";
import { Units } from "@/components/sections/Units";
import { Waitlist } from "@/components/sections/Waitlist";
import { routing } from "@/lib/i18n/routing";

/** v1: the FOR company page, in the order of hq/website/sitemap.md. FOR Academy is a section. */
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Approach />
        <Units />
        <Academy />
        <Waitlist />
        <Beliefs />
      </main>
      <SiteFooter />
    </>
  );
}
