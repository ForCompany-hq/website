import type { ReactNode } from "react";
import styles from "./Highlight.module.css";

/** The open line under one key phrase. Uses the section accent; one per section. */
export function Highlight({ children }: { children: ReactNode }) {
  return <span className={styles.highlight}>{children}</span>;
}
