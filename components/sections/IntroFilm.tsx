"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BAR } from "@/lib/brand/wordmark";
import styles from "./IntroFilm.module.css";

/**
 * The home page's intro film: one continuous shot, no cuts, about eighteen seconds.
 *
 * The logo's bar leaves its slot and becomes a pen. The camera follows it across a
 * blueprint: it marks a real problem (an example: messages nobody answers), draws
 * the system that answers them while a message runs through it, pulls back to show
 * that same system as a lesson, folds it into a product, and flies back into the
 * logo. The last frame is the first, so the loop has no seam.
 *
 * Everything is a pure function of time (`frame(t)`), so it can pause, follow the
 * mouse a little, and be rendered frame by frame to video (?film=render).
 * Sizes are in world units: CSS turns one unit into `--u` pixels.
 */
const T = 18000;

/* ---------- The world, in units, left to right (mirrored for Arabic). ---------- */
const LOGO_W = 640;
const LOGO_K = LOGO_W / 321.18;
const LOGO_H = 100 * LOGO_K;
const SLOT = {
  x: -LOGO_W / 2 + (BAR.x + BAR.width / 2) * LOGO_K,
  y: -LOGO_H / 2 + (BAR.y + BAR.height / 2) * LOGO_K,
  w: BAR.width * LOGO_K,
  h: BAR.height * LOGO_K,
};

const PILE = { x: 1500, right: 1690 };
const NODES = [
  { key: "classify", x: 1950, w: 140 },
  { key: "draft", x: 2300, w: 140 },
  { key: "review", x: 2650, w: 180 },
] as const;
const OUT = { x: 3120, w: 380, left: 2930 };
const FRAME = { left: 1290, right: 3360, top: -190, bottom: 190 };
const FRAME_X = (FRAME.left + FRAME.right) / 2;
const FRAME_W = FRAME.right - FRAME.left;
const WIRES = [
  [PILE.right, NODES[0].x - NODES[0].w / 2],
  [NODES[0].x + NODES[0].w / 2, NODES[1].x - NODES[1].w / 2],
  [NODES[1].x + NODES[1].w / 2, NODES[2].x - NODES[2].w / 2],
  [NODES[2].x + NODES[2].w / 2, OUT.left],
] as const;

/** The pen draws the wires at an even pace: when does it reach x? */
const DRAW = { from: 5800, to: 8000, x0: PILE.right, x1: OUT.left };
const reach = (x: number) =>
  DRAW.from + ((x - DRAW.x0) / (DRAW.x1 - DRAW.x0)) * (DRAW.to - DRAW.from);

const STEP_TIMES = [10800, 11500, 12200, 12900];

/** On-screen lines: when each comes in and goes out. */
const LINES = [
  { in: 2700, out: 5700 },
  { in: 6000, out: 9700 },
  { in: 10200, out: 13600 },
  { in: 13900, out: 15300 },
];

/* ---------- Easing and keyframes ---------- */
type Ease = "l" | "io" | "o" | "back";
const EASE: Record<Ease, (p: number) => number> = {
  l: (p) => p,
  io: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  o: (p) => 1 - Math.pow(1 - p, 3),
  back: (p) => 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2),
};
const clamp = (p: number) => Math.min(1, Math.max(0, p));
/** Progress of t through [a, b], 0..1. */
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

/** A keyframe: time, values, and the easing used to arrive at it. */
type Key = [number, number[], Ease?];
function track(keys: Key[], t: number): number[] {
  if (t <= keys[0]![0]) return keys[0]![1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, ease = "io"] = keys[i]!;
    const [t0, v0] = keys[i - 1]!;
    if (t <= t1) {
      const p = EASE[ease](seg(t, t0, t1));
      return v0.map((v, j) => v + (v1[j]! - v) * p);
    }
  }
  return keys[keys.length - 1]![1];
}

type Layout = { portrait: boolean };

/** A length in world units: CSS sets --u (pixels per unit) from the film's size. */
const U = (n: number) => `calc(var(--u) * ${Math.round(n * 100) / 100})`;

