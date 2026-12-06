"use client";

import type { MouseEvent } from "react";
import { getPathname, usePathname } from "@/lib/i18n/navigation";
import type { Locale } from "@/lib/i18n/routing";

type LanguageSwitchProps = {
  /** The other language. */
  locale: Locale;
  text: string;
  /** Full name of the other language, in that language. */
  label: string;
  className?: string;
};

/** id of the section at the top of the viewport, if the reader has scrolled into one. */
function currentSectionId(): string | null {
  const sections = document.querySelectorAll<HTMLElement>("main section[id]");
  const probe = window.innerHeight * 0.3;
  let current: string | null = null;
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= probe) current = section.id;
  });
  return current;
}

/**
 * Same page in the other language, keeping the reader's section. A full page load,
 * so <html lang dir> switch with it. Works without JS too.
 */
export function LanguageSwitch({ locale, text, label, className }: LanguageSwitchProps) {
  const pathname = usePathname();
  const href = getPathname({ href: pathname, locale });

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    const id = currentSectionId();
    if (!id) return;
    event.currentTarget.href = `${href}#${id}`;
  }

  return (
    <a href={href} hrefLang={locale} lang={locale} onClick={onClick} className={className}>
      <span aria-hidden="true">{text}</span>
      <span className="visually-hidden">{label}</span>
    </a>
  );
}
