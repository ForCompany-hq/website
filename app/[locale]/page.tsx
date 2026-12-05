import { getTranslations } from "next-intl/server";
import { Beliefs } from "@/components/sections/Beliefs";
import { Completion } from "@/components/sections/Completion";
import { Hero } from "@/components/sections/Hero";
import { Track } from "@/components/sections/Track";
import { Units } from "@/components/sections/Units";
import { Waitlist } from "@/components/sections/Waitlist";
import { pageMetadata } from "@/lib/metadata";
import { metadataLocale, setupPage, type PageParams } from "@/lib/page-setup";

const STEPS = ["problem", "system", "lesson", "product"] as const;

export async function generateMetadata({ params }: { params: PageParams }) {
  return pageMetadata(await metadataLocale(params), "home");
}

/** Home: the company, how it works, its two units, and the Academy waitlist. */
export default async function HomePage({ params }: { params: PageParams }) {
  await setupPage(params);
  const t = await getTranslations("approach");

  return (
    <>
      <Hero />
      <Completion />
      <section id="approach" className="section" aria-labelledby="approach-title">
        <div className="container">
          <div className="section-head">
            <h2 id="approach-title" className="section-title">
              {t("title")}
            </h2>
            <p className="section-intro">{t("intro")}</p>
          </div>
          <Track
            steps={STEPS.map((key) => ({
              key,
              name: t(`steps.${key}.name`),
              body: t(`steps.${key}.body`),
            }))}
            now="lesson"
            nowLabel={t("now")}
          />
        </div>
      </section>
      <Units />
      <Beliefs limit={3} link />
      <Waitlist />
    </>
  );
}
