import { getLocale, getTranslations } from "next-intl/server";
import { site } from "@/lib/site";
import { TOPICS } from "@/lib/contact/validate";
import { ContactForm, type ContactCopy } from "./ContactForm";

/** The contact form, first on the contact page. */
export async function ContactFormSection() {
  const t = await getTranslations("contact.form");
  const locale = await getLocale();

  const copy: ContactCopy = {
    name: t("name"),
    email: t("email"),
    emailPlaceholder: t("emailPlaceholder"),
    topic: t("topic"),
    topics: Object.fromEntries(TOPICS.map((k) => [k, t(`topics.${k}`)])) as ContactCopy["topics"],
    message: t("message"),
    messagePlaceholder: t("messagePlaceholder"),
    count: t.raw("count") as string,
    required: t("required"),
    invalidEmail: t("invalidEmail"),
    submit: t("submit"),
    submitting: t("submitting"),
    privacy: t("privacy"),
    success: { title: t("success.title"), body: t("success.body") },
    successPrefix: t("successPrefix"),
    error: t("error", { email: site.email ?? "" }),
    errorPrefix: t("errorPrefix"),
    honeypot: t("honeypot"),
  };

  return (
    <section id="write" className="section" aria-labelledby="write-title">
      <div className="container">
        <div className="section-head">
          <h2 id="write-title" className="section-title">
            {t("title")}
          </h2>
          <p className="section-intro">{t("intro")}</p>
        </div>
        <ContactForm locale={locale} copy={copy} />
      </div>
    </section>
  );
}
