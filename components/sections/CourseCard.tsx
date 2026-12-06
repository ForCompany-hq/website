import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";
import { WaitlistForm } from "./WaitlistForm";
import { waitlistCopy } from "./Waitlist";
import styles from "./CourseCard.module.css";

/** The first course as a card, with "reserve a seat" (the waitlist) beside it. */
export async function CourseCard() {
  const t = await getTranslations("academy.course");
  const locale = await getLocale();
  const facts = t.raw("facts") as string[];

  return (
    <section
      id="course"
      className="section"
      data-surface="dark"
      data-accent="academy"
      aria-labelledby="course-title"
    >
      <div className={`container ${styles.layout}`}>
        <article className={styles.card}>
          <div className={styles.top}>
            <span className={styles.code}>{t("code")}</span>
            <span className={styles.status}>{t("status")}</span>
          </div>
          <h2 id="course-title" className={styles.title}>
            {t("title")}
          </h2>
          <p className={styles.subtitle}>{t("subtitle")}</p>
          <ul className={styles.facts}>
            {facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
          <p className={styles.price}>{t("price")}</p>
          <Link href={PAGES.course} className={`bar-link ${styles.more}`}>
            {t("more")}
          </Link>
        </article>

        <div id="waitlist" className={styles.seat}>
          <h3 className={styles.seatTitle}>{t("seat.title")}</h3>
          <p className={styles.seatBody}>{t("seat.body")}</p>
          <WaitlistForm locale={locale} copy={await waitlistCopy()} />
        </div>
      </div>
    </section>
  );
}
