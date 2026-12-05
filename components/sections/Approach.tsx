import { getTranslations } from "next-intl/server";
import styles from "./Approach.module.css";

const STEPS = ["problem", "system", "lesson", "product"] as const;
/** FOR Academy (the lesson) is the first unit to launch. */
const NOW: (typeof STEPS)[number] = "lesson";

export async function Approach() {
  const t = await getTranslations("approach");

  return (
    <section id="approach" className={`section ${styles.section}`} aria-labelledby="approach-title">
      <div className="container">
        <div className={styles.header}>
          <h2 id="approach-title" className={styles.title}>
            {t("title")}
          </h2>
          <p className={styles.intro}>{t("intro")}</p>
        </div>

        {/* A real sequence, drawn as the open line with a station for each step. */}
        <ol className={styles.track}>
          {STEPS.map((step) => (
            <li key={step} className={styles.step} data-now={step === NOW || undefined}>
              <span className={styles.station} aria-hidden="true" />
              <h3 className={styles.name}>{t(`steps.${step}.name`)}</h3>
              <p className={styles.body}>{t(`steps.${step}.body`)}</p>
              {step === NOW ? <p className={styles.now}>{t("now")}</p> : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
