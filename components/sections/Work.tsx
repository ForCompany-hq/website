import type { CSSProperties } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { buttonClassName } from "@/components/ui/Button";
import { WorkStage } from "@/components/sections/WorkStage";
import { tr } from "@/lib/course";
import type { Locale } from "@/lib/i18n/routing";
import { projects, type Src } from "@/lib/work";
import styles from "./Work.module.css";

/**
 * FOR Tech's projects, one sheet each: its real screens beside its
 * name, then the problem, the solution and what it is made of.
 */
export async function Work() {
  if (!projects.length) return null;
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("tech.work");
  const src = (s: Src) => (typeof s === "string" ? s : tr(s, locale));

  return (
    <section
      id="work"
      className={`section ${styles.section}`}
      data-surface="dark"
      data-flow=""
      aria-labelledby="work-title"
    >
      <div className="container">
        <div className="section-head">
          <h2 id="work-title" className="section-title">
            {t("title")}
          </h2>
          <p className="section-intro">{t("intro")}</p>
        </div>
        {projects.map((p) => (
          <article
            key={p.slug}
            id={`work-${p.slug}`}
            className={styles.sheet}
            aria-labelledby={`work-name-${p.slug}`}
            style={{ "--ground": p.theme.ground } as CSSProperties}
          >
            <WorkStage
              waiting={t("waiting")}
              wire={p.wire ? src(p.wire) : null}
              phone={p.phone ? src(p.phone) : null}
              phoneRatio={p.phoneRatio}
              shots={p.shots.map((s) => ({
                src: src(s.src),
                title: tr(s.title, locale),
                body: tr(s.body, locale),
                alt: tr(s.alt, locale),
              }))}
              head={
                <>
                  <p className={styles.kind}>{tr(p.kind, locale)}</p>
                  <h3 id={`work-name-${p.slug}`} className={styles.name}>
                    {tr(p.name, locale)}
                  </h3>
                  {p.by ? (
                    <p className={styles.by}>
                      {t("founder")} <strong>{tr(p.by, locale)}</strong>
                    </p>
                  ) : null}
                </>
              }
              foot={
                <>
                  {p.link ? (
                    <a
                      href={src(p.link)}
                      className={buttonClassName("primary")}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t("visit")}
                    </a>
                  ) : p.draft ? (
                    // Preview only: the button's place, until the link arrives.
                    <p className={styles.pending}>
                      <span className={buttonClassName("primary")}>{t("visit")}</span>
                      {t("soon")}
                    </p>
                  ) : null}
                  {p.note ? <p className={styles.note}>{tr(p.note, locale)}</p> : null}
                </>
              }
            />
            <dl className={styles.spec}>
              <div>
                <dt>{t("problem")}</dt>
                <dd>{tr(p.problem, locale)}</dd>
              </div>
              <div>
                <dt>{t("solution")}</dt>
                <dd>{tr(p.solution, locale)}</dd>
              </div>
              <div>
                <dt>{t("tech")}</dt>
                <dd>
                  <ul className={styles.tech}>
                    {p.tech[locale].map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}
