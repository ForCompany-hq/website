import { getLocale, getTranslations } from "next-intl/server";
import { WorkGallery } from "@/components/sections/WorkGallery";
import { tr } from "@/lib/course";
import type { Locale } from "@/lib/i18n/routing";
import { projects } from "@/lib/work";

/** FOR Tech's projects: one large picture at a time, chosen from the line under it. */
export async function Work() {
  if (!projects.length) return null;
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("tech.work");

  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="container">
        <div className="section-head">
          <h2 id="work-title" className="section-title">
            {t("title")}
          </h2>
          <p className="section-intro">{t("intro")}</p>
        </div>
        <WorkGallery
          rtl={locale === "ar"}
          copy={{
            choose: t("choose"),
            problem: t("problem"),
            built: t("built"),
            visit: t("visit"),
            picture: t("picture"),
            waiting: t("waiting"),
          }}
          projects={projects.map((p) => ({
            slug: p.slug,
            name: tr(p.name, locale),
            kind: tr(p.kind, locale),
            problem: tr(p.problem, locale),
            built: tr(p.built, locale),
            note: p.note ? tr(p.note, locale) : null,
            stack: p.stack,
            link: p.link,
            images: p.images.map((i) => ({
              src: typeof i.src === "string" ? i.src : tr(i.src, locale),
              alt: tr(i.alt, locale),
            })),
          }))}
        />
      </div>
    </section>
  );
}
