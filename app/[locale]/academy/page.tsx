import { getTranslations } from "next-intl/server";
import { AcademySpec } from "@/components/sections/AcademySpec";
import { Audience } from "@/components/sections/Audience";
import { CourseCard } from "@/components/sections/CourseCard";
import { Faq } from "@/components/sections/Faq";
import { PageHero } from "@/components/sections/PageHero";
import { SpecDrawing } from "@/components/sections/SpecDrawing";
import { Track } from "@/components/sections/Track";
import { TrackMap } from "@/components/sections/TrackMap";
import { buttonClassName } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { pageMetadata } from "@/lib/metadata";
import { metadataLocale, setupPage, type PageParams } from "@/lib/page-setup";
import { site } from "@/lib/site";

const STEPS = ["why", "how", "build", "limits"] as const;

export async function generateMetadata({ params }: { params: PageParams }) {
  return pageMetadata(await metadataLocale(params), "academy");
}

export default async function AcademyPage({ params }: { params: PageParams }) {
  await setupPage(params);
  const t = await getTranslations("academy");

  return (
    <>
      <PageHero
        id="academy-title"
        accent="academy"
        badge={<Logo unit="academy" ink="bone" height={28} />}
        title={t("hero.title")}
        lead={t("hero.lead")}
        actions={
          <>
            <a href="#waitlist" className={buttonClassName("primary")}>
              {t("hero.primary")}
            </a>
            {/* TODO(ceo): YouTube channel link in lib/site.ts. */}
            <a href={site.social.youtube ?? "#"} className={buttonClassName("ghost")}>
              {t("hero.youtube")}
            </a>
          </>
        }
        aside={<SpecDrawing label={t("hero.drawing")} />}
      />
      <TrackMap />
      <CourseCard />
      <section id="lesson" className="section" aria-labelledby="lesson-title">
        <div className="container">
          <div className="section-head">
            <h2 id="lesson-title" className="section-title">
              {t("lesson.title")}
            </h2>
            <p className="section-intro">{t("lesson.intro")}</p>
          </div>
          <Track
            steps={STEPS.map((key) => ({
              key,
              name: t(`lesson.steps.${key}.name`),
              body: t(`lesson.steps.${key}.body`),
            }))}
          />
        </div>
      </section>
      <AcademySpec />
      <Audience />
      <Faq />
    </>
  );
}
