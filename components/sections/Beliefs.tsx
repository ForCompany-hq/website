import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";
import styles from "./Beliefs.module.css";

const ITEMS = ["component", "model", "drudgery", "fundamentals", "limits"] as const;

/** The company's beliefs. On the home page a short set with a link to About. */
export async function Beliefs({ limit, link = false }: { limit?: number; link?: boolean }) {
  const t = await getTranslations("beliefs");
  const items = ITEMS.slice(0, limit ?? ITEMS.length);

  return (
    <section id="beliefs" className="section" aria-labelledby="beliefs-title">
      <div className={`container ${styles.layout}`}>
        <div className={styles.head}>
          <h2 id="beliefs-title" className="section-title">
            {t("title")}
          </h2>
          {link ? (
            <Link href={PAGES.about} className="bar-link">
              {t("link")}
            </Link>
          ) : null}
        </div>
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item} className={`reveal ${styles.item}`}>
              {t(`items.${item}`)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
