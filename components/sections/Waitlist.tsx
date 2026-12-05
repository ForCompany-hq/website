import { getLocale, getTranslations } from "next-intl/server";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { WaitlistForm } from "./WaitlistForm";
import styles from "./Waitlist.module.css";

export async function Waitlist() {
  const t = await getTranslations("waitlist");
  const locale = await getLocale();

  return (
    <section
      id="waitlist"
      className="section"
      data-surface="dark"
      data-accent="academy"
      aria-labelledby="waitlist-title"
    >
      <div className={`container reveal ${styles.layout}`}>
        <SectionHeader
          id="waitlist-title"
          title={t("title")}
          intro={t("body")}
          className={styles.header}
        />
        <WaitlistForm
          locale={locale}
          copy={{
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
          }}
        />
      </div>
    </section>
  );
}
