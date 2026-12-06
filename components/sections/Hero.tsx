import { getLocale, getTranslations } from "next-intl/server";
import { IntroFilm, type FilmCopy } from "./IntroFilm";
import styles from "./IntroFilm.module.css";

/**
 * Home opening: the intro film fills the first screen. The FOR logo opens into a
 * building drawn as a plan; a light from above shows each floor's story (FOR
 * Academy, then FOR Tech), then the floors fold back into the logo. Drawn in the
 * browser (no video file). Screen readers get the heading and the script as text.
 */
export async function Hero() {
  const f = await getTranslations("hero.film");
  const locale = await getLocale();

  const copy: FilmCopy = {
    play: f("play"),
    pause: f("pause"),
    replay: f("replay"),
    company: f("company"),
    units: f("units"),
    plan: f.raw("plan") as string[],
    academy: {
      tag: f("academy.tag"),
      title: f("academy.title"),
      body: f("academy.body"),
      steps: f.raw("academy.steps") as string[],
      exit: f("academy.exit"),
    },
    tech: {
      tag: f("tech.tag"),
      title: f("tech.title"),
      body: f("tech.body"),
      services: f.raw("tech.services") as string[],
      client: f("tech.client"),
    },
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
          <li>
            {copy.academy.tag}: {copy.academy.title} {copy.academy.body}
          </li>
          <li>
            {copy.tech.tag}: {copy.tech.title} {copy.tech.services.join("، ")}. {copy.tech.body}
          </li>
          <li>
            FOR: {copy.company} {copy.units}
          </li>
        </ol>
      </div>
      <IntroFilm copy={copy} dir={locale === "ar" ? "rtl" : "ltr"} />
    </section>
  );
}
