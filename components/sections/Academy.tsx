import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { site } from "@/lib/site";
import styles from "./Academy.module.css";

/** Order matters: the grid places the first two wide, the rest in a row. */
const FIELDS = ["for", "course", "output", "order", "honesty", "language"] as const;

export async function Academy() {
  const t = await getTranslations("academy");

  return (
    <section
      id="academy"
      className={`section ${styles.section}`}
      data-accent="academy"
      aria-labelledby="academy-title"
    >
      <div className="container">
        <div className={styles.header}>
          <Logo unit="academy" ink="graphite" height={40} className={styles.logo} />
          <h2 id="academy-title" className={styles.title}>
            {t("title")}
          </h2>
          <div className={styles.side}>
            <p className={styles.lead}>{t("lead")}</p>
            {/* TODO(ceo): YouTube channel link in lib/site.ts. */}
            <Button href={site.social.youtube ?? "#"} variant="ghost">
              {t("youtube")}
            </Button>
          </div>
        </div>

        {/* The Academy as a drawing's title block: every field filled with a plain fact. */}
        <dl className={styles.spec} aria-label={t("specLabel")}>
          {FIELDS.map((field) => (
            <div key={field} className={styles.cell} data-field={field}>
              <dt className={styles.key}>{t(`fields.${field}.key`)}</dt>
              <dd className={styles.value}>
                {field === "course" ? (
                  <>
                    <span className={styles.status}>
                      <span className={styles.bar} aria-hidden="true" />
                      {t("fields.course.value")}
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
