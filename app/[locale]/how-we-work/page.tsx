import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHero } from "@/components/sections/PageHero";
import {
  StepsSketch,
  SystemSketch,
  type StepCopy,
  type SystemCopy,
} from "@/components/sections/HowSketch";
import { SketchDraw } from "@/components/ui/SketchDraw";
import { setupPage, type PageParams } from "@/lib/page-setup";

// A sample for the founders to review: not linked, not in the sitemap, not indexed.
export const metadata: Metadata = {
  title: { absolute: "FOR — How we work (sample)" },
  robots: { index: false, follow: false },
};

export default async function HowWeWorkPage({ params }: { params: PageParams }) {
  await setupPage(params);
  const t = await getTranslations("how");
  const rtl = (await getLocale()) === "ar";
  const steps = t.raw("steps.items") as StepCopy[];
  const system = (t.raw as (key: string) => unknown)("design.system") as SystemCopy;

  return (
    <>
      <PageHero id="how-title" title={t("hero.title")} lead={t("hero.lead")} />
      <section id="steps" className="section" aria-labelledby="steps-title">
        <div className="container">
          <div className="section-head">
            <h2 id="steps-title" className="section-title">
              {t("steps.title")}
            </h2>
            <p className="section-intro">{t("steps.intro")}</p>
          </div>
          <StepsSketch
            steps={steps}
            active={2}
            loop={t("steps.loop")}
            rtl={rtl}
            label={t("steps.label")}
          />
        </div>
      </section>
      <section id="design" className="section" aria-labelledby="design-title">
        <div className="container">
          <div className="section-head">
            <h2 id="design-title" className="section-title">
              <span className="mono-num">03</span> {t("design.title")}
            </h2>
            <p className="section-intro">{t("design.intro")}</p>
          </div>
          <SystemSketch copy={system} rtl={rtl} label={t("design.label")} />
          <p className="sketch-note">{t("design.note")}</p>
        </div>
      </section>
      <SketchDraw />
    </>
  );
}
