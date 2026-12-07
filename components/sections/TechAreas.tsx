import { getTranslations } from "next-intl/server";
import styles from "./TechAreas.module.css";

const ITEMS = ["automation", "assistants", "custom"] as const;

export async function TechAreas() {
  const t = await getTranslations("tech.areas");

  return (
    <section id="areas" className="section" aria-labelledby="areas-title">
      <div className="container">
        <div className="section-head">
          <h2 id="areas-title" className="section-title">
            {t("title")}
          </h2>
          <p className="section-intro">{t("intro")}</p>
        </div>
        <ul className={styles.list}>
          {ITEMS.map((item) => (
            <li key={item} className={`reveal scroll-rise ${styles.item}`}>
              <h3 className={styles.name}>{t(`items.${item}.name`)}</h3>
              <p className={styles.body}>{t(`items.${item}.body`)}</p>
              <ul className={styles.examples}>
                {(t.raw(`items.${item}.examples`) as string[]).map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
