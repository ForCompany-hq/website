import { getLocale, getTranslations } from "next-intl/server";
import { IntroFilm, type FilmCopy } from "./IntroFilm";
import styles from "./IntroFilm.module.css";

/**
 * Home opening: the intro film fills the first screen. One continuous shot of
 * about eighteen seconds: the logo's bar leaves its slot as a pen, draws a real
 * problem and the system that answers it, turns it into a lesson and a product,
 * and returns to the logo. Drawn in the browser (no video file), so it stays
 * sharp, light and in the page's language. Screen readers get the heading and
 * the film's script as text.
 */
export async function Hero() {
  const f = await getTranslations("hero.film");
  const locale = await getLocale();

  const copy: FilmCopy = {
    play: f("play"),
    pause: f("pause"),
    company: f("company"),
    units: f("units"),
    example: f("example"),
    messages: f.raw("messages") as string[],
    nodes: {
      classify: f("nodes.classify"),
      draft: f("nodes.draft"),
      review: f("nodes.review"),
      reply: f("nodes.reply"),
    },
    category: f("category"),
    reply: f("reply"),
    reviewed: f("reviewed"),
    lesson: f("lesson"),
    steps: f.raw("steps") as string[],
    product: f("product"),
    lines: [
      { line: f("lines.problem"), tag: f("tags.problem") },
      { line: f("lines.system"), tag: f("tags.system") },
      { line: f("lines.teach"), tag: f("tags.teach") },
      { line: f("lines.product"), tag: f("tags.product") },
    ],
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
          {copy.lines.map((l) => (
            <li key={l.line}>
              {l.line} ({l.tag})
            </li>
          ))}
          <li>
            {copy.example}: {copy.messages[0]} → {copy.nodes.classify} → {copy.nodes.draft} →{" "}
            {copy.nodes.review}. {copy.nodes.reply}: {copy.reply}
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
