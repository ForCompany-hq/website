import type { CSSProperties } from "react";
import { getTranslations } from "next-intl/server";
import { buttonClassName } from "@/components/ui/Button";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";
import styles from "./Packages.module.css";

const ITEMS = ["assessment", "prototype", "system"] as const;

/**
 * Three sizes of work with FOR Tech. The bar over each one grows with its
 * scope: a third, two thirds, the whole line.
 */
export async function Packages() {
  const t = await getTranslations("tech.packages");

  return (
    <section id="packages" className="section" data-surface="dark" aria-labelledby="packages-title">
      <div className="container">
        <div className="section-head">
          <h2 id="packages-title" className="section-title">
            {t("title")}
          </h2>
          <p className="section-intro">{t("intro")}</p>
        </div>
        <ul className={styles.list}>
          {ITEMS.map((item, i) => (
            <li
              key={item}
              className={`reveal ${styles.item}`}
              style={{ "--n": i, "--size": (i + 1) / ITEMS.length } as CSSProperties}
            >
              <span className={styles.scope} aria-hidden="true" />
              <h3 className={styles.name}>{t(`items.${item}.name`)}</h3>
              <p className={styles.fit}>{t(`items.${item}.fit`)}</p>
              <ul className={styles.gets}>
                {(t.raw(`items.${item}.gets`) as string[]).map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
              <p className={styles.price}>{t("price")}</p>
              <Link
                href={`${PAGES.contact}#write`}
                className={buttonClassName("secondary")}
                aria-label={`${t("cta")}: ${t(`items.${item}.name`)}`}
              >
                {t("cta")}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
