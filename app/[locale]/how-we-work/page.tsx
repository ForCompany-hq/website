import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { MethodFlow, StartSteps, SystemFlow } from "@/components/sections/HowFlow";
import { PageHero } from "@/components/sections/PageHero";
import { FlowPlay } from "@/components/ui/FlowPlay";
import { setupPage, type PageParams } from "@/lib/page-setup";

// A sample for the founders to review: not linked, not in the sitemap, not indexed.
export const metadata: Metadata = {
  title: { absolute: "FOR — How we work (sample)" },
  robots: { index: false, follow: false },
};

export default async function HowWeWorkPage({ params }: { params: PageParams }) {
  await setupPage(params);
  const t = await getTranslations("how");

  return (
    <>
      <PageHero id="how-title" title={t("hero.title")} lead={t("hero.lead")} />
      <StartSteps />
      <SystemFlow />
      <MethodFlow />
      <FlowPlay />
    </>
  );
}
