import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/sections/PageHero";
import { SpecDrawing } from "@/components/sections/SpecDrawing";
import { SystemDiagram } from "@/components/sections/SystemDiagram";
import { TechAreas } from "@/components/sections/TechAreas";
import { TechStatus } from "@/components/sections/TechStatus";
import { Logo } from "@/components/ui/Logo";
import { pageMetadata } from "@/lib/metadata";
import { metadataLocale, setupPage, type PageParams } from "@/lib/page-setup";

export async function generateMetadata({ params }: { params: PageParams }) {
  return pageMetadata(await metadataLocale(params), "tech");
}

export default async function TechPage({ params }: { params: PageParams }) {
  await setupPage(params);
  const t = await getTranslations("tech");

  return (
    <>
      <PageHero
        id="tech-title"
        badge={<Logo unit="tech" ink="bone" height={28} />}
        title={t("hero.title")}
        lead={t("hero.lead")}
        // The bar's slot stays empty: FOR Tech isn't built yet.
        aside={<SpecDrawing label={t("hero.drawing")} state="empty" />}
      />
      <TechAreas />
      <SystemDiagram />
      <TechStatus />
    </>
  );
}
