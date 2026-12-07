import { getTranslations } from "next-intl/server";
import { MethodFlow, StartSteps, SystemFlow } from "@/components/sections/HowFlow";
import { PageHero } from "@/components/sections/PageHero";
import { FlowPlay } from "@/components/ui/FlowPlay";
import { pageMetadata } from "@/lib/metadata";
import { metadataLocale, setupPage, type PageParams } from "@/lib/page-setup";

export async function generateMetadata({ params }: { params: PageParams }) {
  return pageMetadata(await metadataLocale(params), "how");
}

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
