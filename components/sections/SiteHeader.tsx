import { getLocale, getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { Navbar } from "@/components/ui/Navbar";
import { homePath, routing, type Locale } from "@/lib/i18n/routing";
import { LanguageSwitch } from "./LanguageSwitch";
import styles from "./SiteHeader.module.css";

export async function SiteHeader() {
  const t = await getTranslations("nav");
  const locale = await getLocale();
  const other: Locale = routing.locales.find((l) => l !== locale) ?? routing.defaultLocale;

  return (
    <Navbar
      label={t("label")}
      homeHref={homePath(locale)}
      homeLabel={t("home")}
      logo={<Logo unit="for" ink="bone" height={28} alt="" priority />}
      links={[
        { href: "#approach", label: t("approach") },
        { href: "#academy", label: t("academy") },
        { href: "#tech", label: t("tech") },
        { href: "#contact", label: t("contact") },
      ]}
      lang={
        <LanguageSwitch
          href={homePath(other)}
          text={t("switchText")}
          label={t("switchLabel")}
          lang={t("switchLang")}
          className={styles.switch}
        />
      }
      dark
      // The logo's bar is the header's accent, so the button stays neutral.
      action={
        <Button href="#waitlist" variant="secondary" size="sm">
          {t("cta")}
        </Button>
      }
    />
  );
}
