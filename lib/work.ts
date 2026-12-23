import data from "@/content/work.json";
import type { Text } from "@/lib/course";

/** One picture for both languages, or one for each. */
export type WorkImage = { src: string | Text; alt: Text };

export type Project = {
  slug: string;
  /** Not ready: its words or pictures are still placeholders. */
  draft: boolean;
  name: Text;
  /** What it honestly is: client project, prototype, internal tool. */
  kind: Text;
  problem: Text;
  built: Text;
  /** A caveat about the pictures, such as sample data. */
  note?: Text;
  stack: string[];
  link: string | null;
  /** 1600×1000 pictures in public/work/<slug>/, the cover first. */
  images: WorkImage[];
};

/**
 * FOR Tech's projects, in the order they are shown (content/work.json).
 * Drafts appear locally and on previews only, so a placeholder never reaches
 * the public site; with no finished project the whole section stays away.
 */
export const projects = (data as Project[]).filter(
  (p) => !p.draft || process.env.VERCEL_ENV !== "production",
);
