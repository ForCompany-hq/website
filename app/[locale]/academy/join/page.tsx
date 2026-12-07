import { getTranslations } from "next-intl/server";
import { JoinFlow, type JoinCopy } from "@/components/sections/JoinFlow";
import { routing, type Locale } from "@/lib/i18n/routing";
import { pageMetadata } from "@/lib/metadata";
import { metadataLocale, setupPage, type PageParams } from "@/lib/page-setup";
import { QUESTIONS, QUESTION_KEYS } from "@/lib/waitlist/validate";

export async function generateMetadata({ params }: { params: PageParams }) {
  return pageMetadata(await metadataLocale(params), "join");
}

/** Reserve a seat: every "Reserve your seat" button leads here. One question per screen. */
export default async function JoinPage({ params }: { params: PageParams }) {
  const locale = await setupPage(params);
  const t = await getTranslations("join");
  const nav = await getTranslations("nav");
  const other: Locale = routing.locales.find((l) => l !== locale) ?? routing.defaultLocale;
  type Key = Parameters<typeof t>[0];

  const questions = Object.fromEntries(
    QUESTION_KEYS.map((q) => [
      q,
      {
        legend: t(`form.${q}.legend`),
        otherPlaceholder: t(`form.${q}.otherPlaceholder` as Key),
        options: QUESTIONS[q].map((value) => ({
          value,
          label: t(`form.${q}.options.${value}` as Key),
        })),
      },
    ]),
  ) as JoinCopy["questions"];

  const copy: JoinCopy = {
    side: {
      title: t("side.title"),
      body: t("side.body"),
      course: t("side.course"),
      exit: t("side.exit"),
      home: nav("home"),
    },
    lang: { locale: other, text: nav("switchText"), label: nav("switchLabel") },
    steps: {
      field: t("steps.field"),
      stage: t("steps.stage"),
      goal: t("steps.goal"),
      problem: t("steps.problem"),
      email: t("steps.email"),
    },
    questions,
    required: t("form.required"),
    otherRequired: t("form.otherRequired"),
    problem: {
      legend: t("form.problem.legend"),
      hint: t("form.problem.hint"),
      label: t("form.problem.label"),
      placeholder: t("form.problem.placeholder"),
      count: t.raw("form.problem.count") as string,
    },
    email: {
      legend: t("form.email.legend"),
      label: t("form.email.label"),
      placeholder: t("form.email.placeholder"),
      invalid: t("form.email.invalid"),
    },
    nav: {
      next: t("form.nav.next"),
      back: t("form.nav.back"),
      skip: t("form.nav.skip"),
      progress: t.raw("form.nav.progress") as string,
      keys: t("form.nav.keys"),
    },
    submit: t("form.submit"),
    submitting: t("form.submitting"),
    privacy: t("form.privacy"),
    success: {
      title: t("form.success.title"),
      body: t("form.success.body"),
      link: t("form.success.link"),
    },
    successPrefix: t("form.successPrefix"),
    error: t("form.error"),
    errorPrefix: t("form.errorPrefix"),
    honeypot: t("form.honeypot"),
  };

  return (
    <section id="join" className={"join-page"} aria-label={t("side.title")}>
      <JoinFlow locale={locale} copy={copy} />
    </section>
  );
}
