import data from "@/content/work.json";
import type { Text } from "@/lib/course";

/** One picture for both languages, or one for each. */
export type Src = string | Text;

/** One real screen of the product, and what it does. */
export type Shot = { src: Src; title: Text; body: Text; alt: Text };

export type Project = {
  slug: string;
  /** Not ready: its words or pictures still need approval. */
  draft: boolean;
  name: Text;
  /** What it honestly is: client project, prototype, internal tool. */
  kind: Text;
  problem: Text;
  /** The project's own colours: its scene takes them edge to edge. */
  theme: { ground: string; ink: string; screen: string };
  /** 1600px wide screens in public/work/<slug>/, no device frame around them. */
  shots: Shot[];
  /** One phone, cut to the device's edge. */
  phone: Src | null;
  /** A caveat about the pictures, such as sample data. */
  note?: Text;
  link: string | null;
};

/**
 * FOR Tech's projects, in the order they are shown (content/work.json).
 * Drafts appear locally and on previews only, so nothing unapproved reaches
 * the public site; with no finished project the whole section stays away.
 */
export const projects = (data as Project[]).filter(
  (p) => !p.draft || process.env.VERCEL_ENV !== "production",
);
