import { getTranslations } from "next-intl/server";
import styles from "./Audience.module.css";

const ITEMS = ["student", "graduate", "growth"] as const;

export async function Audience() {
  const t = await getTranslations("academy.audience");

  return (
    <section id="audience" className="section" aria-labelledby="audience-title">
      <div className={`container ${styles.layout}`}>
        <h2 id="audience-title" className="section-title">
          {t("title")}
        </h2>
        <ul className={styles.list}>
          {ITEMS.map((item) => (
            <li key={item} className={`reveal ${styles.item}`}>
              {t(`items.${item}`)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
