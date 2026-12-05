import { getTranslations } from "next-intl/server";
import styles from "./Beliefs.module.css";

const ITEMS = ["component", "model", "drudgery", "fundamentals", "limits"] as const;

export async function Beliefs() {
  const t = await getTranslations("beliefs");

  return (
    <section id="beliefs" className="section" aria-labelledby="beliefs-title">
      <div className={`container ${styles.layout}`}>
        <h2 id="beliefs-title" className={styles.title}>
          {t("title")}
        </h2>
        <ul className={styles.list}>
          {ITEMS.map((item) => (
            <li key={item} className={styles.item}>
              {t(`items.${item}`)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