/** Camera: centre x, centre y (units) and zoom. */
function camera(t: number, { portrait }: Layout) {
  const wide = portrait ? 0.32 : 0.6;
  const product = portrait ? 0.7 : 1;
  const home = [0, portrait ? 60 : 40, 1];
  return track(
    [
      [0, home],
      [1500, home, "l"],
      [3000, [PILE.x, 0, 1.15]],
      [5600, [PILE.x + 40, 0, 1.15], "l"],
      [8200, [portrait ? 2800 : 2700, 0, 1.1]],
      [9400, [portrait ? 3120 : 3050, 0, 1.1]],
      [10600, [FRAME_X, -30, wide]],
      [13600, [FRAME_X, -30, wide], "l"],
      [14300, [FRAME_X, 0, product]],
      [15200, [FRAME_X, 0, product], "l"],
      [16400, home],
      [T, home, "l"],
    ],
    t,
  );
}

/**
 * The pen: centre x, centre y, width, height (units). The world is mirrored for
 * Arabic but the logo is not, so the slot's x is given pre-mirrored (`flip`).
 */
function penKeys(flip: number): Key[] {
  const sx = SLOT.x * flip;
  const SLOT_V = [sx, SLOT.y, SLOT.w, SLOT.h];
  return [
    [0, SLOT_V],
    [1600, SLOT_V, "l"],
    [1900, [sx, -LOGO_H / 2 - 50, SLOT.w, SLOT.h], "o"],
    [2800, [PILE.x - 120, -205, 60, 14]],
    [3300, [PILE.x + 120, -205, 60, 14], "l"],
    [4200, [PILE.right, 0, 40, 12]],
    [DRAW.from, [PILE.right, 0, 40, 12], "l"],
    [DRAW.to, [OUT.left, 0, 40, 12], "l"],
    [8400, [OUT.x, 100, 60, 12]],
    [9800, [OUT.x, 100, 60, 12], "l"],
    [10600, [FRAME.left, FRAME.top, 50, 14]],
    [STEP_TIMES[0]!, [FRAME.left, FRAME.top, 50, 14], "l"],
    [11300, [FRAME.left + FRAME_W / 4, FRAME.top, 50, 14]],
    [STEP_TIMES[1]!, [FRAME.left + FRAME_W / 4, FRAME.top, 50, 14], "l"],
    [12000, [FRAME_X, FRAME.top, 50, 14]],
    [STEP_TIMES[2]!, [FRAME_X, FRAME.top, 50, 14], "l"],
    [12700, [FRAME.left + (FRAME_W * 3) / 4, FRAME.top, 50, 14]],
    [STEP_TIMES[3]!, [FRAME.left + (FRAME_W * 3) / 4, FRAME.top, 50, 14], "l"],
    [13400, [FRAME.right, FRAME.top, 50, 14]],
    [13700, [FRAME.right, FRAME.top, 50, 14], "l"],
    [14300, [FRAME_X + 115, 34, 44, 12]],
    [15200, [FRAME_X + 115, 34, 44, 12], "l"],
    [16000, [sx, -LOGO_H / 2 - 50, SLOT.w, SLOT.h]],
    [16400, SLOT_V, "back"],
    [T, SLOT_V, "l"],
  ];
}

export type FilmCopy = {
  play: string;
  pause: string;
  company: string;
  units: string;
  example: string;
  messages: string[];
  nodes: { classify: string; draft: string; review: string; reply: string };
  category: string;
  reply: string;
  reviewed: string;
  lesson: string;
  steps: string[];
  product: string;
  lines: { line: string; tag: string }[];
};

