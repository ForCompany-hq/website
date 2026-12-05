import { getTranslations } from "next-intl/server";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./Audience.module.css";

// Audience decided 2026-12-05: university students, graduates, and people developing
// their own skills. Wording is a first draft for the founders to review.
const ITEMS = ["student", "graduate", "growth"] as const;

export async function Audience() {
  const t = await getTranslations("audience");

  return (
    <section id="audience" className="section" aria-labelledby="audience-title">
      <div className="container">
        <SectionHeader id="audience-title" title={t("title")} />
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
