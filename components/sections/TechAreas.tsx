import { getTranslations } from "next-intl/server";
import styles from "./TechAreas.module.css";

const ITEMS = ["systems", "research", "products"] as const;

export async function TechAreas() {
  const t = await getTranslations("tech.areas");

  return (
    <section id="areas" className="section" aria-labelledby="areas-title">
      <div className="container">
        <h2 id="areas-title" className={`section-title ${styles.title}`}>
          {t("title")}
        </h2>
        <ul className={styles.list}>
          {ITEMS.map((item) => (
            <li key={item} className={`reveal ${styles.item}`}>
              <h3 className={styles.name}>{t(`items.${item}.name`)}</h3>
              <p className={styles.body}>{t(`items.${item}.body`)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
