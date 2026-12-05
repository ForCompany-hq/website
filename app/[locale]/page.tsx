import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { About } from "@/components/sections/About";
import { Audience } from "@/components/sections/Audience";
import { Beliefs } from "@/components/sections/Beliefs";
import { FirstCourse } from "@/components/sections/FirstCourse";
import { Hero } from "@/components/sections/Hero";
import { HowWeTeach } from "@/components/sections/HowWeTeach";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { SiteHeader } from "@/components/sections/SiteHeader";
import { Waitlist } from "@/components/sections/Waitlist";
import { routing } from "@/lib/i18n/routing";

/** v1: one page, in the order of hq/website/sitemap.md. */
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Hero />
        <HowWeTeach />
        <FirstCourse />
        <Audience />
        <About />
        <Beliefs />
        <Waitlist />
      </main>
      <SiteFooter />
    </>
  );
}
