import type { ReactNode } from "react";
import {
  box,
  curve,
  database,
  head,
  line,
  person,
  ring,
  seeded,
  squiggle,
  type Pt,
} from "@/lib/sketch";
import styles from "./HowSketch.module.css";

/*
 * Hand-drawn diagrams for "how we work": the seven steps as one line, and an
 * example system drawn the way an engineer sketches it on a whiteboard.
 * Cobalt ink on paper, brand type for every word, one signal stroke per drawing.
 *
 * Each drawing has a wide version (desktop) and a tall one (phones). Shapes are
 * laid out left to right and mirrored for Arabic, so the flow reads from the
 * start edge. SketchDraw draws the strokes in order as the drawing scrolls in.
 */

type Stroke = { d: string; o: number; tone?: "accent" | "soft" };
type Label = {
  x: number;
  y: number;
  text: string;
  o: number;
  kind: "title" | "body" | "tag" | "num";
  anchor?: "start" | "middle";
};

class Board {
  strokes: Stroke[] = [];
  labels: Label[] = [];
  order = 0;
  rand: () => number;
  constructor(
    readonly w: number,
    readonly h: number,
    readonly rtl: boolean,
    seed: number,
  ) {
    this.rand = seeded(seed);
  }
  /** Mirrors an x for Arabic. */
  x(x: number) {
    return this.rtl ? this.w - x : x;
  }
  p([x, y]: Pt): Pt {
    return [this.x(x), y];
  }
  next() {
    return this.order++;
  }
  stroke(d: string, o: number, tone?: Stroke["tone"]) {
    this.strokes.push({ d, o, tone });
  }
  text(
    x: number,
    y: number,
    text: string,
    o: number,
    kind: Label["kind"],
    anchor: Label["anchor"] = "middle",
  ) {
    this.labels.push({ x: this.x(x), y, text, o, kind, anchor });
  }
  box(x: number, y: number, w: number, h: number, r?: number) {
    const o = this.next();
    this.stroke(box(this.rtl ? this.w - x - w : x, y, w, h, this.rand, r), o);
    return o;
  }
  arrow(pts: Pt[], tone?: Stroke["tone"]) {
    const o = this.next();
    const m = pts.map((q) => this.p(q));
    this.stroke(line(m, this.rand) + head(m, this.rand), o, tone);
    return o;
  }
  path(pts: Pt[], tone?: Stroke["tone"]) {
    const o = this.next();
    this.stroke(
      line(
        pts.map((q) => this.p(q)),
        this.rand,
      ),
      o,
      tone,
    );
    return o;
  }
  person(cx: number, cy: number, s: number) {
    const o = this.next();
    this.stroke(person(this.x(cx), cy, s, this.rand), o);
    return o;
  }
  ring(cx: number, cy: number, r: number, tone?: Stroke["tone"]) {
    const o = this.next();
    this.stroke(ring(this.x(cx), cy, r, r, this.rand), o, tone);
    return o;
  }
  db(cx: number, cy: number, w: number, h: number) {
    const o = this.next();
    this.stroke(database(this.x(cx), cy, w, h, this.rand), o);
    return o;
  }
  /** The signal underline: left-to-right in English, right-to-left in Arabic. */
  underline(cx: number, y: number, w: number) {
    const o = this.next();
    const x = this.x(cx) - w / 2;
    this.stroke(squiggle(x, y, w, this.rand), o, "accent");
    return o;
  }
}

function Svg({ board, className, label }: { board: Board; className: string; label: string }) {
  return (
    <svg
      className={`${styles.svg} ${className}`}
      viewBox={`0 0 ${board.w} ${board.h}`}
      role="img"
      aria-label={label}
      data-steps={board.order}
      direction={board.rtl ? "rtl" : "ltr"}
    >
      {board.strokes.map((s, i) => (
        <path
          key={i}
          d={s.d}
          pathLength={1}
          data-o={s.o}
          className={
            s.tone === "accent" ? styles.accent : s.tone === "soft" ? styles.soft : styles.ink
          }
        />
      ))}
      {board.labels.map((l, i) => (
        <text
          key={`t${i}`}
          x={l.x}
          y={l.y}
          data-after={l.o}
          textAnchor={l.anchor}
          className={styles[l.kind] ?? ""}
        >
          {l.text}
        </text>
      ))}
    </svg>
  );
}

