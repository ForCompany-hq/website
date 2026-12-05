import type { ReactNode } from "react";
import styles from "./Navbar.module.css";

export type NavLink = { href: string; label: string };

type NavbarProps = {
  /** Accessible name of the <nav>. */
  label: string;
  logo: ReactNode;
  homeHref: string;
  homeLabel: string;
  links: NavLink[];
  /** Language switch. */
  lang: ReactNode;
  /** Primary action, e.g. the waitlist button. */
  action: ReactNode;
  /** Graphite bar with the bone logo. */
  dark?: boolean;
};

export function Navbar({
  label,
  logo,
  homeHref,
  homeLabel,
  links,
  lang,
  action,
  dark = false,
}: NavbarProps) {
  return (
    <header className={styles.nav} data-surface={dark ? "dark" : undefined}>
      <div className={`container ${styles.inner}`}>
        <a href={homeHref} className={styles.logo} aria-label={homeLabel}>
          {logo}
        </a>
        <nav aria-label={label} className={styles.menu}>
          <ul className={styles.links}>
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.lang}>{lang}</div>
        <div className={styles.action}>{action}</div>
      </div>
    </header>
  );
}
