import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import styles from "./TechAreas.module.css";

/**
 * The services, each shown at work: an invoice that files itself, an assistant
 * that answers and points at its source, parts that connect into one solution.
 * The scenes are HTML and CSS only; they rest while off screen and stand
 * finished under reduced motion.
 */
export async function TechAreas() {
  const t = await getTranslations("tech.areas");
  const scenes = {
    automation: await Automation(),
    assistants: await Assistants(),
    custom: await Custom(),
  };

  return (
    <section id="areas" className="section" aria-labelledby="areas-title">
      <div className="container">
        <div className="section-head">
          <h2 id="areas-title" className="section-title">
            {t("title")}
          </h2>
          <p className="section-intro">{t("intro")}</p>
        </div>
        <div className={styles.grid}>
          {(Object.entries(scenes) as [keyof typeof scenes, ReactNode][]).map(([key, scene]) => (
            <article
              key={key}
              className={`reveal ${styles.tile} ${styles[key]}`}
              data-surface={key === "assistants" ? "dark" : undefined}
            >
              <div className={styles.words}>
                <h3 className={styles.name}>{t(`items.${key}.name`)}</h3>
                <p className={styles.body}>{t(`items.${key}.body`)}</p>
                <ul className={styles.examples}>
                  {(t.raw(`items.${key}.examples`) as string[]).map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </div>
              <figure className={styles.scene}>
                <div aria-hidden="true">{scene}</div>
                <figcaption>{t("example")}</figcaption>
              </figure>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

async function Automation() {
  const t = await getTranslations("tech.demo.automation");
  const fields = t.raw("fields") as string[];
  return (
    <div className={styles.line}>
      <ol className={styles.stations}>
        <li>{t("arrive")}</li>
        <li>{t("read")}</li>
        <li>{t("done")}</li>
      </ol>
      <div className={styles.rail}>
        {/* The next one, already waiting. */}
        <div className={`${styles.invoice} ${styles.waiting}`}>
          <b>{t("doc")}</b>
          {fields.map((f) => (
            <span key={f}>
              <i>{f}</i>
              <em />
            </span>
          ))}
        </div>
        <div className={`${styles.invoice} ${styles.moving}`}>
          <b>{t("doc")}</b>
          {fields.map((f) => (
            <span key={f}>
              <i>{f}</i>
              <em />
            </span>
          ))}
          <span className={styles.beam} />
        </div>
        <div className={styles.log}>
          <b>{t("table")}</b>
          {[0, 1, 2, 3].map((r) => (
            <span key={r} data-new={r === 0 || undefined}>
              <em />
              <em />
              <i>{t("ok")}</i>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

async function Assistants() {
  const t = await getTranslations("tech.demo.assistants");
  return (
    <div className={styles.chat}>
      <p className={styles.ask}>{t("q")}</p>
      <p className={styles.answer}>
        {t("a")}
        <span className={styles.source}>{t("source")}</span>
      </p>
      <div className={styles.page}>
        <b>{t("doc")}</b>
        <em />
        <em />
        <em data-found="" />
        <em />
        <em />
      </div>
    </div>
  );
}

async function Custom() {
  const t = await getTranslations("tech.demo.custom");
  const parts = t.raw("parts") as string[];
  return (
    <div className={styles.build}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {["M22 18 V50 H50", "M78 18 V50 H50", "M22 82 V50 H50", "M78 82 V50 H50"].map((d) => (
          <path key={d} d={d} pathLength="1" />
        ))}
      </svg>
      {parts.map((p) => (
        <span key={p} className={styles.part}>
          {p}
        </span>
      ))}
      <strong className={styles.core}>{t("core")}</strong>
    </div>
  );
}
