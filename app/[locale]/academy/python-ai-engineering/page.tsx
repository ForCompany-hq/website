import { getTranslations } from "next-intl/server";
import { CourseTrailer } from "@/components/sections/CourseTrailer";
import { CourseVideo } from "@/components/sections/CourseVideo";
import { EpisodeList } from "@/components/sections/EpisodeList";
import { PageHero } from "@/components/sections/PageHero";
import { JoinLink } from "@/components/sections/JoinLink";
import { buttonClassName } from "@/components/ui/Button";
import { course, episodeCount, introVideo, isFree, trailer, tr } from "@/lib/course";
import { pageMetadata } from "@/lib/metadata";
import { metadataLocale, setupPage, type PageParams } from "@/lib/page-setup";
import styles from "./page.module.css";

export async function generateMetadata({ params }: { params: PageParams }) {
  return pageMetadata(await metadataLocale(params), "course");
}

/** Course 01: the introduction video, what you will be able to do, the path, and a seat. */
export default async function CoursePage({ params }: { params: PageParams }) {
  const locale = await setupPage(params);
  const t = await getTranslations("coursePage");
  const facts = [
    t("facts.chapters", { n: course.chapters.length }),
    t("facts.episodes", { n: episodeCount }),
    t("facts.projects", { n: course.chapters.length }),
    t("facts.language"),
  ];
  const how = ["watch", "unlock", "build"] as const;
  const episodeCopy = {
    free: t("episodes.free"),
    locked: t("episodes.locked"),
    soon: t("episodes.soon"),
    play: t("episodes.play"),
    minutes: t.raw("episodes.minutes") as string,
    kinds: {
      theory: t("episodes.kinds.theory"),
      practice: t("episodes.kinds.practice"),
      project: t("episodes.kinds.project"),
    },
  };
  const chapter = (n: string) => course.chapters.find((c) => c.n === n);

  return (
    <>
      <CourseTrailer
        src={trailer.src}
        poster={trailer.poster}
        label={t("trailer.label")}
        copy={{
          sound: t("trailer.sound"),
          mute: t("trailer.mute"),
          replay: t("trailer.replay"),
          skip: t("trailer.skip"),
        }}
        next="course-title"
      />
      <PageHero
        id="course-title"
        accent="academy"
        badge={
          <p className={styles.badge}>
            <span>{t("code")}</span>
            <span className={styles.status}>{t("status")}</span>
          </p>
        }
        title={tr(course.title, locale)}
        lead={tr(course.subtitle, locale)}
        actions={
          <>
            <JoinLink label={t("seat.title")} />
            <a href="#path" className={buttonClassName("ghost")}>
              {t("path.cta")}
            </a>
          </>
        }
        aside={
          <CourseVideo
            src={introVideo.src}
            poster={introVideo.poster}
            youtubeId={introVideo.youtubeId}
            title={t("video.title")}
            play={t("video.play")}
            soon={t("video.soon")}
            note={t("video.note")}
          />
        }
      />

      <section className={`section ${styles.factsBand}`} data-surface="dark" data-accent="academy">
        <div className="container">
          <ul className={styles.facts}>
            {facts.map((f) => (
              <li key={f} data-count>
                {f}
              </li>
            ))}
          </ul>
          <p className={styles.price}>{t("price")}</p>
        </div>
      </section>

      <section className="section" aria-labelledby="how-title">
        <div className="container">
          <div className="section-head">
            <h2 id="how-title" className="section-title">
              {t("how.title")}
            </h2>
            <p className="section-intro">{t("how.intro")}</p>
          </div>
          <ol className={styles.how}>
            {how.map((k, i) => (
              <li key={k}>
                <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className={styles.howTitle}>{t(`how.${k}.title`)}</h3>
                <p>{t(`how.${k}.body`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="outcomes-title">
        <div className="container">
          <div className="section-head">
            <h2 id="outcomes-title" className="section-title">
              {t("outcomes.title")}
            </h2>
            <p className="section-intro">{t("outcomes.intro")}</p>
          </div>
          <ol className={styles.outcomes}>
            {course.outcomes.map((o, i) => (
              <li key={i}>
                <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
                <span>{tr(o, locale)}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="path"
        className="section blueprint"
        data-surface="dark"
        data-accent="academy"
        aria-labelledby="path-title"
      >
        <div className="container">
          <div className="section-head">
            <h2 id="path-title" className="section-title">
              {t("path.title")}
            </h2>
            <p className="section-intro">{t("path.intro")}</p>
          </div>
          <ol className={styles.phases}>
            {course.phases.map((p) => (
              <li key={p.n} className={styles.phase}>
                <header className={styles.phaseHead}>
                  <span className={styles.code}>{t("path.phase", { n: String(p.n) })}</span>
                  <h3 className={styles.phaseTitle}>{tr(p.title, locale)}</h3>
                  <p className={styles.phaseOutcome}>{tr(p.outcome, locale)}</p>
                </header>
                <ol className={styles.chapters}>
                  {p.chapters.map((n) => {
                    const c = chapter(n);
                    if (!c) return null;
                    const free = isFree(n);
                    return (
                      <li key={n} className={styles.chapter}>
                        <details className={styles.details} open={free}>
                          <summary className={styles.summary}>
                            <span className={styles.num}>{n}</span>
                            <span className={styles.chapterTitle}>{tr(c.title, locale)}</span>
                            <span className={styles.chapterMeta}>
                              {free ? (
                                <span className={styles.freeTag}>{t("episodes.freeChapter")}</span>
                              ) : null}
                              <span>{t("episodes.count", { n: c.episodes.length })}</span>
                            </span>
                            <span className={styles.project}>
                              <span className={styles.projectLabel}>{t("path.project")}</span>
                              {tr(c.project, locale)}
                            </span>
                          </summary>
                          <div className={styles.episodes}>
                            <EpisodeList episodes={c.episodes} free={free} copy={episodeCopy} />
                          </div>
                        </details>
                      </li>
                    );
                  })}
                </ol>
              </li>
            ))}
          </ol>
          <p className={styles.draft}>{t("path.draft", { v: course.version })}</p>
        </div>
      </section>

      <section className="section" aria-labelledby="why-title">
        <div className="container">
          <div className="section-head">
            <h2 id="why-title" className="section-title">
              {t("why.title")}
            </h2>
          </div>
          <ul className={styles.why}>
            {course.why.map((w, i) => (
              <li key={i}>
                <h3 className={styles.whyTitle}>{tr(w.title, locale)}</h3>
                <p>{tr(w.body, locale)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="who-title">
        <div className="container">
          <div className="section-head">
            <h2 id="who-title" className="section-title">
              {t("who.title")}
            </h2>
          </div>
          <ul className={styles.who}>
            {course.audience.map((a, i) => (
              <li key={i}>{tr(a, locale)}</li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="seat"
        className="section blueprint"
        data-surface="dark"
        data-accent="academy"
        aria-labelledby="seat-title"
      >
        <div className={`container ${styles.seat}`}>
          <div>
            <h2 id="seat-title" className="section-title">
              {t("seat.title")}
            </h2>
            <p className="section-intro">{t("seat.body")}</p>
          </div>
          <div>
            <JoinLink label={t("seat.title")} />
          </div>
        </div>
      </section>
    </>
  );
}