export function IntroFilm({ copy, dir }: { copy: FilmCopy; dir: "ltr" | "rtl" }) {
  const root = useRef<HTMLDivElement>(null);
  const els = useRef<Record<string, HTMLElement | null>>({});
  const reg = useCallback(
    (key: string) => (node: HTMLElement | null) => {
      els.current[key] = node;
    },
    [],
  );

  const [userPaused, setUserPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [started, setStarted] = useState(false);
  const reduced = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
  const render = useSyncExternalStore(noop, getRenderMode, () => false);
  const resting = reduced && !started;
  const running = !userPaused && visible && !resting && !render;

  const time = useRef(0);
  const mouse = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const replyChars = useRef(Array.from(copy.reply));
  const mx = (x: number) => (dir === "rtl" ? -x : x);
  const pen0 = useRef(penKeys(dir === "rtl" ? -1 : 1));

  /** Draws the frame at time t. */
  const frame = useCallback(
    (t: number) => {
      const e = els.current;
      const film = root.current;
      if (!film) return;
      const W = film.clientWidth;
      const H = film.clientHeight;
      const portrait = W < H;
      const u = portrait ? Math.min(W / 760, H / 1150) : Math.min(W / 1600, H / 900);
      const [cx, cy, s] = camera(t, { portrait });
      const m = mouse.current;
      const ox = W / 2 + m.x * 14;
      const oy = H * (portrait ? 0.38 : 0.42) + m.y * 10;

      const world = e.world;
      if (world) {
        world.style.transform = `translate(${m.x * 14}px, ${m.y * 10}px) scale(${s}) translate(${U(-mx(cx!))}, ${U(-cy!)})`;
      }
      const stage = e.stage;
      if (stage) {
        const g = 32 * s! * u;
        stage.style.backgroundSize = `${g}px ${g}px`;
        stage.style.backgroundPosition = `${ox - mx(cx!) * u * s! - m.x * 6}px ${oy - cy! * u * s! - m.y * 4}px`;
      }

      const show = (key: string, o: number, scale?: number) => {
        const el = e[key];
        if (!el) return;
        el.style.opacity = String(o);
        if (scale !== undefined) el.style.scale = String(scale);
      };
      const pop = (key: string, at: number, out = 1e9) => {
        const p = seg(t, at, at + 260) * (1 - seg(t, out, out + 300));
        show(key, p, 0.7 + 0.3 * EASE.o(p));
      };
      const reveal = (key: string, p: number) => {
        const el = e[key];
        if (el) el.style.scale = `${p} 1`;
      };

      // The logo's line: there at the start, back at the end.
      const company = t < 9000 ? 1 - seg(t, 1400, 1700) : seg(t, 16300, 16800);
      show("company", company);

      // The pen.
      const [px, py, pw, ph] = track(pen0.current, t);
      const pen = e.pen;
      if (pen) {
        pen.style.left = U(mx(px!));
        pen.style.top = U(py!);
        pen.style.width = U(pw!);
        pen.style.height = U(ph!);
        const blink = (t > 500 && t < 750) || (t > 1000 && t < 1250);
        pen.style.opacity = blink ? "0" : "1";
        pen.dataset.gold = t > 9700 && t < 13650 ? "true" : "false";
      }

      // Everything the pen builds collapses into the product, then clears for the loop.
      const fold = EASE.io(seg(t, 13700, 14200));
      const group = e.group;
      if (group) {
        group.style.scale = String(1 - 0.88 * fold);
        group.style.opacity = String(t < 1000 ? 0 : 1 - seg(t, 13900, 14200));
      }

      // The problem: an example, then the messages pile up.
      pop("example", 2700, 10000);
      reveal("underline", seg(t, 2800, 3300));
      show("underline", 1 - seg(t, 10000, 10300));
      copy.messages.forEach((_, i) => pop(`msg${i}`, 3000 + i * 170));
      const picked = e.msg0;
      if (picked) picked.dataset.picked = t > 5500 && t < 13700 ? "true" : "false";

      // The system: wires drawn by the pen, nodes appear as it passes.
      const penX = px!;
      WIRES.forEach(([a, b], i) => reveal(`wire${i}`, clamp((penX - a) / (b - a))));
      NODES.forEach((n, i) => pop(`node${i}`, reach(n.x - n.w / 2) - 80));
      pop("category", reach(NODES[0].x) + 300);
      const token = e.token;
      if (token) {
        const p = seg(t, 6300, 8300);
        token.style.left = U(mx(PILE.right + (OUT.left - PILE.right) * p));
        token.style.opacity = String(p > 0 && p < 1 ? 1 : 0);
      }
      pop("output", 8000);
      const reply = e.reply;
      if (reply) {
        const n = Math.round(replyChars.current.length * seg(t, 8200, 9400));
        const text = replyChars.current.slice(0, n).join("");
        if (reply.textContent !== text) reply.textContent = text;
      }
      pop("reviewed", 9500);

      // The lesson: the frame, the steps, and the gold bar the pen draws along the top.
      show("frame", seg(t, 10000, 10600));
      show("lesson", seg(t, 10500, 10800));
      reveal("progress", t < STEP_TIMES[0]! ? 0 : clamp((penX - FRAME.left) / FRAME_W));
      STEP_TIMES.forEach((at, i) => {
        pop(`step${i}`, at - 150);
        const step = e[`step${i}`];
        if (step) step.dataset.now = t >= at && t < (STEP_TIMES[i + 1] ?? 13600) ? "true" : "false";
      });

      // The product.
      pop("product", 14100, 15300);
      pop("ghost0", 14250, 15200);
      pop("ghost1", 14350, 15100);

      // On-screen lines, wiped in by the bar.
      LINES.forEach((l, i) => {
        const box = e[`line${i}`];
        const words = e[`words${i}`];
        const wipe = e[`wipe${i}`];
        if (!box || !words || !wipe) return;
        const p = seg(t, l.in, l.in + 620);
        const live = t >= l.in && t < l.out;
        box.style.opacity = live ? String(1 - seg(t, l.out - 260, l.out)) : "0";
        box.style.visibility = live ? "visible" : "hidden";
        words.style.color = p >= 0.5 ? "" : "transparent";
        wipe.style.transformOrigin =
          p < 0.5 ? "var(--origin-start) center" : "var(--origin-end) center";
        wipe.style.scale = `${p < 0.5 ? p * 2 : (1 - p) * 2} 1`;
        show(`tag${i}`, seg(t, l.in + 250, l.in + 550));
      });

      const bar = e.time;
      if (bar) bar.style.scale = `${t / T} 1`;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [copy, dir],
  );

  // First frame, and redraw on resize.
  useEffect(() => {
    frame(time.current);
    const onResize = () => frame(time.current);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [frame]);

  // Hold still while off screen or in a background tab.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let onScreen = true;
    const update = () => setVisible(onScreen && document.visibilityState === "visible");
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = !!entry?.isIntersecting;
        update();
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  // The mouse tilts the plane a little (pointer devices only).
  useEffect(() => {
    const el = root.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (event: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.current.tx = ((event.clientX - r.left) / r.width - 0.5) * 2;
      mouse.current.ty = ((event.clientY - r.top) / r.height - 0.5) * 2;
    };
    const onLeave = () => {
      mouse.current.tx = 0;
      mouse.current.ty = 0;
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Play.
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let id = 0;
    const tick = (now: number) => {
      time.current = (time.current + Math.min(now - last, 100)) % T;
      last = now;
      const m = mouse.current;
      m.x += (m.tx - m.x) * 0.06;
      m.y += (m.ty - m.y) * 0.06;
      frame(time.current);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [running, frame]);

  // Frame-exact seeking, only for rendering the film to a video file (?film=render).
  useEffect(() => {
    if (!render) return;
    const w = window as unknown as { __filmSeek?: (ms: number) => void; __filmTotal?: number };
    w.__filmTotal = T;
    w.__filmSeek = (ms: number) => {
      time.current = ((ms % T) + T) % T;
      frame(time.current);
    };
  }, [render, frame]);

  const toggle = () => {
    if (resting) {
      time.current = 0;
      setStarted(true);
      setUserPaused(false);
      return;
    }
    setUserPaused((p) => !p);
  };

  const paused = !running && !render;
  const at = (x: number, y: number) => ({ left: U(mx(x)), top: U(y) });
  const span = (a: number, b: number, y: number) => ({
    left: U(Math.min(mx(a), mx(b))),
    top: U(y),
    width: U(Math.abs(b - a)),
  });

  return (
    <div
      ref={root}
      className={styles.film}
      data-paused={paused || undefined}
      data-render={render || undefined}
    >
      <div ref={reg("stage")} className={styles.stage} aria-hidden="true">
        <div ref={reg("world")} className={styles.world}>
          {/* The logo, without its bar: the bar is the pen. */}
          <div className={styles.item} style={at(0, 0)}>
            <Image
              src="/brand/film/for-wordmark-bone.svg"
              alt=""
              width={LOGO_W}
              height={Math.round(LOGO_H)}
              priority
              unoptimized
              className={styles.logo}
            />
          </div>
          <div
            ref={reg("company")}
            className={`${styles.item} ${styles.company}`}
            style={at(0, 168)}
          >
            <p className={styles.companyLine}>{copy.company}</p>
            <p className={styles.units}>{copy.units}</p>
          </div>

          <div
            ref={reg("group")}
            className={styles.group}
            style={{ transformOrigin: `${U(mx(FRAME_X))} 0` }}
          >
            {/* Lesson frame and steps (seen when the camera pulls back). */}
            <div
              ref={reg("frame")}
              className={styles.frame}
              style={{
                left: U(Math.min(mx(FRAME.left), mx(FRAME.right))),
                top: U(FRAME.top),
                width: U(FRAME_W),
                height: U(FRAME.bottom - FRAME.top),
              }}
            />
            <span
              ref={reg("progress")}
              className={styles.progressBar}
              style={span(FRAME.left, FRAME.right, FRAME.top)}
            />
            <span
              ref={reg("lesson")}
              className={`${styles.item} ${styles.lessonLabel}`}
              style={at(FRAME.left + 150, FRAME.bottom + 40)}
            >
              {copy.lesson}
            </span>
            {copy.steps.map((step, i) => (
              <span
                key={step}
                ref={reg(`step${i}`)}
                className={`${styles.item} ${styles.step}`}
                style={at(FRAME.left + (FRAME_W * (i + 0.5)) / 4, FRAME.top - 62)}
              >
                <span className={styles.stepNo}>{String(i + 1).padStart(2, "0")}</span>
                {step}
              </span>
            ))}

            {/* The problem. */}
            <span
              ref={reg("example")}
              className={`${styles.item} ${styles.example}`}
              style={at(PILE.x, -232)}
            >
              {copy.example}
            </span>
            <span
              ref={reg("underline")}
              className={styles.underline}
              style={span(PILE.x - 120, PILE.x + 120, -205)}
            />
            {copy.messages.map((msg, i) => (
              <span
                key={msg}
                ref={reg(`msg${i}`)}
                className={`${styles.item} ${styles.message}`}
                style={{
                  ...at(PILE.x + (i % 2 ? -14 : 12), (i - 2) * 66),
                  rotate: `${(i % 3) - 1}deg`,
                  zIndex: 5 - i,
                }}
              >
                {msg}
              </span>
            ))}

            {/* The system. */}
            {WIRES.map(([a, b], i) => (
              <span key={a} ref={reg(`wire${i}`)} className={styles.wire} style={span(a, b, 0)} />
            ))}
            <span ref={reg("token")} className={styles.token} style={at(PILE.right, 0)} />
            {NODES.map((n, i) => (
              <span
                key={n.key}
                ref={reg(`node${i}`)}
                className={`${styles.item} ${styles.node}`}
                data-model={n.key === "draft" || undefined}
                style={{ ...at(n.x, 0), width: U(n.w) }}
              >
                {copy.nodes[n.key]}
              </span>
            ))}
            <span
              ref={reg("category")}
              className={`${styles.item} ${styles.chip}`}
              style={at(NODES[0].x, 62)}
            >
              {copy.category}
            </span>
            <div
              ref={reg("output")}
              className={`${styles.item} ${styles.output}`}
              style={{ ...at(OUT.x, 0), width: U(OUT.w) }}
            >
              <span className={styles.outputLabel}>{copy.nodes.reply}</span>
              <p ref={reg("reply")} className={styles.reply} />
              <span ref={reg("reviewed")} className={styles.reviewed}>
                {copy.reviewed}
              </span>
            </div>
          </div>

          {/* The product. */}
          <span
            ref={reg("ghost1")}
            className={`${styles.item} ${styles.product} ${styles.ghost}`}
            style={at(FRAME_X + 28, -28)}
          />
          <span
            ref={reg("ghost0")}
            className={`${styles.item} ${styles.product} ${styles.ghost}`}
            style={at(FRAME_X + 14, -14)}
          />
          <span
            ref={reg("product")}
            className={`${styles.item} ${styles.product}`}
            style={at(FRAME_X, 0)}
          >
            {copy.product}
          </span>

          <span
            ref={reg("pen")}
            className={styles.pen}
            style={{ left: U(SLOT.x), top: U(SLOT.y), width: U(SLOT.w), height: U(SLOT.h) }}
          />
        </div>

        {/* On-screen lines. */}
        <div className={styles.lines}>
          {copy.lines.map((l, i) => (
            <div
              key={l.line}
              ref={reg(`line${i}`)}
              className={styles.line}
              data-accent={i === 2 ? "academy" : undefined}
            >
              <span ref={reg(`tag${i}`)} className={styles.tag}>
                {l.tag}
              </span>
              <p className={styles.lineText}>
                <span ref={reg(`words${i}`)} className={styles.words}>
                  {l.line}
                  <span ref={reg(`wipe${i}`)} className={styles.wipe} />
                </span>
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.controls}>
        <span className={styles.timeline} aria-hidden="true">
          <span ref={reg("time")} />
        </span>
        <button
          type="button"
          className={styles.toggle}
          onClick={toggle}
          aria-label={paused ? copy.play : copy.pause}
        >
          <span className={styles.icon} data-icon={paused ? "play" : "pause"} />
        </button>
      </div>
    </div>
  );
}

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function noop() {
  return () => {};
}

function getRenderMode() {
  return new URLSearchParams(window.location.search).get("film") === "render";
}
