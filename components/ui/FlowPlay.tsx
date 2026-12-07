"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Brings the flow diagrams to life.
 *
 * 1. Drawn in: once a diagram is in view, its shapes trace in group by group
 *    (`data-o`), cards fill once outlined, and each word follows its shape.
 * 2. Then it runs: a request travels the routes of the drawing (`data-route`)
 *    and lights each shape it reaches (`data-node`); the system diagram names
 *    the request in its ticker. Time only passes while the drawing is on screen.
 *
 * Without JavaScript or with reduced motion, the diagrams are simply complete.
 */

const SVG = "http://www.w3.org/2000/svg";
const DRAW = 520; // ms for one shape to draw in
const STAGGER = 150; // ms between groups
const TRAVEL_SPEED = 460;

const easeInOut = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

type Clock = { visible: boolean; stopped: boolean };

/** Runs `fn(progress)` every frame over `ms` of on-screen time. */
function tween(clock: Clock, ms: number, fn: (t: number) => void): Promise<void> {
  return new Promise((resolve) => {
    let elapsed = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      if (clock.stopped) return resolve();
      if (clock.visible) elapsed += Math.min(64, now - prev);
      prev = now;
      const t = Math.min(1, elapsed / ms);
      fn(t);
      if (t < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}

const wait = (clock: Clock, ms: number) => tween(clock, ms, () => {});

function visibleSvg(fig: HTMLElement) {
  return Array.from(fig.querySelectorAll<SVGSVGElement>("svg")).find(
    (s) => s.getBoundingClientRect().width > 0,
  );
}

function dot(svg: SVGSVGElement, className: string, r: number) {
  const c = document.createElementNS(SVG, "circle");
  c.setAttribute("r", String(r));
  c.setAttribute("class", className);
  c.style.opacity = "0";
  svg.appendChild(c);
  return c;
}

/** Draws one svg in, group by group: cards trace their outline, then fill; words follow. */
async function draw(svg: SVGSVGElement, clock: Clock) {
  const paths = Array.from(svg.querySelectorAll<SVGPathElement>("path[data-o]"));
  const words = Array.from(svg.querySelectorAll<SVGTextElement>("text[data-after]"));
  const groups = new Map<number, SVGPathElement[]>();
  for (const el of paths) {
    const o = Number(el.dataset.o);
    groups.set(o, [...(groups.get(o) ?? []), el]);
  }
  const keys = [...groups.keys()].sort((a, b) => a - b);
  const total = (keys.length - 1) * STAGGER + DRAW;
  const start = (o: number) => keys.indexOf(o) * STAGGER;

  await tween(clock, total, (t) => {
    const now = t * total;
    for (const o of keys) {
      const k = Math.min(1, Math.max(0, (now - start(o)) / DRAW));
      const e = easeOut(k);
      for (const el of groups.get(o)!) {
        el.style.strokeDashoffset = `${1 - e}`;
        if (k >= 1) el.dataset.on = "";
      }
    }
    for (const w of words) {
      if (now >= start(Number(w.dataset.after)) + DRAW * 0.6) w.dataset.on = "";
    }
  });
  for (const el of paths) el.dataset.on = "";
  for (const w of words) w.dataset.on = "";
}

function complete(svg: SVGSVGElement) {
  svg
    .querySelectorAll<SVGPathElement>("path[data-o]")
    .forEach((p) => (p.style.strokeDashoffset = "0"));
  svg.querySelectorAll<SVGTextElement>("text[data-after]").forEach((w) => (w.dataset.on = ""));
}

function light(svg: SVGSVGElement, node: string, ms = 1100) {
  const el = svg.querySelector<SVGPathElement>(`[data-node="${node}"]`);
  if (!el) return;
  el.dataset.lit = "";
  window.setTimeout(() => delete el.dataset.lit, ms);
}

/** Moves a request along a route; `onProgress` sees how far it has gone. */
async function travel(
  svg: SVGSVGElement,
  clock: Clock,
  key: string,
  onProgress?: (t: number) => void,
  speed = TRAVEL_SPEED,
  ease = easeInOut,
) {
  const route = svg.querySelector<SVGPathElement>(`path[data-route="${key}"]`);
  if (!route) return;
  const len = route.getTotalLength();
  const halo = dot(svg, "flow-halo", 9);
  const core = dot(svg, "flow-packet", 4.5);
  await tween(clock, Math.max(320, (len / speed) * 1000), (t) => {
    const e = ease(t);
    const p = route.getPointAtLength(len * e);
    for (const c of [halo, core]) {
      c.setAttribute("cx", String(p.x));
      c.setAttribute("cy", String(p.y));
      c.style.opacity = t > 0.96 ? String((1 - t) * 25) : "1";
    }
    onProgress?.(e);
  });
  halo.remove();
  core.remove();
}

/** The system diagram at work: one request at a time, each to a different agent. */
async function runSystem(fig: HTMLElement, clock: Clock) {
  const ticker = fig.querySelector<HTMLElement>("[data-ticker]");
  const requests = JSON.parse(
    fig.querySelector<HTMLElement>("[data-requests]")?.dataset.requests ?? "[]",
  ) as string[];
  const n = Number(fig.dataset.n) || 1;
  fig.dataset.live = "";
  for (let k = 0; !clock.stopped; k = (k + 1) % n) {
    const svg = visibleSvg(fig);
    if (!svg) {
      await wait(clock, 500);
      continue;
    }
    if (ticker) {
      ticker.dataset.swap = "";
      await wait(clock, 180);
      ticker.textContent = requests[k] ?? "";
      delete ticker.dataset.swap;
    }
    light(svg, "client");
    await travel(svg, clock, "in");
    light(svg, "orch");
    await wait(clock, 380);
    await travel(svg, clock, `a${k}`);
    light(svg, `agent${k}`);
    await wait(clock, 320);
    await travel(svg, clock, `t${k}`);
    light(svg, `team${k}`);
    await wait(clock, 420);
    await travel(svg, clock, `s${k}`);
    light(svg, "db");
    await wait(clock, 300);
    await travel(svg, clock, "out");
    light(svg, "client");
    await wait(clock, 1100);
  }
}

/** The steps at work: a request walks the line, station by station, and loops back. */
async function runSteps(fig: HTMLElement, clock: Clock) {
  const n = Number(fig.dataset.n) || 7;
  while (!clock.stopped) {
    const svg = visibleSvg(fig);
    if (!svg) {
      await wait(clock, 500);
      continue;
    }
    let reached = -1;
    await travel(
      svg,
      clock,
      "line",
      (t) => {
        const i = Math.floor(t * (n - 1) + 0.02);
        if (i > reached) {
          reached = i;
          light(svg, `s${i}`, 1400);
        }
      },
      150,
      (t) => t,
    );
    await travel(svg, clock, "loop", undefined, 520);
    await wait(clock, 700);
  }
}

export function FlowPlay() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const figures = Array.from(document.querySelectorAll<HTMLElement>("[data-flow]"));
    if (!figures.length) return;

    const clocks = new Map<HTMLElement, Clock>();
    const started = new Set<HTMLElement>();

    const start = async (fig: HTMLElement) => {
      const clock = clocks.get(fig)!;
      const svg = visibleSvg(fig);
      for (const s of fig.querySelectorAll<SVGSVGElement>("svg")) if (s !== svg) complete(s);
      if (svg) await draw(svg, clock);
      if (clock.stopped) return;
      await wait(clock, 500);
      if (fig.dataset.flow === "system") await runSystem(fig, clock);
      else await runSteps(fig, clock);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const fig = e.target as HTMLElement;
          const clock = clocks.get(fig);
          if (!clock) continue;
          clock.visible = e.isIntersecting;
          if (e.intersectionRatio >= 0.45 && !started.has(fig)) {
            started.add(fig);
            void start(fig);
          }
        }
      },
      { threshold: [0, 0.45] },
    );

    for (const fig of figures) {
      clocks.set(fig, { visible: false, stopped: false });
      fig.dataset.flowReady = "";
      io.observe(fig);
    }

    return () => {
      io.disconnect();
      for (const [fig, clock] of clocks) {
        clock.stopped = true;
        delete fig.dataset.flowReady;
        delete fig.dataset.live;
        fig.querySelectorAll(".flow-halo, .flow-packet").forEach((el) => el.remove());
        fig.querySelectorAll<SVGElement>("path, text").forEach((el) => {
          el.style.strokeDashoffset = "";
          delete el.dataset.on;
          delete el.dataset.lit;
        });
      }
    };
  }, [pathname]);

  return null;
}
