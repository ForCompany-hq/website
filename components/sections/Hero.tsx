import { getLocale, getTranslations } from "next-intl/server";
import { buttonClassName } from "@/components/ui/Button";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";
import { HeroFilm } from "./HeroFilm";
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
        <HeroFilm
          lang={locale}
          drawing={t("drawing")}
          labels={{
            cap: t("spec.cap"),
            gap: t("spec.gap"),
            slot: t("spec.slot"),
            bar: t("spec.bar"),
            baseline: t("spec.baseline"),
          }}
          copy={{
            label: t("film.label"),
            play: t("film.play"),
            pause: t("film.pause"),
            replay: t("film.replay"),
            end: t("name"),
            scenes: {
              intro: t("film.scenes.intro"),
              problem: t("film.scenes.problem"),
              system: t("film.scenes.system"),
              teach: t("film.scenes.teach"),
              product: t("film.scenes.product"),
            },
            parts: {
              input: t("film.parts.input"),
              logic: t("film.parts.logic"),
              output: t("film.parts.output"),
            },
          }}
        />

        <div className={styles.copy}>
          <h1 id="hero-title" className={styles.title}>
            {t("title")}
          </h1>
          <div className={styles.side}>
            <p className={styles.lead}>{t("lead")}</p>
            {/* The bar in the drawing is the hero's one accent, so the buttons stay neutral. */}
            <div className={styles.actions}>
              <Link href={PAGES.academy} className={buttonClassName("secondary")}>
                {t("primary")}
              </Link>
              <a href="#approach" className={buttonClassName("ghost")}>
                {t("secondary")}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
