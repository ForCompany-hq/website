"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * One motion system for every section of every page, at almost no cost:
 * - A section that scrolls into view gets data-in="go": its parts rise into
 *   place one after another (CSS, transform and opacity only).
 * - Sections already on screen when a page loads stay as they are, so the
 *   first paint is never held back.
 * - Numbers marked data-count count up from zero as their section arrives.
 * - A section off screen gets data-offscreen: its looping animations pause.
 * - On navigation inside the site, the new page rises in under the page bar.
 * Nothing runs for visitors who ask for reduced motion, and without
 * JavaScript every section is simply shown.
 */
export function SectionMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main section"));

    // Already on screen: shown as is. Mark them before hiding anything.
    const vh = window.innerHeight;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) s.dataset.in ??= "now";
    }
    root.dataset.motion = "";

    const enter = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const s = e.target as HTMLElement;
          if (!s.dataset.in) {
            s.dataset.in = "go";
            for (const el of s.querySelectorAll<HTMLElement>("[data-count]")) countUp(el);
          }
          enter.unobserve(s);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    const pause = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const s = e.target as HTMLElement;
        if (e.isIntersecting) delete s.dataset.offscreen;
        else s.dataset.offscreen = "";
      }
    });
    for (const s of sections) {
      if (!s.dataset.in) enter.observe(s);
      pause.observe(s);
    }
    return () => {
      enter.disconnect();
      pause.disconnect();
    };
  }, [pathname]);

  // A new page inside the site rises in (not on the first load).
  useEffect(() => {
    const main = document.getElementById("main");
    const root = document.documentElement;
    if (!main) return;
    if (root.dataset.visited === undefined) {
      root.dataset.visited = "";
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    main.animate(
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 450, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    );
  }, [pathname]);

  return null;
}

/** Counts the first number in an element up from zero, without moving the layout. */
function countUp(el: HTMLElement) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node as Text;
    const match = /\d+/.exec(text.data);
    if (!match) continue;
    const target = Number(match[0]);
    const before = text.data.slice(0, match.index);
    const after = text.data.slice(match.index + match[0].length);
    // Hold the box at its final width while the digits run.
    el.style.minWidth = `${el.getBoundingClientRect().width}px`;
    const start = performance.now();
    const duration = 1100;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - p) ** 3;
      text.data = `${before}${Math.round(target * eased)}${after}`;
      if (p < 1) requestAnimationFrame(step);
      else el.style.minWidth = "";
    };
    text.data = `${before}0${after}`;
    requestAnimationFrame(step);
    return;
  }
}
