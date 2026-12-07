import { getTranslations } from "next-intl/server";
import { JoinForm, type JoinCopy } from "@/components/sections/JoinForm";
import { PageHero } from "@/components/sections/PageHero";
import { Logo } from "@/components/ui/Logo";
import { pageMetadata } from "@/lib/metadata";
import { metadataLocale, setupPage, type PageParams } from "@/lib/page-setup";
import { QUESTIONS, QUESTION_KEYS, type Question } from "@/lib/waitlist/validate";

export async function generateMetadata({ params }: { params: PageParams }) {
  return pageMetadata(await metadataLocale(params), "join");
}

/** Reserve a seat: one short page, every "Reserve your seat" button leads here. */
export default async function JoinPage({ params }: { params: PageParams }) {
  const locale = await setupPage(params);
  const t = await getTranslations("join");

  const questions = Object.fromEntries(
    QUESTION_KEYS.map((q) => [
      q,
      {
        legend: t(`form.${q}.legend`),
        options: QUESTIONS[q].map((value) => ({
          value,
          label: t(`form.${q}.options.${value}` as Parameters<typeof t>[0]),
        })),
      },
    ]),
  ) as JoinCopy["questions"] & Record<Question, unknown>;

  const copy: JoinCopy = {
    email: {
      label: t("form.email.label"),
      placeholder: t("form.email.placeholder"),
      invalid: t("form.email.invalid"),
    },
    questions,
    required: t("form.required"),
    problem: {
      label: t("form.problem.label"),
      hint: t("form.problem.hint"),
      placeholder: t("form.problem.placeholder"),
      count: t.raw("form.problem.count") as string,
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
    <>
      <PageHero
        id="join-title"
        accent="academy"
        badge={<Logo unit="academy" ink="bone" height={28} />}
        title={t("hero.title")}
        lead={t("hero.lead")}
      />
      <section id="form" className="section" data-accent="academy" aria-labelledby="join-title">
        <div className="container">
          <JoinForm locale={locale} copy={copy} />
        </div>
      </section>
    </>
  );
}
