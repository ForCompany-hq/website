"use client";

import type { MouseEvent } from "react";

type LanguageSwitchProps = {
  /** Home path of the other language, e.g. "/en" or "/". */
  href: string;
  text: string;
  /** Full name of the other language, in that language. */
  label: string;
  lang: string;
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

/** Switches language and keeps the reader in the same section. Works without JS too. */
export function LanguageSwitch({ href, text, label, lang, className }: LanguageSwitchProps) {
  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    const id = currentSectionId();
    if (!id) return;
    // Let the browser follow the link, with the section added.
    event.currentTarget.href = `${href}#${id}`;
  }

  return (
    <a href={href} hrefLang={lang} lang={lang} onClick={onClick} className={className}>
      <span aria-hidden="true">{text}</span>
      <span className="visually-hidden">{label}</span>
    </a>
  );
}
