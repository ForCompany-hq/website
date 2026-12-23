import type { CSSProperties } from "react";
import { getTranslations } from "next-intl/server";
import { buttonClassName } from "@/components/ui/Button";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";
import styles from "./Packages.module.css";

const ITEMS = ["assessment", "prototype", "system"] as const;
/** The first package that includes each row of the comparison (0 to 2). */
const FROM = [0, 0, 0, 1, 1, 2, 2] as const;

/**
 * Three sizes of work with FOR Tech. Each card says who it is for and what you
 * leave with; under them, a comparison where every item
 * is a bar running through the packages that include it.
 */
export async function Packages() {
  const t = await getTranslations("tech.packages");
  const rows = t.raw("rows") as string[];

  return (
    <section id="packages" className="section" data-surface="dark" aria-labelledby="packages-title">
      <div className="container">
        <div className="section-head">
          <h2 id="packages-title" className="section-title">
            {t("title")}
          </h2>
          <p className="section-intro">{t("intro")}</p>
        </div>

        <div className={styles.cards}>
          {ITEMS.map((item, i) => (
            <article
              key={item}
              className={`reveal ${styles.card}`}
              data-full={item === "system" || undefined}
              style={{ "--n": i } as CSSProperties}
            >
              <Size level={i} />
              <h3 className={styles.name}>{t(`items.${item}.name`)}</h3>
              <p className={styles.fit}>{t(`items.${item}.fit`)}</p>
              <p className={styles.outcome}>
                <span>{t("leave")}</span>
                {t(`items.${item}.outcome`)}
              </p>
              <ul className={styles.gets}>
                {rows.map((row, r) => ((FROM[r] ?? 0) <= i ? <li key={row}>{row}</li> : null))}
              </ul>
              <div className={styles.end}>
                <p className={styles.price}>{t("price")}</p>
                <Link
                  href={`${PAGES.contact}#write`}
                  className={buttonClassName(item === "system" ? "primary" : "ghost")}
                >
                  {t(`items.${item}.cta`)}
                </Link>
              </div>
            </article>
          ))}
        </div>

        <table className={styles.table}>
          <caption>{t("compare")}</caption>
          <thead>
            <tr>
              <td />
              {ITEMS.map((item) => (
                <th key={item} scope="col">
                  {t(`items.${item}.name`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={row}>
                <th scope="row">{row}</th>
                {ITEMS.map((item, i) => {
                  const has = (FROM[r] ?? 0) <= i;
                  return (
                    <td
                      key={item}
                      data-has={has || undefined}
                      style={{ "--c": i } as CSSProperties}
                    >
                      <span className="visually-hidden">{t(has ? "included" : "notIncluded")}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** How much gets built: one block, a working corner, the whole structure. */
function Size({ level }: { level: number }) {
  const on = level === 0 ? [12] : level === 1 ? [6, 7, 12, 13, 14] : null;
  return (
    <div className={styles.size} aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <i
          key={i}
          data-on={!on || on.includes(i) || undefined}
          style={{ "--d": (i % 6) + (2 - Math.floor(i / 6)) } as CSSProperties}
        />
      ))}
    </div>
  );
}
