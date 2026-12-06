import data from "@/content/course-01.json";
import type { Locale } from "@/lib/i18n/routing";

/**
 * Course 01, as published on the website. The content is copied from
 * `ForCompany-hq/academy-course` (courses/01-python-for-ai/curriculum.json);
 * copy it again when that file changes. The outline is a draft until
 * Mohammad approves it, and the page says so.
 */
export const course = data;

export type Text = { ar: string; en?: string };

/** The text in a locale, falling back to Arabic (the course is taught in Arabic). */
export function tr(text: Text, locale: Locale): string {
  return (locale === "en" ? text.en : undefined) ?? text.ar;
}

/**
 * The course introduction video on the FOR YouTube channel.
 * TODO(ceo): set the video ID (the part after "watch?v=") once it is published.
 */
export const introVideo: { youtubeId: string | null } = { youtubeId: null };
