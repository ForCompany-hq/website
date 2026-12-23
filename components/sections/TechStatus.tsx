import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";
import styles from "./TechStatus.module.css";

export async function TechStatus() {
  const t = await getTranslations("tech");

  return (
    <section id="status" className="section" aria-labelledby="status-title">
      <div className={`container reveal ${styles.box}`}>
        <h2 id="status-title" className="section-title">
          {t("status.title")}
        </h2>
        <p className={styles.body}>{t("status.body")}</p>
        <Link href={PAGES.contact} className="bar-link">
          {t("status.link")}
        </Link>
      </div>
    </section>
  );
}
