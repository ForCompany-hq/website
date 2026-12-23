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
  /** Its founder, when it is one person's own product and not a FOR project. */
  by?: Text;
  problem: Text;
  solution: Text;
  /** What it is made of, as far as its screens show; the stack once confirmed. */
  tech: { ar: string[]; en: string[] };
  /** A deep, quiet tone from the project's own colours, behind its screens. */
  theme: { ground: string };
  /** 1600px wide screens in public/work/<slug>/, no device frame around them. */
  shots: Shot[];
  /** The first screen as a line drawing (its edges only), shown before the bar passes. */
  wire: Src | null;
  /** One phone, cut to the device's edge. */
  phone: Src | null;
  /** Its width over its height, when it is not 0.505. */
  phoneRatio?: number;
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
