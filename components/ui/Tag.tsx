import type { ReactNode } from "react";
import styles from "./Tag.module.css";

export type TagTone = "default" | "academy" | "tech" | "now";

type TagProps = { tone?: TagTone; children: ReactNode; className?: string };

/** Small status label. `now` uses the section accent: count it as the accent moment. */
export function Tag({ tone = "default", children, className }: TagProps) {
  const toneClass = tone === "default" ? null : styles[tone];
  return (
    <span className={[styles.tag, toneClass, className].filter(Boolean).join(" ")}>{children}</span>
  );
}
