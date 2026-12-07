import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";
import styles from "./AcademySpec.module.css";

/** Order matters: the grid places the first two wide, the rest in a row. */
const FIELDS = ["for", "course", "output", "order", "honesty", "language"] as const;

/** FOR Academy as a drawing's title block: every field filled with a plain fact. */
export async function AcademySpec() {
  const t = await getTranslations("academy");

  return (
    <section id="spec" className="section" data-accent="academy" aria-labelledby="spec-title">
      <div className="container">
        <h2 id="spec-title" className={`section-title ${styles.title}`}>
          {t("specTitle")}
        </h2>
        <dl className={`reveal ${styles.spec}`} aria-label={t("specLabel")}>
          {FIELDS.map((field) => (
            <div key={field} className={styles.cell} data-field={field}>
              <dt className={styles.key}>{t(`fields.${field}.key`)}</dt>
              <dd className={styles.value}>
                {field === "course" ? (
                  <>
                    <span className={styles.status}>
                      <span className={styles.bar} aria-hidden="true" />
                      <Link href={PAGES.course} className="bar-link">
                        {t("fields.course.value")}
                      </Link>
                    </span>
                    <span className={styles.note}>{t("fields.course.note")}</span>
                  </>
                ) : (
                  t(`fields.${field}.value`)
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
