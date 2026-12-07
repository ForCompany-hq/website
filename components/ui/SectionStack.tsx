"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Sections hand over to each other as the page scrolls: each one holds still
 * once its end reaches the bottom of the screen, and the next one slides up
 * over it while it sinks back (it shrinks a little and darkens into the
 * graphite stage behind, under a graphite veil).
 *
 * Cheap by design: one passive scroll listener, at most one update per frame,
 * reads before writes, and only a transform and a veil's opacity change, so the
 * compositor does the moving. Sticky positions are measured once per resize.
 * Off under prefers-reduced-motion and without JavaScript (the page then
 * simply scrolls).
 */
const SCALE = 0.08; // how far a covered section shrinks
const FADE = 0.65; // how far it darkens

export function SectionStack() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.getElementById("main");
    if (!main) return;
    const root = document.documentElement;
    const sections = Array.from(main.children).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el.tagName === "SECTION",
    );
    if (sections.length < 2) return;

    let vh = window.innerHeight;
    // Height of each section's part on screen while it holds still.
    let held: number[] = [];
    const last = new Array<number>(sections.length).fill(0);

    const place = () => {
      vh = window.innerHeight;
      held = sections.map((s) => Math.min(s.offsetHeight, vh));
      for (const s of sections) {
        const h = s.offsetHeight;
        // Holds still when its end meets the bottom of the screen.
        s.style.top = `${Math.min(0, vh - h)}px`;
        // Sinks around the middle of the part still on screen.
        s.style.transformOrigin = `50% ${Math.max(h - vh / 2, h / 2)}px`;
      }
    };

    const update = () => {
      frame = 0;
      // Read every position first, then write.
      const tops = sections.map((s) => s.getBoundingClientRect().top);
      for (let i = 0; i < sections.length - 1; i++) {
        const s = sections[i];
        const nextTop = tops[i + 1];
        if (!s || nextTop === undefined) continue;
        // How much of its on-screen part the next section now covers.
        const d = held[i] ?? vh;
        const p = Math.min(1, Math.max(0, 1 - nextTop / d));
        const q = Math.round(p * 1000) / 1000;
        if (q === last[i]) continue;
        last[i] = q;
        if (q === 0) {
          s.style.transform = "";
          s.style.removeProperty("--cover");
          s.style.willChange = "";
          delete s.dataset.covered;
        } else {
          s.style.transform = `scale(${1 - SCALE * q})`;
          s.style.setProperty("--cover", `${FADE * q}`);
          s.style.willChange = q < 1 ? "transform" : "";
          if (q === 1) s.dataset.covered = "";
          else delete s.dataset.covered;
        }
      }
    };

    let frame = 0;
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      place();
      onScroll();
    };

    // A keyboard user who tabs into a section that is being covered sees it uncovered.
    const onFocus = (e: FocusEvent) => {
      const i = sections.findIndex((s) => s.contains(e.target as Node));
      const next = sections[i + 1];
      if (i < 0 || !next) return;
      const hidden = vh - next.getBoundingClientRect().top;
      if (hidden > 0) window.scrollBy({ top: -hidden, behavior: "instant" });
    };

    place();
    root.dataset.stack = "";
    update();
    const ro = new ResizeObserver(onResize);
    for (const s of sections) ro.observe(s);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    main.addEventListener("focusin", onFocus);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      main.removeEventListener("focusin", onFocus);
      delete root.dataset.stack;
      for (const s of sections) {
        s.style.top = s.style.transform = s.style.willChange = "";
        s.style.removeProperty("--cover");
        s.style.transformOrigin = "";
        delete s.dataset.covered;
      }
    };
  }, [pathname]);

  return null;
}
