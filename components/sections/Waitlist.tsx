import { getTranslations } from "next-intl/server";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";
import { JoinLink } from "./JoinLink";
import styles from "./Waitlist.module.css";

export async function Waitlist() {
  const t = await getTranslations("waitlist");

  return (
    <section
      id="waitlist"
      className="section"
      data-surface="dark"
      data-accent="academy"
      aria-labelledby="waitlist-title"
    >
      <div className={`container reveal ${styles.layout}`}>
        <div>
          <SectionHeader
            id="waitlist-title"
            title={t("title")}
            intro={t("body")}
            className={styles.header}
          />
          <p className={styles.privacy}>
            <Link href={PAGES.privacy}>{t("privacyLink")}</Link>
          </p>
        </div>
        <div className={styles.cta}>
          <JoinLink label={t("cta")} />
        </div>
      </div>
    </section>
  );
}
