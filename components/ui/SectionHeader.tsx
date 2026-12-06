import type { ReactNode } from "react";
import { Label } from "./Label";
import styles from "./SectionHeader.module.css";

type SectionHeaderProps = {
  /** id of the heading, for the section's aria-labelledby. */
  id: string;
  title: ReactNode;
  label?: string;
  intro?: ReactNode;
  className?: string;
};

export function SectionHeader({ id, title, label, intro, className }: SectionHeaderProps) {
  return (
    <header className={[styles.header, className].filter(Boolean).join(" ")}>
      {label ? <Label>{label}</Label> : null}
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      {intro ? <p className={styles.intro}>{intro}</p> : null}
    </header>
  );
}
