import data from "@/content/course-01.json";
import type { Locale } from "@/lib/i18n/routing";

/**
 * Course 01, as published on the website. The content is copied from
 * `ForCompany-hq/academy-course` (courses/01-python-for-ai/curriculum.json,
 * and episode lengths from the chapter READMEs); copy it again when those
 * change. The outline is a draft until Mohammad approves it, and the page
 * says so.
 *
 * Episodes are hosted on YouTube and played on the course page. Set an
 * episode's `youtubeId` in content/course-01.json once it is uploaded.
 */
export const course = data;

export type Episode = (typeof data.chapters)[number]["episodes"][number];

/**
 * Chapters anyone can watch without paying.
 * TODO(founders): how many episodes are free is still open; chapter 01 is the proposal.
 */
export const FREE_CHAPTERS: readonly string[] = ["01"];

export const isFree = (chapter: string) => FREE_CHAPTERS.includes(chapter);

export const episodeCount = data.chapters.reduce((n, c) => n + c.episodes.length, 0);

export type Text = { ar: string; en?: string };

/** The text in a locale, falling back to Arabic (the course is taught in Arabic). */
export function tr(text: Text, locale: Locale): string {
  return (locale === "en" ? text.en : undefined) ?? text.ar;
}

/**
 * The course introduction video: the animated course roadmap, copied from
 * academy-course (courses/01-python-for-ai/track/roadmap.mp4) into
 * public/videos with fast start, and served by the website itself. It has
 * no sound, so it plays muted on a loop. A YouTube ID, when set, replaces it.
 */
export const introVideo: { src: string | null; poster: string | null; youtubeId: string | null } = {
  src: "/videos/course-01-roadmap.mp4",
  poster: "/videos/course-01-roadmap.jpg",
  youtubeId: null,
};

/** The course trailer, played as the opening of the course page (picture and sound as delivered). */
export const trailer = {
  src: "/videos/course-01-trailer.mp4",
  poster: "/videos/course-01-trailer.jpg",
} as const;
