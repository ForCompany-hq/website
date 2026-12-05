import { getLocale, getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/Button";
import { SpecMark } from "./SpecMark";
import styles from "./Hero.module.css";

export async function Hero() {
  const t = await getTranslations("hero");
  const locale = await getLocale();

  return (
    <section
      className={`blueprint ${styles.hero}`}
      data-surface="dark"
      data-accent="signal"
      aria-labelledby="hero-title"
    >
      <div className={`container ${styles.inner}`}>
        <figure className={styles.figure}>
          <SpecMark
            label={t("drawing")}
            lang={locale}
            labels={{
              cap: t("spec.cap"),
              gap: t("spec.gap"),
              slot: t("spec.slot"),
              bar: t("spec.bar"),
              baseline: t("spec.baseline"),
            }}
          />
          <figcaption className={styles.name}>{t("name")}</figcaption>
        </figure>

        <div className={styles.copy}>
          <h1 id="hero-title" className={styles.title}>
            {t("title")}
          </h1>
          <div className={styles.side}>
            <p className={styles.lead}>{t("lead")}</p>
            {/* The bar in the drawing is the hero's one accent, so the buttons stay neutral. */}
            <div className={styles.actions}>
              <Button href="#academy" variant="secondary">
                {t("primary")}
              </Button>
              <Button href="#approach" variant="ghost">
                {t("secondary")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
