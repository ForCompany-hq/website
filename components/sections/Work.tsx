import { getLocale, getTranslations } from "next-intl/server";
import { WorkReel } from "@/components/sections/WorkReel";
import { tr } from "@/lib/course";
import type { Locale } from "@/lib/i18n/routing";
import { projects, type Src } from "@/lib/work";

/** FOR Tech's projects: each one takes the whole screen, in its own colours. */
export async function Work() {
  if (!projects.length) return null;
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("tech.work");
  const src = (s: Src) => (typeof s === "string" ? s : tr(s, locale));

  return (
    <WorkReel
      copy={{
        title: t("title"),
        intro: t("intro"),
        choose: t("choose"),
        visit: t("visit"),
        waiting: t("waiting"),
      }}
      projects={projects.map((p) => ({
        slug: p.slug,
        name: tr(p.name, locale),
        kind: tr(p.kind, locale),
        problem: tr(p.problem, locale),
        theme: p.theme,
        shots: p.shots.map((s) => ({
          src: src(s.src),
          title: tr(s.title, locale),
          body: tr(s.body, locale),
          alt: tr(s.alt, locale),
        })),
        phone: p.phone ? src(p.phone) : null,
        note: p.note ? tr(p.note, locale) : null,
        link: p.link,
      }))}
    />
  );
}
