"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { BAR } from "@/lib/brand/wordmark";
import styles from "./IntroFilm.module.css";

/**
 * The home page's intro film, about 21 seconds, one continuous shot.
 *
 * The FOR logo opens: its three letters become a building drawn as a plan (two
 * floors and a side panel), and its bar becomes the pen that draws the ground.
 * A light from above shows each floor's story: FOR Academy (students come in,
 * build a project, leave for the job market), then FOR Tech (a meeting with a
 * client, a system on the whiteboard, services leaving the floor). Then the whole
 * building lights up and folds back into the FOR logo, as wide as the building.
 * The last frame is the first, so it loops. While the logo is on screen,
 * scrolling hands it over to the logo in the site header (it shrinks and moves
 * up into it) and the film holds still until the page is back at the top.
 *
 * It is a plan ("Plan v1"), not a record: nothing in it claims students or
 * clients that do not exist yet.
 *
 * Everything is a pure function of time (`frame(t)`), so it can pause, follow
 * the mouse a little, and be rendered frame by frame to video (?film=render).
 * Sizes are in world units; CSS turns one unit into `--u` pixels.
 */
const T = 21000;

/* ---------- Geometry (world units, left to right; mirrored for Arabic) ---------- */
const LOGO_W = 640;
const LOGO_K = LOGO_W / 321.18;
const LOGO_H = 100 * LOGO_K;
const lx = (x: number) => -LOGO_W / 2 + x * LOGO_K;
const ly = (y: number) => -LOGO_H / 2 + y * LOGO_K;
/** Half the logo's height: the company line sits this far below its centre, plus a gap. */
const COMPANY_Y = LOGO_H / 2;
const SLOT = {
  x: lx(BAR.x + BAR.width / 2),
  y: ly(BAR.y + BAR.height / 2),
  w: BAR.width * LOGO_K,
  h: BAR.height * LOGO_K,
};

type Box = [number, number, number, number]; // left, top, right, bottom
/** The letters' boxes in the logo (from the wordmark's glyph outlines). */
const GLYPHS: Box[] = [
  [lx(5.6), ly(0), lx(73.9), ly(100)], // F
  [lx(75.6), ly(-1), lx(170.9), ly(101)], // O
  [lx(199.7), ly(0), lx(256.8), ly(100)], // R
];

const B = { left: -700, right: 200, top: -180, mid: 60, ground: 300 };
const FLOOR2: Box = [B.left, B.top, B.right, B.mid];
const FLOOR1: Box = [B.left, B.mid, B.right, B.ground];

type Layout = {
  portrait: boolean;
  panel: Box;
  ground: [number, number];
  home: number[];
  whole: number[];
  academy: number[];
  tech: number[];
  dock: (i: number) => [number, number];
  park: [number, number];
  /** The logo's size, as a multiple of LOGO_W (the CSS sets the same as --big). */
  big: number;
};

const LANDSCAPE: Layout = {
  portrait: false,
  panel: [420, B.top, 860, B.ground],
  ground: [-820, 940],
  home: [0, 40, 1],
  whole: [80, 30, 0.95],
  academy: [80, 90, 1.02],
  tech: [80, -40, 1.02],
  dock: (i) => [320, -140 + i * 62],
  park: [B.right, B.top - 8],
  big: 1.45,
};

const PORTRAIT: Layout = {
  portrait: true,
  panel: [-570, 380, 70, 690],
  ground: [-760, 260],
  home: [0, 60, 1],
  whole: [-250, 240, 0.78],
  academy: [-250, 300, 0.8],
  tech: [-250, 170, 0.8],
  dock: (i) => [-250 + (i - 1) * 290, -300],
  park: [B.right, B.top - 8],
  big: 1,
};

/* Academy floor. */
const DESKS = [-470, -270, -70];
const SEATS = DESKS.map((d) => d - 46);
const ENTRY_X = -790;
const OUTSIDE_X = 250;
const PROGRESS = { left: -620, right: 120, y: 104 };

