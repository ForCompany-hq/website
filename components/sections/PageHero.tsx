import type { ReactNode } from "react";
import styles from "./PageHero.module.css";

/**
 * The opening band of an inner page: graphite blueprint, a title, a lead, actions,
 * and an optional drawing beside it. `accent` sets the bar colour of the page.
 */
export function PageHero({
  id,
  title,
  lead,
  badge,
  actions,
  aside,
  accent = "signal",
}: {
  id: string;
  title: string;
  lead?: string;
  badge?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  accent?: "signal" | "academy";
}) {
  return (
    <section
      className={`blueprint ${styles.hero}`}
      data-surface="dark"
      data-accent={accent}
      aria-labelledby={id}
    >
      <div className={`container ${styles.grid}`} data-aside={aside ? "" : undefined}>
        <div className={styles.text}>
          {badge ? <div className={styles.badge}>{badge}</div> : null}
          <h1 id={id} className={styles.title}>
            {title}
          </h1>
          {lead ? <p className={styles.lead}>{lead}</p> : null}
          {actions ? <div className={styles.actions}>{actions}</div> : null}
        </div>
        {aside ? <div className={styles.aside}>{aside}</div> : null}
      </div>
    </section>
  );
}
