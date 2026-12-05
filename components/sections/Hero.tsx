import { getLocale, getTranslations } from "next-intl/server";
import { IntroFilm, type FilmCopy } from "./IntroFilm";
import styles from "./IntroFilm.module.css";

/**
 * Home opening: the intro film fills the first screen and tells who FOR is in
 * about thirty seconds, then loops. It is drawn in the browser from the brand
 * (no video file), so it stays sharp, light and in the page's language.
 * Screen readers get the heading and the film's script as text.
 */
export async function Hero() {
  const t = await getTranslations("hero");
  const locale = await getLocale();
  const f = await getTranslations("hero.film");

  const copy: FilmCopy = {
    play: f("play"),
    pause: f("pause"),
    logo: { line: f("logo.line") },
    blank: {
      lead: f("blank.lead"),
      items: [f("blank.items.problem"), f("blank.items.people"), f("blank.items.students")],
    },
    problem: { line: f("problem.line"), note: f("problem.note"), label: f("problem.label") },
    system: {
      line: f("system.line"),
      note: f("system.note"),
      tag: f("system.tag"),
      parts: {
        input: f("system.parts.input"),
        model: f("system.parts.model"),
        output: f("system.parts.output"),
        frame: f("system.parts.frame"),
      },
    },
    teach: {
      line: f("teach.line"),
      note: f("teach.note"),
      tag: f("teach.tag"),
      steps: [
        f("teach.steps.why"),
        f("teach.steps.how"),
        f("teach.steps.build"),
        f("teach.steps.limits"),
      ],
    },
    product: {
      line: f("product.line"),
      note: f("product.note"),
      tag: f("product.tag"),
      label: f("product.label"),
    },
    end: { line: f("end.line"), units: f("end.units") },
  };

  const spec = {
    cap: t("spec.cap"),
    gap: t("spec.gap"),
    slot: t("spec.slot"),
    bar: t("spec.bar"),
    baseline: t("spec.baseline"),
  };

  return (
    <section
      className={styles.hero}
      data-surface="dark"
      data-accent="signal"
      aria-labelledby="hero-title"
    >
      <h1 id="hero-title" className="visually-hidden">
        {f("title")}
      </h1>
      <div className="visually-hidden">
        <h2>{f("transcript")}</h2>
        <ol>
          <li>{copy.logo.line}</li>
          <li>
            {copy.blank.lead} {copy.blank.items.join(" ")}
          </li>
          <li>
            {copy.problem.line} {copy.problem.note}
          </li>
          <li>
            {copy.system.line} {copy.system.note} ({copy.system.tag})
          </li>
          <li>
            {copy.teach.line} {copy.teach.note} ({copy.teach.tag})
          </li>
          <li>
            {copy.product.line} {copy.product.note} ({copy.product.tag})
          </li>
          <li>
            FOR: {copy.end.line} {copy.end.units}
          </li>
        </ol>
      </div>
      <IntroFilm copy={copy} spec={spec} drawing={t("drawing")} lang={locale} />
    </section>
  );
}