/* Tech floor. */
const TABLE = { left: -430, right: -150, y: 0 };
const BOARD: Box = [-400, -160, -190, -78];
const BOARD_BOXES = [-370, -295, -220];

/* ---------- Easing and keyframes ---------- */
type Ease = "l" | "io" | "o" | "back";
const EASE: Record<Ease, (p: number) => number> = {
  l: (p) => p,
  io: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  o: (p) => 1 - Math.pow(1 - p, 3),
  back: (p) => 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2),
};
const clamp = (p: number) => Math.min(1, Math.max(0, p));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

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

function camera(t: number, L: Layout) {
  return track(
    [
      [0, L.home],
      [1500, L.home, "l"],
      [2600, L.whole],
      [3200, L.whole, "l"],
      [3900, L.academy],
      [9900, L.academy, "l"],
      [10600, L.tech],
      [16400, L.tech, "l"],
      [17200, L.whole],
      [17900, L.whole, "l"],
      [18900, L.home],
      [T, L.home, "l"],
    ],
    t,
  );
}

/** The pen: centre x, centre y, width, height. `sx` is the slot's x, given pre-mirrored. */
function penKeys(L: Layout, sx: number): Key[] {
  const k = L.big;
  const slot = [sx * k, SLOT.y * k, SLOT.w * k, SLOT.h * k];
  const above = [sx * k, ly(0) * k - 60, SLOT.w * k, SLOT.h * k];
  const park = [L.park[0], L.park[1], 40, 12];
  const [g0, g1] = L.ground;
  return [
    [0, slot],
    [1300, slot, "l"],
    [1600, above, "o"],
    [2300, [g0, B.ground, 40, 12]],
    [3000, [g1, B.ground, 40, 12], "l"],
    [3400, park],
    [5000, park, "l"],
    [5400, [PROGRESS.left, PROGRESS.y, 34, 12]],
    [7200, [PROGRESS.right, PROGRESS.y, 34, 12], "l"],
    [7700, park],
    [10700, park, "l"],
    [11100, [BOARD[0] + 10, -118, 30, 10]],
    [12100, [BOARD[2] - 10, -118, 30, 10], "l"],
    [12500, park],
    [17900, park, "l"],
    [18700, above],
    [19000, slot, "back"],
    [T, slot, "l"],
  ];
}

/** A person, drawn like the scale figures on an architect's plan. Feet at the bottom. */
function Figure({ dashed = false }: { dashed?: boolean }) {
  return (
    <svg viewBox="0 0 44 120" className={styles.figureSvg} data-dashed={dashed || undefined}>
      <circle cx="22" cy="13" r="10" />
      <path d="M9 74 Q9 34 22 34 Q35 34 35 74 L32 76 L12 76 Z" />
      <line x1="16" y1="76" x2="15" y2="118" />
      <line x1="28" y1="76" x2="29" y2="118" />
    </svg>
  );
}

export type FilmCopy = {
  play: string;
  pause: string;
  company: string;
  units: string;
  plan: string[];
  academy: { tag: string; title: string; body: string; steps: string[]; exit: string };
  tech: { tag: string; title: string; body: string; services: string[]; client: string };
};

/** A length in world units: CSS sets --u (pixels per unit) from the film's size. */
const U = (n: number) => `calc(var(--u) * ${Math.round(n * 100) / 100})`;
/** A length scaled with the logo (--big), for the first frame before the script runs. */
const UB = (n: number) => `calc(var(--u) * var(--big) * ${Math.round(n * 100) / 100})`;
/** Position by transform, not left/top, so moving parts never shift layout. */
const move = (x: number, y: number) => `translate(${U(x)}, ${U(y)})`;

