import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import styles from "./Units.module.css";

export async function Units() {
  const t = await getTranslations("units");

  return (
    <section id="units" className="section" aria-labelledby="units-title">
      <div className="container">
        <h2 id="units-title" className={styles.title}>
          {t("title")}
        </h2>

        <div className={styles.grid}>
          {/* Built and opening: solid, dark, the Academy's gold. */}
          <article
            className={`${styles.unit} ${styles.academy}`}
            data-surface="dark"
            data-accent="academy"
            aria-labelledby="unit-academy"
          >
            <h3 id="unit-academy" className={styles.logo}>
              <Logo unit="academy" ink="bone" height={44} />
            </h3>
            <p className={styles.status}>
              <span className={styles.dot} aria-hidden="true" />
              {t("academy.status")}
            </p>
            <p className={styles.body}>{t("academy.body")}</p>
            <Button href="#academy" variant="primary" className={styles.link}>
              {t("academy.link")}
            </Button>
          </article>

          {/* Still on the drawing board: drawn as a dashed outline on a grid. */}
          <article
            id="tech"
            className={`${styles.unit} ${styles.tech}`}
            aria-labelledby="unit-tech"
          >
            <h3 id="unit-tech" className={styles.logo}>
              <Logo unit="tech" ink="graphite" height={44} />
            </h3>
            <p className={styles.status}>
              <span className={`${styles.dot} ${styles.dotOpen}`} aria-hidden="true" />
              {t("tech.status")}
            </p>
            <p className={styles.body}>{t("tech.body")}</p>
            <p className={styles.note}>{t("tech.note")}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
