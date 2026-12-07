import { getTranslations } from "next-intl/server";
import { Beliefs } from "@/components/sections/Beliefs";
import { PageHero } from "@/components/sections/PageHero";
import { TextBlocks } from "@/components/sections/TextBlocks";
import { Units } from "@/components/sections/Units";
import { pageMetadata } from "@/lib/metadata";
import { metadataLocale, setupPage, type PageParams } from "@/lib/page-setup";

export async function generateMetadata({ params }: { params: PageParams }) {
  return pageMetadata(await metadataLocale(params), "about");
}

export default async function AboutPage({ params }: { params: PageParams }) {
  await setupPage(params);
  const t = await getTranslations("about");

  return (
    <>
      <PageHero id="about-title" title={t("hero.title")} lead={t("hero.lead")} />
      <TextBlocks
        id="company"
        blocks={[
          { key: "what", title: t("what.title"), body: t("what.body") },
          { key: "stage", title: t("stage.title"), body: t("stage.body") },
        ]}
      />
      <Beliefs />
      <Units />
    </>
  );
}
