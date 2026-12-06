import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/sections/PageHero";
import { TextBlocks } from "@/components/sections/TextBlocks";
import { pageMetadata } from "@/lib/metadata";
import { metadataLocale, setupPage, type PageParams } from "@/lib/page-setup";
import { site } from "@/lib/site";
import styles from "./page.module.css";

export async function generateMetadata({ params }: { params: PageParams }) {
  return pageMetadata(await metadataLocale(params), "privacy");
}

/** What the site stores about a visitor, and how to have it deleted. */
export default async function PrivacyPage({ params }: { params: PageParams }) {
  await setupPage(params);
  const t = await getTranslations("privacy");
  const email = site.email ?? "";

  return (
    <>
      <PageHero id="privacy-title" title={t("title")} lead={t("lead")} />
      <TextBlocks
        id="privacy"
        blocks={[
          { key: "store", title: t("store.title"), body: t("store.body") },
          { key: "use", title: t("use.title"), body: t("use.body") },
          { key: "where", title: t("where.title"), body: t("where.body") },
          { key: "not", title: t("not.title"), body: t("not.body") },
          { key: "delete", title: t("delete.title"), body: t("delete.body", { email }) },
        ]}
      />
      <p className={`container ${styles.updated}`}>{t("updated")}</p>
    </>
  );
}