/* ---------- The seven steps ---------- */

export type StepCopy = { name: string; body: string };

export function StepsSketch({
  steps,
  active,
  loop,
  rtl,
  label,
}: {
  steps: StepCopy[];
  active: number;
  loop: string;
  rtl: boolean;
  label: string;
}) {
  // Wide: one line across, the stations on it, a loop back over the top.
  const wide = new Board(1200, 250, rtl, 7);
  const gap = 1020 / (steps.length - 1);
  const xs = steps.map((_, i) => 90 + i * gap);
  const y = 140;
  // The pen goes station, line, station: the line breaks at each circle.
  steps.forEach((s, i) => {
    const x = xs[i]!;
    const o = wide.ring(x, y, 26, i === active ? "accent" : undefined);
    if (i < steps.length - 1)
      wide.path([
        [x + 32, y],
        [xs[i + 1]! - 32, y + (i % 2 ? 1 : -1)],
      ]);
    wide.text(x, y + 6, String(i + 1).padStart(2, "0"), o, "num");
    wide.text(x, y + 66, s.name, o, "title");
    wide.text(x, y + 92, s.body, o, "body");
  });
  const lo = wide.arrow(
    [
      [xs[xs.length - 1]!, y - 34],
      [xs[xs.length - 1]! - 60, 62],
      [600, 44],
      [xs[0]! + 60, 62],
      [xs[0]!, y - 36],
    ],
    "soft",
  );
  wide.text(600, 30, loop, lo, "tag");

  // Tall: the line runs down the start edge, words beside each station.
  const tall = new Board(360, 70 + steps.length * 88, rtl, 11);
  const tx = 34;
  steps.forEach((s, i) => {
    const cy = 44 + i * 88;
    const o = tall.ring(tx, cy, 22, i === active ? "accent" : undefined);
    if (i < steps.length - 1)
      tall.path([
        [tx, cy + 27],
        [tx + (i % 2 ? 1 : -1), cy + 88 - 27],
      ]);
    tall.text(tx, cy + 5, String(i + 1).padStart(2, "0"), o, "num");
    tall.text(tx + 42, cy - 2, s.name, o, "title", "start");
    tall.text(tx + 42, cy + 22, s.body, o, "body", "start");
  });
  const tlo = tall.arrow(
    [
      [tx - 26, 44 + (steps.length - 1) * 88 + 30],
      [tx + 10, 44 + (steps.length - 1) * 88 + 52],
      [tx + 60, 44 + (steps.length - 1) * 88 + 56],
    ],
    "soft",
  );
  tall.text(tx + 72, 44 + (steps.length - 1) * 88 + 61, loop, tlo, "tag", "start");

  return (
    <Figure>
      <Svg board={wide} className={styles.wide ?? ""} label={label} />
      <Svg board={tall} className={styles.tall ?? ""} label={label} />
    </Figure>
  );
}

/* ---------- The example system ---------- */

export type SystemCopy = {
  client: { name: string; body: string };
  orchestrator: { name: string; tag: string; items: string[] };
  agents: { name: string; body: string; team: string }[];
  teamWord: string;
  database: { name: string; body: string };
  reply: string;
};

