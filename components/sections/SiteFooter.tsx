import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/ui/Logo";
import { site } from "@/lib/site";
import styles from "./SiteFooter.module.css";

const SOCIAL = ["youtube", "instagram", "linkedin"] as const;

export async function SiteFooter() {
  const t = await getTranslations("footer");

  return (
    <footer
      id="contact"
      className={`blueprint ${styles.footer}`}
      data-surface="dark"
      aria-labelledby="contact-title"
    >
      <div className={`container ${styles.grid}`}>
        <div className={styles.mark}>
          <Logo unit="for" ink="bone" height={100} alt={t("logo")} className={styles.logo} />
          <p className={styles.tagline}>{t("tagline")}</p>
        </div>

        <div>
          <h2 id="contact-title" className={styles.heading}>
            {t("contact")}
          </h2>
          <p>
            {/* TODO(ceo): contact email in lib/site.ts. */}
            {site.email ? (
              <a href={`mailto:${site.email}`} dir="ltr">
                <span className="visually-hidden">{t("email")}: </span>
                {site.email}
              </a>
            ) : (
              <span>
                {t("email")}: {t("emailPending")}
              </span>
            )}
          </p>
        </div>

        <div>
          <h2 className={styles.heading}>{t("social")}</h2>
          {/* TODO(ceo): YouTube, Instagram and LinkedIn links in lib/site.ts. */}
          <ul className={styles.list}>
            {SOCIAL.map((network) => (
              <li key={network}>
                <a href={site.social[network] ?? "#"} lang="en" dir="ltr">
                  {t(network)}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className={styles.copyright}>
          <bdi dir="ltr">{t("copyright")}</bdi>
        </p>
      </div>
    </footer>
  );
}
