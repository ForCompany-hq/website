import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/ui/Logo";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";
import styles from "./Units.module.css";

export async function Units() {
  const t = await getTranslations("units");
  const common = await getTranslations("common");

  return (
    <section id="units" className="section" aria-labelledby="units-title">
      <div className="container">
        <h2 id="units-title" className={`reveal section-title ${styles.title}`}>
          {t("title")}
        </h2>

        <div className={styles.grid}>
          {/* Built and opening: solid, dark, the Academy's gold. */}
          <article
            className={`reveal scroll-rise ${styles.unit} ${styles.academy}`}
            data-surface="dark"
            data-accent="academy"
            aria-labelledby="unit-academy"
          >
            <h3 id="unit-academy" className={styles.logo}>
              <Logo unit="academy" ink="bone" height={44} />
            </h3>
            <p className={styles.status}>
              <span className={styles.dot} aria-hidden="true" />
              {common("now")}
            </p>
            <p className={styles.body}>{t("academy.body")}</p>
            <Link href={PAGES.academy} className={`bar-link ${styles.link}`}>
              {t("academy.link")}
            </Link>
          </article>

          {/* Still on the drawing board: drawn as a dashed outline on a grid. */}
          <article
            className={`reveal scroll-rise ${styles.unit} ${styles.tech}`}
            aria-labelledby="unit-tech"
          >
            <h3 id="unit-tech" className={styles.logo}>
              <Logo unit="tech" ink="graphite" height={44} />
            </h3>
            <p className={styles.status}>
              <span className={`${styles.dot} ${styles.dotOpen}`} aria-hidden="true" />
              {common("later")}
            </p>
            <p className={styles.body}>{t("tech.body")}</p>
            <p className={styles.note}>{t("tech.note")}</p>
            <Link href={PAGES.tech} className={`bar-link ${styles.link}`}>
              {t("tech.link")}
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
