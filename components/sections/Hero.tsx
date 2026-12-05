import { getTranslations } from "next-intl/server";
import { buttonClassName } from "@/components/ui/Button";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";
import { SpecDrawing } from "./SpecDrawing";
import styles from "./Hero.module.css";

/** Each line of the headline, with the unit it belongs to. */
const LINES = [
  { key: "problem", tag: null },
  { key: "system", tag: "tech" },
  { key: "teach", tag: "academy" },
  { key: "product", tag: "tech" },
] as const;

/**
 * Split opening: the logo as an engineering drawing on one side, a hairline down
 * the middle, and on the other side four short lines that say what FOR does, each
 * wiped in by the logo's bar. About two seconds, once; all still under reduced motion.
 */
export async function Hero() {
  const t = await getTranslations("hero");

  return (
    <section
      className={`blueprint ${styles.hero}`}
      data-surface="dark"
      data-accent="signal"
      aria-labelledby="hero-title"
    >
      <div className={`container ${styles.split}`}>
        <figure className={styles.figure}>
          <SpecDrawing label={t("drawing")} className={styles.drawing} />
          <figcaption className={styles.name}>{t("name")}</figcaption>
        </figure>

        <span className={styles.divider} aria-hidden="true" />

        <div className={styles.copy}>
          <h1 id="hero-title" className={styles.title}>
            {LINES.map((line, i) => (
              <span
                key={line.key}
                className={styles.line}
                data-unit={line.tag ?? undefined}
                style={{ "--i": i } as React.CSSProperties}
              >
                <span className={styles.words}>
                  {t(`lines.${line.key}`)}
                  <span className={styles.wipe} aria-hidden="true" />
                </span>
                {line.tag ? <span className={styles.tag}>{t(`tags.${line.tag}`)}</span> : null}
              </span>
            ))}
          </h1>
          <p className={styles.lead}>{t("lead")}</p>
          <div className={styles.actions}>
            <Link href={PAGES.academy} className={buttonClassName("secondary")}>
              {t("primary")}
            </Link>
            <Link href={PAGES.about} className={buttonClassName("ghost")}>
              {t("secondary")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
