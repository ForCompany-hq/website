import type { ReactNode } from "react";
import styles from "./Navbar.module.css";

type NavbarProps = {
  /** Accessible name of the <nav>. */
  label: string;
  /** The home link, wrapping the logo. */
  home: ReactNode;
  /** The menu list (links with their active state). */
  menu: ReactNode;
  /** Language switch. */
  lang: ReactNode;
  /** Primary action, e.g. the waitlist button. */
  action: ReactNode;
  /** Graphite bar with the bone logo. */
  dark?: boolean;
};

export function Navbar({ label, home, menu, lang, action, dark = false }: NavbarProps) {
  return (
    <header className={styles.nav} data-surface={dark ? "dark" : undefined}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.logo} data-site-logo>
          {home}
        </div>
        <nav aria-label={label} className={styles.menu}>
          {menu}
        </nav>
        <div className={styles.lang}>{lang}</div>
        <div className={styles.action}>{action}</div>
      </div>
    </header>
  );
}
