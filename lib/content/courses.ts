import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Locale } from "@/lib/i18n/routing";

/**
 * Course content loader. Server only (reads the file system at build time).
 *
 * Layout, with the same slugs as hq/academy/ and the academy-videos repo:
 *
 *   content/courses/<course-slug>/course.json      metadata (CourseMeta below)
 *   content/courses/<course-slug>/<NN-lesson>.mdx  lessons (added with the course pages)
 *
 * v1 has no course pages, so nothing calls this yet.
 */

export type CourseStatus = "in-preparation" | "published";

export type Localized = Record<Locale, string>;

export type CourseMeta = {
  slug: string;
  title: Localized;
  summary: Localized;
  status: CourseStatus;
};

const COURSES_DIR = join(process.cwd(), "content", "courses");
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isLocalized(value: unknown): value is Localized {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Record<string, unknown>).ar === "string" &&
    typeof (value as Record<string, unknown>).en === "string"
  );
}

function parseCourse(slug: string, raw: unknown): CourseMeta {
  const data = raw as Record<string, unknown>;
  if (!isLocalized(data.title) || !isLocalized(data.summary)) {
    throw new Error(`content/courses/${slug}/course.json: title and summary need "ar" and "en".`);
  }
  if (data.status !== "in-preparation" && data.status !== "published") {
    throw new Error(
      `content/courses/${slug}/course.json: unknown status "${String(data.status)}".`,
    );
  }
  return { slug, title: data.title, summary: data.summary, status: data.status };
}

/** Every course with a course.json, sorted by slug. Fails the build on invalid metadata. */
export async function getCourses(): Promise<CourseMeta[]> {
  const entries = await readdir(COURSES_DIR, { withFileTypes: true });
  const slugs = entries
    .filter((entry) => entry.isDirectory() && SLUG_PATTERN.test(entry.name))
    .map((entry) => entry.name)
    .sort();

  return Promise.all(
    slugs.map(async (slug) => {
      const file = await readFile(join(COURSES_DIR, slug, "course.json"), "utf8");
      return parseCourse(slug, JSON.parse(file));
    }),
  );
}

export async function getCourse(slug: string): Promise<CourseMeta | undefined> {
  return (await getCourses()).find((course) => course.slug === slug);
}
