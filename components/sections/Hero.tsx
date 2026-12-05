import { getTranslations } from "next-intl/server";
import { buttonClassName } from "@/components/ui/Button";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";
import { SpecDrawing } from "./SpecDrawing";
import styles from "./Hero.module.css";

export async function Hero() {
  const t = await getTranslations("hero");

  return (
    <section
      className={`blueprint ${styles.hero}`}
      data-surface="dark"
      data-accent="signal"
      aria-labelledby="hero-title"
    >
      <div className={`container ${styles.inner}`}>
        <figure className={styles.figure}>
          <SpecDrawing label={t("drawing")} />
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
