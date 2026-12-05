import { getTranslations } from "next-intl/server";
import styles from "./Faq.module.css";

const ITEMS = ["when", "price", "language", "who"] as const;

/** Plain answers, including "not decided yet" where that is the truth. */
export async function Faq() {
  const t = await getTranslations("academy.faq");

  return (
    <section id="faq" className="section" aria-labelledby="faq-title">
      <div className={`container ${styles.layout}`}>
        <h2 id="faq-title" className="section-title">
          {t("title")}
        </h2>
        <div className={styles.list}>
          {ITEMS.map((item) => (
            <details key={item} className={styles.item} name="faq">
              <summary className={styles.q}>
                {t(`items.${item}.q`)}
                <span className={styles.mark} aria-hidden="true" />
              </summary>
              <p className={styles.a}>{t(`items.${item}.a`)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
