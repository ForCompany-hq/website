/**
 * Hand-drawn geometry for the "how we work" drawings: boxes, lines, arrows and
 * circles with a slight, steady wobble, like a pen on paper. Seeded, so the same
 * drawing comes out on every render (server and client agree).
 *
 * Every shape is one continuous path, so it can be drawn with stroke-dashoffset.
 */

export type Pt = [number, number];

/** Small seeded random generator (mulberry32). */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** A smooth path through points (Catmull-Rom as cubic Béziers). */
function smooth(pts: Pt[]): string {
  const first = pts[0];
  if (!first) return "";
  let d = `M${r1(first[0])} ${r1(first[1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[i + 2] ?? p2;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}

/** Cumulative lengths of a polyline. */
function lengths(pts: Pt[]) {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    acc.push(acc[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  return acc;
}

/** Point and unit normal at distance `s` along a polyline (wrapping if closed). */
function at(pts: Pt[], acc: number[], s: number, closed: boolean): { p: Pt; n: Pt } {
  const total = acc[acc.length - 1]!;
  const d = closed ? ((s % total) + total) % total : Math.min(Math.max(s, 0), total);
  let i = 1;
  while (i < acc.length - 1 && acc[i]! < d) i++;
  const a = pts[i - 1]!;
  const b = pts[i]!;
  const seg = acc[i]! - acc[i - 1]! || 1;
  const k = (d - acc[i - 1]!) / seg;
  const dx = (b[0] - a[0]) / seg;
  const dy = (b[1] - a[1]) / seg;
  return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], n: [-dy, dx] };
}

/**
 * Re-draws a polyline by hand: samples it every `step` units and pushes each
 * sample sideways by a slow drift plus a little jitter. A closed shape runs past
 * its start (`over`) so the stroke overlaps itself, as a pen does.
 */
function sketch(pts: Pt[], rand: () => number, closed: boolean, amp = 1.6, over = 0): string {
  const acc = lengths(pts);
  const total = acc[acc.length - 1]!;
  const step = Math.max(14, Math.min(36, total / 10));
  const end = total * (1 + over);
  const count = Math.max(3, Math.ceil(end / step));
  const phase = rand() * Math.PI * 2;
  const waves = 1 + rand() * 1.5;
  const out: Pt[] = [];
  for (let i = 0; i <= count; i++) {
    const s = (end * i) / count;
    const { p, n } = at(pts, acc, s, closed);
    // The overshoot drifts outward, so the ends of a box do not meet exactly.
    const tail = closed && s > total ? (s - total) * 0.05 : 0;
    const off =
      amp * Math.sin(phase + (waves * Math.PI * 2 * s) / total) + (rand() - 0.5) * amp * 0.5 + tail;
    out.push([p[0] + n[0] * off, p[1] + n[1] * off]);
  }
  return smooth(out);
}

function arc(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
  steps = 8,
): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = from + ((to - from) * i) / steps;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
}

/** A rounded box, drawn from its top start corner around and slightly past it. */
export function box(
  x: number,
  y: number,
  w: number,
  h: number,
  rand: () => number,
  r = 16,
): string {
  const P = Math.PI;
  const pts: Pt[] = [
    ...arc(x + r, y + r, r, r, P, 1.5 * P, 4),
    ...arc(x + w - r, y + r, r, r, 1.5 * P, 2 * P, 4),
    ...arc(x + w - r, y + h - r, r, r, 0, 0.5 * P, 4),
    ...arc(x + r, y + h - r, r, r, 0.5 * P, P, 4),
  ];
  pts.push(pts[0]!);
  return sketch(pts, rand, true, 1.4, 0.035);
}

/** An ellipse, one and a bit turns. */
export function ring(cx: number, cy: number, rx: number, ry: number, rand: () => number): string {
  const start = -Math.PI * (0.6 + rand() * 0.2);
  const pts = arc(cx, cy, rx, ry, start, start + Math.PI * 2, 24);
  return sketch(pts, rand, true, Math.min(1.2, rx * 0.06), 0.1);
}

/** A path through points, sketched. */
export function line(pts: Pt[], rand: () => number, amp = 1.6): string {
  return sketch(pts, rand, false, amp);
}

/** A cubic curve from a to b with horizontal (or vertical) handles. */
export function curve(a: Pt, b: Pt, rand: () => number, vertical = false): Pt[] {
  const m = vertical ? (b[1] - a[1]) / 2 : (b[0] - a[0]) / 2;
  const c1: Pt = vertical ? [a[0], a[1] + m] : [a[0] + m, a[1]];
  const c2: Pt = vertical ? [b[0], b[1] - m] : [b[0] - m, b[1]];
  const pts: Pt[] = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const u = 1 - t;
    pts.push([
      u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0],
      u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1],
    ]);
  }
  void rand;
  return pts;
}

/** The two strokes of an arrowhead at the end of a path, as one path. */
export function head(pts: Pt[], rand: () => number, size = 12): string {
  const tip = pts[pts.length - 1]!;
  const prev = pts[pts.length - 2]!;
  const a = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
  const spread = 0.5 + (rand() - 0.5) * 0.12;
  const l: Pt = [tip[0] - size * Math.cos(a - spread), tip[1] - size * Math.sin(a - spread)];
  const r: Pt = [tip[0] - size * Math.cos(a + spread), tip[1] - size * Math.sin(a + spread)];
  return `M${r1(l[0])} ${r1(l[1])}L${r1(tip[0])} ${r1(tip[1])}L${r1(r[0])} ${r1(r[1])}`;
}

/** A person: head and shoulders, as one stroke. */
export function person(cx: number, cy: number, s: number, rand: () => number): string {
  const headR = s * 0.28;
  const headPath = ring(cx, cy - s * 0.32, headR, headR, rand);
  const shoulders = arc(cx, cy + s * 0.5, s * 0.55, s * 0.5, Math.PI * 1.02, Math.PI * 1.98, 12);
  return `${headPath}${line(shoulders, rand, 0.8)}`;
}

/** A database: a cylinder. */
export function database(cx: number, cy: number, w: number, h: number, rand: () => number): string {
  const rx = w / 2;
  const ry = w * 0.16;
  const top = ring(cx, cy - h / 2, rx, ry, rand);
  const side: Pt[] = [
    [cx - rx, cy - h / 2],
    [cx - rx, cy + h / 2],
    ...arc(cx, cy + h / 2, rx, ry, Math.PI, 0, 10).slice(1),
    [cx + rx, cy - h / 2],
  ];
  const mid = arc(cx, cy, rx, ry, Math.PI, 0, 10);
  return `${top}${line(side, rand, 0.8)}${line(mid, rand, 0.6)}`;
}

/** A loose wave under a word: the pen underlining. */
export function squiggle(x: number, y: number, w: number, rand: () => number): string {
  const pts: Pt[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    pts.push([x + w * t, y + Math.sin(t * Math.PI * 3) * 3 + t * 2]);
  }
  return line(pts, rand, 0.6);
}
