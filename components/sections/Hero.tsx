import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { site } from "@/lib/site";
import styles from "./Hero.module.css";

export async function Hero() {
  const t = await getTranslations("hero");

  return (
    <section
      className={`blueprint ${styles.hero}`}
      data-surface="dark"
      data-accent="academy"
      aria-labelledby="hero-title"
    >
      <div className={`container ${styles.grid}`}>
        <div className={styles.text}>
          <Label>{t("label")}</Label>
          <h1 id="hero-title" className={styles.title}>
            {t.rich("title", {
              em: (chunks) => (
                <span className={styles.key}>
                  {chunks}
                  <span className={styles.cursor} aria-hidden="true" />
                </span>
              ),
            })}
          </h1>
          <p className={styles.lead}>{t("lead")}</p>
          {/* The blinking bar is this section's one accent, so the buttons stay neutral. */}
          <div className={styles.actions}>
            <Button href="#waitlist" variant="secondary">
              {t("primary")}
            </Button>
            {/* TODO(ceo): YouTube channel link in lib/site.ts. */}
            <Button href={site.social.youtube ?? "#"} variant="ghost">
              {t("secondary")}
            </Button>
          </div>
        </div>

        <div className={styles.diagram} aria-hidden="true">
          <div className={styles.flow}>
            <div className={styles.node}>
              <Label>{t("diagram.input")}</Label>
            </div>
            <span className={styles.arrow} />
            <div className={styles.node}>
              <Label>{t("diagram.logic")}</Label>
            </div>
            <span className={styles.arrow} />
            <div className={styles.node}>
              <Label>{t("diagram.output")}</Label>
            </div>
          </div>
          <div className={styles.dimension}>
            <span className={styles.dimensionLine} />
            <Label className={styles.note}>{t("diagram.note")}</Label>
          </div>
        </div>
      </div>
    </section>
  );
}
