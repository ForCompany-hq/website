import { getLocale, getTranslations } from "next-intl/server";
import { buttonClassName } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { Navbar } from "@/components/ui/Navbar";
import { Link } from "@/lib/i18n/navigation";
import { routing, type Locale } from "@/lib/i18n/routing";
import { PAGES } from "@/lib/pages";
import { LanguageSwitch } from "./LanguageSwitch";
import { NavLinks } from "./NavLinks";
import styles from "./SiteHeader.module.css";

export async function SiteHeader() {
  const t = await getTranslations("nav");
  const locale = await getLocale();
  const other: Locale = routing.locales.find((l) => l !== locale) ?? routing.defaultLocale;

  return (
    <Navbar
      dark
      label={t("label")}
      home={
        <Link href={PAGES.home} aria-label={t("home")}>
          <Logo unit="for" ink="bone" height={28} alt="" priority />
        </Link>
      }
      menu={
        <NavLinks
          items={[
            { href: PAGES.academy, label: t("academy") },
            { href: PAGES.tech, label: t("tech") },
            { href: PAGES.about, label: t("about") },
            { href: PAGES.contact, label: t("contact") },
          ]}
        />
      }
      lang={
        <LanguageSwitch
          locale={other}
          text={t("switchText")}
          label={t("switchLabel")}
          className={styles.switch}
        />
      }
      // The logo's bar is the header's accent, so the button stays neutral.
      action={
        <Link
          href={{ pathname: PAGES.academy, hash: "waitlist" }}
          className={buttonClassName("secondary", "sm")}
        >
          {t("cta")}
        </Link>
      }
    />
  );
}