export function IntroFilm({ copy, dir }: { copy: FilmCopy; dir: "ltr" | "rtl" }) {
  const root = useRef<HTMLDivElement>(null);
  const els = useRef<Record<string, HTMLElement | SVGElement | null>>({});
  const reg = useCallback(
    (key: string) => (node: HTMLElement | SVGElement | null) => {
      els.current[key] = node;
    },
    [],
  );

  const [userPaused, setUserPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [started, setStarted] = useState(false);
  const reduced = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
  const render = useSyncExternalStore(noop, getRenderMode, () => false);
  const mounted = useSyncExternalStore(noop, yes, () => false);
  const resting = reduced && !started;
  const running = !userPaused && visible && !resting && !render;

  const time = useRef(0);
  const mouse = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const flip = dir === "rtl" ? -1 : 1;
  const mx = useCallback((x: number) => x * flip, [flip]);

  const frame = useCallback(
    (t: number) => {
      const e = els.current;
      const film = root.current;
      if (!film) return;
      const W = film.clientWidth;
      const H = film.clientHeight;
      const L = W < H ? PORTRAIT : LANDSCAPE;
      const u = L.portrait ? Math.min(W / 760, H / 1150) : Math.min(W / 1600, H / 900);
      const [cx, cy, s] = camera(t, L);
      const m = mouse.current;

      const world = e.world as HTMLElement | undefined;
      if (world) {
        world.style.transform = `translate(${m.x * 14}px, ${m.y * 10}px) scale(${s}) translate(${U(-mx(cx!))}, ${U(-cy!)})`;
      }
      const stage = e.stage as HTMLElement | undefined;
      if (stage) {
        const ox = W / 2 + m.x * 14;
        const oy = H * (L.portrait ? 0.38 : 0.42) + m.y * 10;
        const g = 32 * s! * u;
        stage.style.backgroundSize = `${g}px ${g}px`;
        stage.style.backgroundPosition = `${ox - mx(cx!) * u * s! - m.x * 6}px ${oy - cy! * u * s! - m.y * 4}px`;
      }

      const css = (key: string, props: Record<string, string>) => {
        const el = e[key];
        if (!el) return;
        for (const [k, v] of Object.entries(props)) el.style.setProperty(k, v);
      };
      const op = (key: string, o: number) =>
        css(key, { opacity: String(Math.round(o * 1000) / 1000) });
      const place = (key: string, x: number, y: number) => css(key, { transform: move(mx(x), y) });
      const box = (key: string, [l, tp, r, b]: Box) =>
        css(key, {
          transform: move(Math.min(mx(l), mx(r)), tp),
          width: U(r - l),
          height: U(b - tp),
        });
      const reveal = (key: string, p: number) => css(key, { scale: `${p} 1` });

      /* Phases. */
      const present = seg(t, 2500, 2900) * (1 - seg(t, 17800, 18200));
      const academyLit = seg(t, 3200, 3600) * (1 - seg(t, 9600, 10000));
      const techLit = seg(t, 9900, 10300) * (1 - seg(t, 16000, 16400));
      const allLit = seg(t, 16400, 16800) * (1 - seg(t, 17800, 18200));
      const dim = 0.16 * present;

      /* The logo, its line, and the letters that become the building. */
      const k = L.big;
      op("logo", 1 - seg(t, 1300, 1600) + seg(t, 18700, 19000));
      op("company", t < 9000 ? 1 - seg(t, 1100, 1400) : seg(t, 19200, 19700));
      place("company", 0, COMPANY_Y * k + 68);
      const open = EASE.io(seg(t, 1500, 2400));
      const close = EASE.io(seg(t, 18100, 18900));
      const p = open * (1 - close);
      const targets: Box[] = [FLOOR2, FLOOR1, L.panel];
      targets.forEach((target, i) => {
        const g = GLYPHS[i]!.map((v) => v * k);
        box(`rect${i}`, g.map((v, j) => lerp(v, target[j]!, p)) as Box);
        op(`rect${i}`, seg(t, 1300, 1450) * (1 - seg(t, 18900, 19100)));
      });

      /* Light from above: a beam on the lit floor and on the panel beside it. */
      op("beamA", academyLit);
      op("beamT", techLit);
      op("beamP", Math.max(academyLit, techLit));
      op("beamAll", allLit);
      op("fillA", Math.max(academyLit, allLit));
      op("fillT", Math.max(techLit, allLit));
      const panelBeam = e.beamP;
      if (panelBeam) panelBeam.dataset.unit = techLit > academyLit ? "tech" : "academy";

      /* The plan: ground, title block, fixed parts of each floor. */
      reveal("ground", seg(t, 2300, 3000) * (1 - seg(t, 17800, 18200)));
      op("titleBlock", seg(t, 2800, 3100) * (1 - seg(t, 17800, 18100)));
      op("floorA", Math.max(dim, academyLit, allLit));
      op("floorT", Math.max(dim, techLit, allLit));

      /* The pen. */
      const [px, py, pw, ph] = track(penKeys(L, SLOT.x * flip), t);
      css("pen", {
        transform: move(mx(px!), py!),
        width: U(pw!),
        height: U(ph!),
        opacity: (t > 300 && t < 500) || (t > 700 && t < 900) ? "0" : "1",
      });
      const pen = e.pen;
      if (pen) pen.dataset.gold = t > 4900 && t < 7800 ? "true" : "false";

      /* FOR Academy: students come in, sit, build, and leave with a project. */
      const progress = clamp((px! - PROGRESS.left) / (PROGRESS.right - PROGRESS.left));
      reveal("progress", t > 5300 && t < 7300 ? progress : t >= 7300 && t < 18200 ? 1 : 0);
      copy.academy.steps.forEach((_, i) => {
        const at = 5400 + i * 450;
        op(`step${i}`, seg(t, at - 150, at + 100) * Math.max(academyLit, allLit));
      });
      SEATS.forEach((seat, i) => {
        const inAt = 3700 + i * 250;
        const outAt = 7600 + (2 - i) * 200;
        let x: number;
        let y = B.ground;
        let o: number;
        let walking = false;
        if (t < 16000) {
          if (t < inAt + 1300) {
            x = lerp(ENTRY_X, seat, EASE.o(seg(t, inAt, inAt + 1300)));
            walking = t > inAt;
          } else if (t < outAt) {
            x = seat;
          } else {
            const q = seg(t, outAt, outAt + 1500);
            x = lerp(seat, OUTSIDE_X + i * 30, q);
            walking = q < 1;
          }
          o =
            seg(t, inAt, inAt + 200) *
            (1 - seg(t, outAt + 1400, outAt + 1700)) *
            Math.max(0.2, academyLit);
        } else {
          x = seat;
          o = allLit;
        }
        if (walking) y -= Math.abs(Math.sin(t / 110 + i)) * 4;
        place(`student${i}`, x, y);
        op(`student${i}`, o);
        op(`project${i}`, t < 16000 ? seg(t, 7300, 7500) : 0);
      });
      op(
        "exit",
        Math.max(
          seg(t, 7400, 7700) * Math.max(academyLit, allLit),
          t > 9500 && t < 16400 ? dim : 0,
        ),
      );

      /* FOR Tech: a meeting, a system on the whiteboard, services leave the floor. */
      const people = Math.max(dim, techLit, allLit);
      ["founder0", "founder1", "client"].forEach((k) => op(k, people));
      op("clientLabel", seg(t, 10800, 11100) * Math.max(techLit, allLit));
      const drawn = t > 12100 && t < 18200;
      BOARD_BOXES.forEach((bx, i) =>
        op(`bbox${i}`, drawn || (t > 11000 && t <= 12100 && px! >= bx - 14) ? 1 : 0),
      );
      const wire = (a: number, b: number) =>
        drawn ? 1 : t > 11000 && t <= 12100 ? clamp((px! - a) / (b - a)) : 0;
      reveal("bwire0", wire(BOARD_BOXES[0]!, BOARD_BOXES[1]!));
      reveal("bwire1", wire(BOARD_BOXES[1]!, BOARD_BOXES[2]!));
      copy.tech.services.forEach((_, i) => {
        const at = 12900 + i * 300;
        const q = EASE.io(seg(t, at, at + 1100));
        const [dx, dy] = L.dock(i);
        place(`service${i}`, lerp(-90, dx, q), lerp(-150 + i * 62, dy, q));
        op(
          `service${i}`,
          seg(t, 12600 + i * 200, 12900 + i * 200) *
            (1 - seg(t, 17800, 18200)) *
            (t < 16000 ? 1 : Math.max(0.4, allLit)),
        );
      });

      /* The story beside the building. */
      const pa = seg(t, 3600, 4000) * (1 - seg(t, 9500, 9800));
      const pt = seg(t, 10400, 10800) * (1 - seg(t, 16000, 16300));
      css("panelA", { opacity: String(pa), translate: `0 ${(1 - pa) * 14}px` });
      css("panelT", { opacity: String(pt), translate: `0 ${(1 - pt) * 14}px` });

      const bar = e.time;
      if (bar) bar.style.scale = `${t / T} 1`;
    },
    [copy, flip, mx],
  );

  /**
   * After the end, scrolling hands the large FOR over to the header logo: a fixed
   * copy of the logo runs from the film's logo to the header's, and the header
   * logo shows again when it arrives. Scrolling back up reverses it.
   */
  const handoff = useCallback(() => {
    const e = els.current;
    const film = root.current;
    const ghost = e.handoff as HTMLElement | undefined;
    const logo = e.logo as HTMLElement | undefined;
    const site = document.querySelector<HTMLElement>("[data-site-logo] img");
    if (!film || !ghost || !logo || !site) return;
    const t = time.current;
    const active = (t >= 19000 || t < 1300) && !reduced && !render;
    const p = active ? clamp(window.scrollY / (film.clientHeight * 0.55)) : 0;
    const q = EASE.io(p);
    const moving = active && p > 0 && p < 1;
    document.documentElement.toggleAttribute("data-film-logo-away", moving);
    logo.style.visibility = moving || (active && p >= 1) ? "hidden" : "";
    if (e.pen) e.pen.style.visibility = logo.style.visibility;
    if (e.company) e.company.style.filter = active ? `opacity(${1 - clamp(p * 2.5)})` : "";
    if (!moving) {
      ghost.style.opacity = "0";
      return;
    }
    const a = logo.querySelector("img")!.getBoundingClientRect();
    const b = site.getBoundingClientRect();
    const w = lerp(a.width, b.width, q);
    const x = lerp(a.left, b.left, q);
    const y = lerp(a.top, b.top, q);
    ghost.style.width = `${a.width}px`;
    ghost.style.transform = `translate(${x}px, ${y}px) scale(${w / a.width})`;
    ghost.style.opacity = "1";
  }, [reduced, render]);

  useEffect(() => {
    window.addEventListener("scroll", handoff, { passive: true });
    window.addEventListener("resize", handoff);
    return () => {
      window.removeEventListener("scroll", handoff);
      window.removeEventListener("resize", handoff);
      document.documentElement.removeAttribute("data-film-logo-away");
    };
  }, [handoff]);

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
      // While the logo is being handed to the header (page scrolled), hold still.
      const holding = window.scrollY > 0 && (time.current >= 19000 || time.current < 1300);
      if (!holding) time.current = (time.current + Math.min(now - last, 100)) % T;
      last = now;
      const m = mouse.current;
      m.x += (m.tx - m.x) * 0.06;
      m.y += (m.ty - m.y) * 0.06;
      frame(time.current);
      handoff();
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [running, frame, handoff]);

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
  const at = (x: number, y: number) => ({ left: 0, top: 0, transform: move(mx(x), y) });
  const area = ([l, tp, r, b]: Box) => ({
    left: 0,
    top: 0,
    transform: move(Math.min(mx(l), mx(r)), tp),
    width: U(r - l),
    height: U(b - tp),
  });
  const line = (a: number, b: number, y: number) => ({
    left: U(Math.min(mx(a), mx(b))),
    top: U(y),
    width: U(Math.abs(b - a)),
  });
  /** A beam from above the frame down onto a box. */
  const beam = ([l, tp, r]: Box) => ({
    left: U(Math.min(mx(l), mx(r)) - 40),
    top: U(tp - 1400),
    width: U(r - l + 80),
    height: U(1400),
  });

  return (
    <div
      ref={root}
      className={styles.film}
      data-paused={paused || undefined}
      data-render={render || undefined}
    >
      <div ref={reg("stage")} className={styles.stage} aria-hidden="true">
        <div
          ref={reg("world")}
          className={styles.world}
          style={{ "--m": flip } as React.CSSProperties}
        >
          {/* Light. */}
          <span
            ref={reg("beamAll")}
            className={styles.beam}
            data-unit="all"
            style={beam([B.left - 40, B.top, B.right + 40, 0])}
          />
          <span
            ref={reg("beamA")}
            className={styles.beam}
            data-unit="academy"
            style={beam(FLOOR1)}
          />
          <span
            ref={reg("fillA")}
            className={styles.fill}
            data-unit="academy"
            style={area(FLOOR1)}
          />
          <span ref={reg("beamT")} className={styles.beam} data-unit="tech" style={beam(FLOOR2)} />
          <span ref={reg("fillT")} className={styles.fill} data-unit="tech" style={area(FLOOR2)} />
          <span
            ref={reg("beamP")}
            className={`${styles.beam} ${styles.panelBeam}`}
            data-unit="academy"
          />

          {/* The plan. */}
          <span ref={reg("ground")} className={styles.ground} style={line(-820, 940, B.ground)} />
          <div ref={reg("titleBlock")} className={styles.titleBlock}>
            {copy.plan.map((cell) => (
              <span key={cell}>{cell}</span>
            ))}
          </div>

          {/* FOR Academy floor. */}
          <div ref={reg("floorA")} className={styles.floor}>
            <span className={styles.door} style={area([B.left + 8, 180, B.left + 52, B.ground])} />
            <span
              className={styles.door}
              style={area([B.right - 52, 180, B.right - 8, B.ground])}
            />
            <span
              className={styles.track}
              style={line(PROGRESS.left, PROGRESS.right, PROGRESS.y)}
            />
            <span
              ref={reg("progress")}
              className={styles.progress}
              style={line(PROGRESS.left, PROGRESS.right, PROGRESS.y)}
            />
            {copy.academy.steps.map((step, i) => (
              <span
                key={step}
                ref={reg(`step${i}`)}
                className={`${styles.item} ${styles.step}`}
                style={at(
                  PROGRESS.left + ((PROGRESS.right - PROGRESS.left) * (i + 0.5)) / 4,
                  PROGRESS.y - 26,
                )}
              >
                {step}
              </span>
            ))}
            {DESKS.map((d) => (
              <span
                key={d}
                className={styles.desk}
                style={{ ...line(d - 60, d + 60, 240), height: U(60) }}
              >
                <span className={styles.laptop} />
              </span>
            ))}
          </div>
          <span
            ref={reg("exit")}
            className={`${styles.item} ${styles.exit}`}
            style={at(OUTSIDE_X + 60, 170)}
          >
            {copy.academy.exit}
          </span>
          {SEATS.map((seat, i) => (
            <div
              key={seat}
              ref={reg(`student${i}`)}
              className={styles.person}
              style={at(ENTRY_X, B.ground)}
            >
              <Figure />
              <span ref={reg(`project${i}`)} className={styles.project} />
            </div>
          ))}

          {/* FOR Tech floor. */}
          <div ref={reg("floorT")} className={styles.floor}>
            <span
              className={styles.table}
              style={{ ...line(TABLE.left, TABLE.right, TABLE.y), height: U(B.mid - TABLE.y) }}
            />
            <span className={styles.board} style={area(BOARD)} />
            {BOARD_BOXES.map((bx, i) => (
              <span
                key={bx}
                ref={reg(`bbox${i}`)}
                className={`${styles.item} ${styles.boardBox}`}
                style={at(bx, -118)}
              />
            ))}
            <span
              ref={reg("bwire0")}
              className={styles.boardWire}
              style={line(BOARD_BOXES[0]! + 13, BOARD_BOXES[1]! - 13, -118)}
            />
            <span
              ref={reg("bwire1")}
              className={styles.boardWire}
              style={line(BOARD_BOXES[1]! + 13, BOARD_BOXES[2]! - 13, -118)}
            />
          </div>
          <div ref={reg("founder0")} className={styles.person} style={at(-520, B.mid)}>
            <Figure />
          </div>
          <div ref={reg("founder1")} className={styles.person} style={at(-468, B.mid)}>
            <Figure />
          </div>
          <div ref={reg("client")} className={styles.person} style={at(-96, B.mid)}>
            <Figure dashed />
            <span ref={reg("clientLabel")} className={styles.personLabel}>
              {copy.tech.client}
            </span>
          </div>
          {copy.tech.services.map((service, i) => (
            <span
              key={service}
              ref={reg(`service${i}`)}
              className={`${styles.item} ${styles.service}`}
              style={at(-90, -150 + i * 62)}
            >
              {service}
            </span>
          ))}

          {/* The letters, then the building's walls. */}
          {GLYPHS.map((g, i) => (
            <span key={i} ref={reg(`rect${i}`)} className={styles.rect} style={area(g)} />
          ))}
          <div ref={reg("logo")} className={styles.item} style={at(0, 0)}>
            <Image
              src="/brand/film/for-wordmark-bone.svg"
              alt=""
              width={LOGO_W}
              height={Math.round(LOGO_H)}
              preload
              loading="eager"
              fetchPriority="high"
              unoptimized
              className={styles.logo}
            />
          </div>
          <div
            ref={reg("company")}
            className={`${styles.item} ${styles.company}`}
            style={{
              left: 0,
              top: 0,
              transform: `translate(0, calc(var(--u) * (var(--big) * ${COMPANY_Y} + 68)))`,
            }}
          >
            <p className={styles.companyLine}>{copy.company}</p>
            <p className={styles.units}>{copy.units}</p>
          </div>

          {/* The story beside the building. */}
          <div ref={reg("panelA")} className={styles.panel} data-unit="academy">
            <span className={styles.tag}>{copy.academy.tag}</span>
            <p className={styles.panelTitle}>{copy.academy.title}</p>
            <p className={styles.panelBody}>{copy.academy.body}</p>
          </div>
          <div ref={reg("panelT")} className={styles.panel} data-unit="tech">
            <span className={styles.tag}>{copy.tech.tag}</span>
            <p className={styles.panelTitle}>{copy.tech.title}</p>
            <p className={styles.panelBody}>{copy.tech.body}</p>
          </div>

          <span
            ref={reg("pen")}
            className={styles.pen}
            style={{
              left: 0,
              top: 0,
              transform: `translate(${UB(SLOT.x)}, ${UB(SLOT.y)})`,
              width: UB(SLOT.w),
              height: UB(SLOT.h),
            }}
          />
        </div>
      </div>

      {/* The large FOR on its way to the header logo (only while scrolling after the end).
          Outside the film, which clips and contains its children. */}
      {mounted &&
        createPortal(
          <Image
            ref={reg("handoff")}
            src="/brand/logos/for-logo-bone.svg"
            alt=""
            width={321}
            height={100}
            unoptimized
            className={styles.handoff}
          />,
          document.body,
        )}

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

function yes() {
  return true;
}

function noop() {
  return () => {};
}

function getRenderMode() {
  return new URLSearchParams(window.location.search).get("film") === "render";
}
