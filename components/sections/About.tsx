import { getTranslations } from "next-intl/server";
import { Card, CardBody, CardFoot, CardTitle } from "@/components/ui/Card";
import { Logo } from "@/components/ui/Logo";
import { Tag } from "@/components/ui/Tag";
import styles from "./About.module.css";

/**
 * The company section. Signal orange is the accent here and only here; its one
 * moment is the "now" tag. Two units only: FOR Academy and FOR Tech.
 */
export async function About() {
  const t = await getTranslations("about");

  return (
    <section id="about" className="section" data-accent="signal" aria-labelledby="about-title">
      <div className={`container ${styles.layout}`}>
        <div>
          <h2 id="about-title" className={styles.title}>
            {t("title")}
          </h2>
          <p className={styles.body}>{t("body")}</p>
        </div>

        <ul className={styles.units} aria-label={t("unitsLabel")}>
          <li>
            <Card>
              <CardTitle>
                <Logo
                  unit="academy"
                  height={24}
                  alt={t("academy.name")}
                  className={styles.unitLogo}
                />
              </CardTitle>
              <CardBody>{t("academy.body")}</CardBody>
              <CardFoot>
                <Tag tone="now">{t("academy.tag")}</Tag>
              </CardFoot>
            </Card>
          </li>
          <li>
            <Card>
              <CardTitle>
                <Logo unit="tech" height={24} alt={t("tech.name")} className={styles.unitLogo} />
              </CardTitle>
              <CardBody>{t("tech.body")}</CardBody>
              <CardFoot>
                <Tag>{t("tech.tag")}</Tag>
              </CardFoot>
            </Card>
          </li>
        </ul>
      </div>
    </section>
  );
}
