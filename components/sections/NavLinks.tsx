"use client";

import { useEffect, useRef } from "react";
import { Link, usePathname } from "@/lib/i18n/navigation";
import type { PagePath } from "@/lib/pages";
import styles from "./NavLinks.module.css";

export type NavItem = { href: PagePath; label: string };

/** Main menu. The current page is marked with aria-current and the bar under it. */
export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const list = useRef<HTMLUListElement>(null);

  // On a narrow phone the row scrolls; mark it while links remain past the end edge.
  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const check = () => {
      const left = Math.abs(ul.scrollLeft);
      if (ul.scrollWidth - ul.clientWidth - left > 2) ul.dataset.more = "";
      else delete ul.dataset.more;
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(ul);
    ul.addEventListener("scroll", check, { passive: true });
    return () => {
      ro.disconnect();
      ul.removeEventListener("scroll", check);
    };
  }, []);

  return (
    <ul ref={list} className={styles.links}>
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
