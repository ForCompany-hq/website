import { getTranslations } from "next-intl/server";
import styles from "./Completion.module.css";

const ITEMS = ["problem", "people", "students"] as const;

/**
 * The brand sentence, "FOR ___.", completed in turn. The words cycle in the blank
 * above the bar; screen readers get the full list. Static (first line) under
 * prefers-reduced-motion.
 */
export async function Completion() {
  const t = await getTranslations("completion");
  const words = ITEMS.map((item) => t(`items.${item}`));

  return (
    <section className={`section ${styles.section}`} aria-label={t("lead")}>
      <div className="container">
        <p className={`reveal ${styles.sentence}`}>
          <span className={styles.lead}>{t("lead")}</span>
          <span className={styles.slot} aria-hidden="true">
            <span className={styles.words}>
              {[...words, words[0]].map((word, i) => (
                <span key={i} className={styles.word}>
                  {word}
                </span>
              ))}
            </span>
            <span className={styles.bar} />
          </span>
        </p>
        <ul className="visually-hidden">
          {words.map((word) => (
            <li key={word}>
              {t("lead")} {word}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
