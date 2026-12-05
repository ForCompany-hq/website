import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";
import { site } from "@/lib/site";
import styles from "./ContactCards.module.css";

const SOCIAL = ["youtube", "instagram", "linkedin"] as const;

export async function ContactCards() {
  const t = await getTranslations("contact");
  const footer = await getTranslations("footer");

  return (
    <section id="channels" className="section">
      <div className={`container ${styles.grid}`}>
        <div className={`reveal ${styles.card} ${styles.wide}`}>
          <h2 className={styles.title}>{t("email.title")}</h2>
          {/* TODO(ceo): contact email in lib/site.ts. */}
          {site.email ? (
            <a href={`mailto:${site.email}`} dir="ltr" className={styles.email}>
              {site.email}
            </a>
          ) : (
            <p className={styles.pending}>{t("email.pending")}</p>
          )}
        </div>

        <div className={`reveal ${styles.card}`} data-accent="academy">
          <h2 className={styles.title}>{t("academy.title")}</h2>
          <p className={styles.body}>{t("academy.body")}</p>
          <Link href={{ pathname: PAGES.academy, hash: "waitlist" }} className="bar-link">
            {t("academy.link")}
          </Link>
        </div>

        <div className={`reveal ${styles.card}`}>
          <h2 className={styles.title}>{t("social.title")}</h2>
          {/* TODO(ceo): YouTube, Instagram and LinkedIn links in lib/site.ts. */}
          <ul className={styles.list}>
            {SOCIAL.map((network) => (
              <li key={network}>
                <a href={site.social[network] ?? "#"} className="bar-link">
                  {footer(network)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
