import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/ui/Logo";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";
import { site } from "@/lib/site";
import styles from "./SiteFooter.module.css";

const SOCIAL = ["youtube", "instagram", "linkedin"] as const;

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const nav = await getTranslations("nav");

  return (
    <footer className={`blueprint ${styles.footer}`} data-surface="dark">
      <div className={`container ${styles.grid}`}>
        <div className={styles.mark}>
          <Link href={PAGES.home} aria-label={nav("home")} className={styles.home}>
            <Logo unit="for" ink="bone" height={100} alt="" className={styles.logo} />
          </Link>
          <p className={styles.tagline}>{t("tagline")}</p>
        </div>

        <nav aria-label={t("company")} className={styles.col}>
          <h2 className={styles.heading}>{t("company")}</h2>
          <ul className={styles.list}>
            <li>
              <Link href={PAGES.about}>{nav("about")}</Link>
            </li>
            <li>
              <Link href={PAGES.how}>{nav("how")}</Link>
            </li>
            <li>
              <Link href={PAGES.contact}>{nav("contact")}</Link>
            </li>
            <li>
              <Link href={PAGES.privacy}>{t("privacy")}</Link>
            </li>
          </ul>
        </nav>

        <nav aria-label={t("units")} className={styles.col}>
          <h2 className={styles.heading}>{t("units")}</h2>
          <ul className={styles.list}>
            <li>
              <Link href={PAGES.academy}>{nav("academy")}</Link>
            </li>
            <li>
              <Link href={PAGES.tech}>{nav("tech")}</Link>
            </li>
          </ul>
        </nav>

        <div className={styles.col}>
          <h2 className={styles.heading}>{t("social")}</h2>
          {/* TODO(ceo): Instagram link in lib/site.ts. */}
          <ul className={styles.list}>
            {SOCIAL.map((network) => (
              <li key={network}>
                <a href={site.social[network] ?? "#"}>{t(network)}</a>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.col}>
          <h2 className={styles.heading}>{t("email")}</h2>
          {site.email ? (
            <a href={`mailto:${site.email}`} dir="ltr" className={styles.email}>
              {site.email}
            </a>
          ) : (
            <p className={styles.muted}>{t("emailPending")}</p>
          )}
        </div>

        <p className={styles.copyright}>
          <bdi dir="ltr">{t("copyright")}</bdi>
        </p>
      </div>
    </footer>
  );
}
