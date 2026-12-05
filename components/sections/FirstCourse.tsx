import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardFoot, CardMeta, CardTitle } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Tag } from "@/components/ui/Tag";
import styles from "./FirstCourse.module.css";

/**
 * Placeholder until the first course is decided.
 * TODO(mohammad): course name, who it's for, what you build, rough number of lessons.
 * When ready, this becomes a CourseCard fed from content/courses/<slug>/course.json.
 */
export async function FirstCourse() {
  const t = await getTranslations("course");

  return (
    <section id="first-course" className="section" aria-labelledby="course-title">
      <div className="container">
        <SectionHeader id="course-title" title={t("title")} />
        <Card className={styles.card}>
          <CardMeta>
            <Tag>{t("tag")}</Tag>
          </CardMeta>
          <CardTitle>{t("cardTitle")}</CardTitle>
          <CardBody>{t("body")}</CardBody>
          <CardFoot>
            {/* The section's one accent: the gold primary button. */}
            <Button href="#waitlist">{t("cta")}</Button>
          </CardFoot>
        </Card>
      </div>
    </section>
  );
}
