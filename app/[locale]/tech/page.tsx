import { getTranslations } from "next-intl/server";
import { Packages } from "@/components/sections/Packages";
import { PageHero } from "@/components/sections/PageHero";
import { SpecDrawing } from "@/components/sections/SpecDrawing";
import { SystemDiagram } from "@/components/sections/SystemDiagram";
import { TechAreas } from "@/components/sections/TechAreas";
import { TechStatus } from "@/components/sections/TechStatus";
import { Track } from "@/components/sections/Track";
import { Work } from "@/components/sections/Work";
import { buttonClassName } from "@/components/ui/Button";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";
import { projects } from "@/lib/work";
import styles from "./page.module.css";
import { Logo } from "@/components/ui/Logo";
import { PauseOffscreen } from "@/components/ui/PauseOffscreen";
import { pageMetadata } from "@/lib/metadata";
import { metadataLocale, setupPage, type PageParams } from "@/lib/page-setup";

export async function generateMetadata({ params }: { params: PageParams }) {
  return pageMetadata(await metadataLocale(params), "tech");
}

const STEPS = ["understand", "decide", "build", "deliver"] as const;

export default async function TechPage({ params }: { params: PageParams }) {
  await setupPage(params);
  const t = await getTranslations("tech");

  return (
    <>
      <PageHero
        id="tech-title"
        badge={
          <div className={styles.badge}>
            <Logo unit="tech" ink="bone" height={28} />
            <PauseOffscreen className={styles.soon}>
              <span className={styles.slot} aria-hidden="true" />
              {t("hero.soon")}
            </PauseOffscreen>
          </div>
        }
        title={t("hero.title")}
        lead={t("hero.lead")}
        actions={
          <>
            <Link href={PAGES.contact} className={buttonClassName("primary")}>
              {t("hero.cta")}
            </Link>
            {projects.length ? (
              <a href="#work" className={buttonClassName("ghost")}>
                {t("hero.work")}
              </a>
            ) : null}
          </>
        }
        // The bar's slot stays empty: FOR Tech is coming soon.
        aside={<SpecDrawing label={t("hero.drawing")} state="empty" />}
      />
      <Work />
      <TechAreas />
      <Packages />
      <section id="how" className="section" aria-labelledby="how-title">
        <div className="container">
          <div className="section-head">
            <h2 id="how-title" className="section-title">
              {t("steps.title")}
            </h2>
            <p className="section-intro">{t("steps.intro")}</p>
          </div>
          <Track
            steps={STEPS.map((key) => ({
              key,
              name: t(`steps.items.${key}.name`),
              body: t(`steps.items.${key}.body`),
            }))}
          />
        </div>
      </section>
      <SystemDiagram />
      <TechStatus />
    </>
  );
}
