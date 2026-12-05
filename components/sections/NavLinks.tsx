"use client";

import { Link, usePathname } from "@/lib/i18n/navigation";
import type { PagePath } from "@/lib/pages";
import styles from "./NavLinks.module.css";

export type NavItem = { href: PagePath; label: string };

/** Main menu. The current page is marked with aria-current and the bar under it. */
export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <ul className={styles.links}>
      {items.map((item) => {
        const current = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <li key={item.href}>
            <Link href={item.href} aria-current={current ? "page" : undefined}>
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
