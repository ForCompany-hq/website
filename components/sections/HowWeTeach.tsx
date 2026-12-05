import { getTranslations } from "next-intl/server";
import { Card, CardBody, CardTitle } from "@/components/ui/Card";
import { Label } from "@/components/ui/Label";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./HowWeTeach.module.css";

const ITEMS = ["build", "system", "honest", "arabic"] as const;

export async function HowWeTeach() {
  const t = await getTranslations("teach");

  return (
    <section id="academy" className="section" aria-labelledby="teach-title">
      <div className="container">
        <SectionHeader id="teach-title" title={t("title")} />
        <ul className={styles.grid}>
          {ITEMS.map((item) => (
            <li key={item}>
              <Card className={styles.card}>
                <Label>{t(`items.${item}.label`)}</Label>
                <CardTitle>{t(`items.${item}.title`)}</CardTitle>
                <CardBody>{t(`items.${item}.body`)}</CardBody>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