export function SystemSketch({
  copy,
  rtl,
  label,
}: {
  copy: SystemCopy;
  rtl: boolean;
  label: string;
}) {
  /* Wide, left to right: client, orchestrator, agents, teams; the database below. */
  const w = new Board(1200, 680, rtl, 3);
  const c = w.person(110, 268, 64);
  w.text(110, 348, copy.client.name, c, "title");
  w.text(110, 374, copy.client.body, c, "body");
  w.arrow([
    [168, 282],
    [242, 280],
  ]);
  const o = w.box(256, 150, 270, 280, 22);
  w.text(391, 212, copy.orchestrator.name, o, "title");
  w.text(391, 238, copy.orchestrator.tag, o, "tag");
  const u = w.underline(391, 256, 120);
  copy.orchestrator.items.forEach((item, i) => w.text(391, 310 + i * 36, item, u, "body"));

  const ay = [40, 178, 316, 454];
  copy.agents.forEach((a, i) => {
    const top = ay[i]!;
    const cy = top + 48;
    const from: Pt = [530, 220 + i * 50];
    w.arrow(curve(from, [636, cy], w.rand));
    const b = w.box(650, top, 270, 96);
    w.text(785, cy - 6, a.name, b, "title");
    w.text(785, cy + 22, a.body, b, "body");
    w.arrow([
      [930, cy],
      [998, cy + 1],
    ]);
    const t = w.box(1010, top, 160, 96);
    w.text(1090, cy - 6, copy.teamWord, t, "tag");
    w.text(1090, cy + 20, a.team, t, "title");
  });

  w.arrow([
    [420, 436],
    [419, 532],
  ]);
  const d = w.box(330, 546, 380, 106);
  w.db(388, 599, 52, 56);
  w.text(560, 592, copy.database.name, d, "title");
  w.text(560, 620, copy.database.body, d, "body");
  // The team that answers writes back to the record.
  w.arrow([
    [1090, 556],
    [1088, 600],
    [1060, 612],
    [724, 606],
  ]);
  const r = w.arrow([
    [318, 600],
    [140, 604],
    [112, 590],
    [110, 396],
  ]);
  w.text(225, 588, copy.reply, r, "tag");

  /* Tall, top to bottom, for phones. */
  const n = copy.agents.length;
  const t = new Board(360, 1150, rtl, 5);
  const tc = t.person(180, 52, 52);
  t.text(180, 118, copy.client.name, tc, "title");
  t.text(180, 142, copy.client.body, tc, "body");
  t.arrow([
    [180, 154],
    [181, 196],
  ]);
  const to = t.box(40, 208, 280, 200, 20);
  t.text(180, 254, copy.orchestrator.name, to, "title");
  t.text(180, 278, copy.orchestrator.tag, to, "tag");
  const tu = t.underline(180, 294, 100);
  copy.orchestrator.items.forEach((item, i) => t.text(180, 334 + i * 28, item, tu, "body"));
  const rowY = (i: number) => 470 + i * 112;
  t.path([
    [60, 410],
    [22, 444],
    [21, rowY(n - 1) + 42],
  ]);
  copy.agents.forEach((a, i) => {
    const top = rowY(i);
    const cy = top + 42;
    t.arrow([
      [22, cy],
      [40, cy + 1],
    ]);
    const b = t.box(46, top, 196, 84);
    t.text(144, cy - 4, a.name, b, "title");
    t.text(144, cy + 22, a.body, b, "body");
    t.arrow([
      [246, cy],
      [262, cy],
    ]);
    const tb = t.box(266, top, 86, 84, 14);
    t.text(309, cy - 6, copy.teamWord, tb, "tag");
    t.text(309, cy + 18, a.team, tb, "title");
  });
  const last = rowY(n - 1) + 84;
  t.arrow([
    [309, last + 4],
    [308, last + 50],
  ]);
  const td = t.box(40, last + 62, 300, 96);
  t.db(84, last + 110, 40, 46);
  t.text(206, last + 104, copy.database.name, td, "title");
  t.text(206, last + 130, copy.database.body, td, "body");
  const tr = t.arrow([
    [180, last + 162],
    [181, last + 206],
  ]);
  t.text(180, last + 232, `${copy.reply}: ${copy.client.name}`, tr, "tag");

  return (
    <Figure>
      <Svg board={w} className={styles.wide ?? ""} label={label} />
      <Svg board={t} className={styles.tall ?? ""} label={label} />
    </Figure>
  );
}

function Figure({ children }: { children: ReactNode }) {
  return (
    <div className={styles.figure} data-sketch="">
      {children}
    </div>
  );
}
