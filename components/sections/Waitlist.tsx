import { getLocale, getTranslations } from "next-intl/server";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";
import { WaitlistForm } from "./WaitlistForm";
import styles from "./Waitlist.module.css";

export async function Waitlist() {
  const t = await getTranslations("waitlist");
  const locale = await getLocale();

  return (
    <section
      data-finale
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
        <WaitlistForm locale={locale} copy={await waitlistCopy()} />
      </div>
    </section>
  );
}

/** The form's text, shared by every place the waitlist form appears. */
export async function waitlistCopy() {
  const t = await getTranslations("waitlist");
  return {
    label: t("label"),
    placeholder: t("placeholder"),
    submit: t("submit"),
    submitting: t("submitting"),
    success: t("success"),
    successPrefix: t("successPrefix"),
    invalid: t("invalid"),
    error: t("error"),
    errorPrefix: t("errorPrefix"),
    privacy: t("privacy"),
    honeypot: t("honeypot"),
  };
}
