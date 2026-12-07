"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Draws the hand-drawn diagrams as they scroll in, like a pen on paper: each
 * stroke in its order (data-o), each word once its shape is drawn (data-after).
 * Scroll position sets the progress, so scrolling back un-draws.
 *
 * Without JavaScript or with reduced motion, the drawings are simply complete.
 */
export function SketchDraw() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const figures = Array.from(document.querySelectorAll<HTMLElement>("[data-sketch]"));
    if (!figures.length) return;

    type Item = { el: SVGElement; at: number };
    type Drawing = { fig: HTMLElement; svgs: { svg: SVGSVGElement; paths: Item[]; words: Item[]; n: number }[]; last: number };

    const drawings: Drawing[] = figures.map((fig) => ({
      fig,
      last: -1,
      svgs: Array.from(fig.querySelectorAll<SVGSVGElement>("svg")).map((svg) => {
        const n = Number(svg.dataset.steps) || 1;
        const paths = Array.from(svg.querySelectorAll<SVGPathElement>("path[data-o]")).map((el) => ({
          el,
          at: Number(el.dataset.o),
        }));
        const words = Array.from(svg.querySelectorAll<SVGTextElement>("text[data-after]")).map((el) => ({
          el,
          at: Number(el.dataset.after),
        }));
        return { svg, paths, words, n };
      }),
    }));

    const paint = (d: Drawing, p: number) => {
      for (const s of d.svgs) {
        // Each stroke takes a short window; windows overlap so the pen never stops.
        const span = Math.min(0.35, 2.2 / s.n);
        const stride = s.n > 1 ? (1 - span) / (s.n - 1) : 0;
        const local = (at: number) => Math.min(1, Math.max(0, (p - at * stride) / span));
        for (const { el, at } of s.paths) {
          el.style.strokeDashoffset = `${1 - local(at)}`;
        }
        for (const { el, at } of s.words) {
          el.style.opacity = local(at) > 0.6 ? "1" : "0";
        }
      }
    };

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const rects = drawings.map((d) => d.fig.getBoundingClientRect());
      drawings.forEach((d, i) => {
        const r = rects[i]!;
        // Starts when the top passes 85% of the screen; done when the bottom reaches 90%.
        const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / Math.max(1, r.height - vh * 0.05)));
        const q = Math.round(p * 500) / 500;
        if (q === d.last) return;
        d.last = q;
        paint(d, q);
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    for (const d of drawings) d.fig.dataset.sketchReady = "";
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      for (const d of drawings) {
        delete d.fig.dataset.sketchReady;
        d.fig.querySelectorAll<SVGElement>("path, text").forEach((el) => {
          el.style.strokeDashoffset = "";
          el.style.opacity = "";
        });
      }
    };
  }, [pathname]);

  return null;
}
