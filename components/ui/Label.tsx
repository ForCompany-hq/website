import type { ReactNode } from "react";
import styles from "./Label.module.css";

/** Mono spec label ("01 / BUILD"). Latin only, so it is always marked as English. */
export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span lang="en" dir="ltr" className={[styles.label, className].filter(Boolean).join(" ")}>
      {children}
    </span>
  );
}
