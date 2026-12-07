import { getTranslations } from "next-intl/server";
import { ContactCards } from "@/components/sections/ContactCards";
import { ContactFormSection } from "@/components/sections/ContactFormSection";
import { PageHero } from "@/components/sections/PageHero";
import { pageMetadata } from "@/lib/metadata";
import { metadataLocale, setupPage, type PageParams } from "@/lib/page-setup";

export async function generateMetadata({ params }: { params: PageParams }) {
  return pageMetadata(await metadataLocale(params), "contact");
}

export default async function ContactPage({ params }: { params: PageParams }) {
  await setupPage(params);
  const t = await getTranslations("contact");

  return (
    <>
      <PageHero id="contact-title" title={t("title")} lead={t("lead")} />
      <ContactFormSection />
      <ContactCards />
    </>
  );
}
