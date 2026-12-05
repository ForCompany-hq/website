import { getTranslations } from "next-intl/server";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./Beliefs.module.css";

const ITEMS = ["drudgery", "model", "fundamentals"] as const;

export async function Beliefs() {
  const t = await getTranslations("beliefs");

  return (
    <section id="beliefs" className="section" aria-labelledby="beliefs-title">
      <div className="container">
        <SectionHeader id="beliefs-title" title={t("title")} />
        <ol className={styles.list}>
          {ITEMS.map((item) => (
            <li key={item} className={styles.item}>
              <p className={styles.line}>{t(`items.${item}`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
