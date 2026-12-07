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
 * start edge. SketchDraw draws them live (a pen, stroke by stroke, in groups:
 * `data-o`) and then runs requests through them along the routes (`data-route`),
 * lighting the shapes they reach (`data-node`).
 */

type Stroke = { d: string; o: number; tone?: "accent" | "soft"; node?: string };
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
  routes: { key: string; d: string }[] = [];
  /** The drawing group of the next shape; shapes in one group are drawn together. */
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
  x(x: number) {
    return this.rtl ? this.w - x : x;
  }
  p([x, y]: Pt): Pt {
    return [this.x(x), y];
  }
  next() {
    return this.order++;
  }
  stroke(d: string, o: number, tone?: Stroke["tone"], node?: string) {
    this.strokes.push({ d, o, tone, node });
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
  /** A path a request travels along: smooth, not drawn. */
  route(key: string, pts: Pt[]) {
    this.routes.push({
      key,
      d: line(
        pts.map((q) => this.p(q)),
        this.rand,
        0,
      ),
    });
  }
  box(x: number, y: number, w: number, h: number, r?: number, node?: string) {
    const o = this.next();
    this.stroke(box(this.rtl ? this.w - x - w : x, y, w, h, this.rand, r), o, undefined, node);
    return o;
  }
  arrow(pts: Pt[], tone?: Stroke["tone"], route?: string) {
    const o = this.next();
    const m = pts.map((q) => this.p(q));
    this.stroke(line(m, this.rand) + head(m, this.rand), o, tone);
    if (route) this.route(route, pts);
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
  person(cx: number, cy: number, s: number, node?: string) {
    const o = this.next();
    this.stroke(person(this.x(cx), cy, s, this.rand), o, undefined, node);
    return o;
  }
  ring(cx: number, cy: number, r: number, tone?: Stroke["tone"], node?: string) {
    const o = this.next();
    this.stroke(ring(this.x(cx), cy, r, r, this.rand), o, tone, node);
    return o;
  }
  db(cx: number, cy: number, w: number, h: number) {
    const o = this.next();
    this.stroke(database(this.x(cx), cy, w, h, this.rand), o);
    return o;
  }
  underline(cx: number, y: number, w: number) {
    const o = this.next();
    this.stroke(squiggle(this.x(cx) - w / 2, y, w, this.rand), o, "accent");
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
      direction={board.rtl ? "rtl" : "ltr"}
    >
      {board.routes.map((r) => (
        <path key={r.key} d={r.d} data-route={r.key} className={styles.route} />
      ))}
      {board.strokes.map((s, i) => (
        <path
          key={i}
          d={s.d}
          pathLength={1}
          data-o={s.o}
          data-node={s.node}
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
  const n = steps.length;
  // Wide: one line across, the stations on it, a loop back over the top.
  const wide = new Board(1200, 250, rtl, 7);
  const gap = 1020 / (n - 1);
  const xs = steps.map((_, i) => 90 + i * gap);
  const y = 140;
  // The pen goes station, line, station: the line breaks at each circle.
  steps.forEach((s, i) => {
    const x = xs[i]!;
    const o = wide.ring(x, y, 26, i === active ? "accent" : undefined, `s${i}`);
    if (i < n - 1)
      wide.path([
        [x + 32, y],
        [xs[i + 1]! - 32, y + (i % 2 ? 1 : -1)],
      ]);
    wide.text(x, y + 6, String(i + 1).padStart(2, "0"), o, "num");
    wide.text(x, y + 66, s.name, o, "title");
    wide.text(x, y + 92, s.body, o, "body");
  });
  const loopPts: Pt[] = [
    [xs[n - 1]!, y - 34],
    [xs[n - 1]! - 60, 62],
    [600, 44],
    [xs[0]! + 60, 62],
    [xs[0]!, y - 36],
  ];
  const lo = wide.arrow(loopPts, "soft");
  wide.text(600, 30, loop, lo, "tag");
  wide.route("line", [
    [xs[0]!, y],
    [xs[n - 1]!, y],
  ]);
  wide.route("loop", loopPts);

  // Tall: the line runs down the start edge, words beside each station.
  const tall = new Board(360, 70 + n * 88, rtl, 11);
  const tx = 34;
  steps.forEach((s, i) => {
    const cy = 44 + i * 88;
    const o = tall.ring(tx, cy, 22, i === active ? "accent" : undefined, `s${i}`);
    if (i < n - 1)
      tall.path([
        [tx, cy + 27],
        [tx + (i % 2 ? 1 : -1), cy + 88 - 27],
      ]);
    tall.text(tx, cy + 5, String(i + 1).padStart(2, "0"), o, "num");
    tall.text(tx + 42, cy - 2, s.name, o, "title", "start");
    tall.text(tx + 42, cy + 22, s.body, o, "body", "start");
  });
  const end = 44 + (n - 1) * 88;
  const tlo = tall.arrow(
    [
      [tx - 26, end + 30],
      [tx + 10, end + 52],
      [tx + 60, end + 56],
    ],
    "soft",
  );
  tall.text(tx + 72, end + 61, loop, tlo, "tag", "start");
  tall.route("line", [
    [tx, 44],
    [tx, end],
  ]);

  return (
    <Figure kind="steps" count={n}>
      <Svg board={wide} className={styles.wide ?? ""} label={label} />
      <Svg board={tall} className={styles.tall ?? ""} label={label} />
    </Figure>
  );
}

/* ---------- The example system ---------- */

export type SystemCopy = {
  client: { name: string; body: string };
  orchestrator: { name: string; tag: string; items: string[] };
  agents: { name: string; body: string; team: string; request: string }[];
  teamWord: string;
  database: { name: string; body: string };
  reply: string;
  live: string;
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
  const n = copy.agents.length;

  /* Wide, left to right: client, orchestrator, agents, teams; the database below. */
  const w = new Board(1200, 680, rtl, 3);
  const c = w.person(110, 268, 64, "client");
  w.text(110, 348, copy.client.name, c, "title");
  w.text(110, 374, copy.client.body, c, "body");
  w.arrow(
    [
      [168, 282],
      [242, 280],
    ],
    undefined,
    "in",
  );
  const o = w.box(256, 150, 270, 280, 22, "orch");
  w.text(391, 212, copy.orchestrator.name, o, "title");
  w.text(391, 238, copy.orchestrator.tag, o, "tag");
  const u = w.underline(391, 256, 120);
  copy.orchestrator.items.forEach((item, i) => w.text(391, 310 + i * 36, item, u, "body"));

  // The four rows are drawn side by side: one group per column.
  const ay = [40, 178, 316, 454];
  const base = w.order;
  copy.agents.forEach((a, i) => {
    w.order = base;
    const top = ay[i]!;
    const cy = top + 48;
    w.arrow(curve([530, 220 + i * 50], [636, cy], w.rand), undefined, `a${i}`);
    const b = w.box(650, top, 270, 96, undefined, `agent${i}`);
    w.text(785, cy - 6, a.name, b, "title");
    w.text(785, cy + 22, a.body, b, "body");
    w.arrow(
      [
        [930, cy],
        [998, cy + 1],
      ],
      undefined,
      `t${i}`,
    );
    const t = w.box(1010, top, 160, 96, undefined, `team${i}`);
    w.text(1090, cy - 6, copy.teamWord, t, "tag");
    w.text(1090, cy + 20, a.team, t, "title");
  });

  w.arrow([
    [420, 436],
    [419, 532],
  ]);
  const d = w.box(330, 546, 380, 106, undefined, "db");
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
  const r = w.arrow(
    [
      [318, 600],
      [140, 604],
      [112, 590],
      [110, 396],
    ],
    undefined,
    "out",
  );
  w.text(225, 588, copy.reply, r, "tag");
  // Each team's answer goes into the record, then back to the client.
  copy.agents.forEach((_, i) =>
    w.route(`s${i}`, [
      [1090, ay[i]! + 96],
      [1094, 600],
      [1060, 612],
      [724, 606],
    ]),
  );

  /* Tall, top to bottom, for phones. */
  const rowY = (i: number) => 470 + i * 112;
  const last = rowY(n - 1) + 84;
  const t = new Board(360, last + 260, rtl, 5);
  const tc = t.person(180, 52, 52, "client");
  t.text(180, 118, copy.client.name, tc, "title");
  t.text(180, 142, copy.client.body, tc, "body");
  t.arrow(
    [
      [180, 154],
      [181, 196],
    ],
    undefined,
    "in",
  );
  const to = t.box(40, 208, 280, 200, 20, "orch");
  t.text(180, 254, copy.orchestrator.name, to, "title");
  t.text(180, 278, copy.orchestrator.tag, to, "tag");
  const tu = t.underline(180, 294, 100);
  copy.orchestrator.items.forEach((item, i) => t.text(180, 334 + i * 28, item, tu, "body"));
  t.path([
    [60, 410],
    [22, 444],
    [21, rowY(n - 1) + 42],
  ]);
  const tbase = t.order;
  copy.agents.forEach((a, i) => {
    t.order = tbase;
    const top = rowY(i);
    const cy = top + 42;
    t.arrow([
      [22, cy],
      [40, cy + 1],
    ]);
    t.route(`a${i}`, [
      [60, 410],
      [22, 444],
      [22, cy],
      [40, cy],
    ]);
    const b = t.box(46, top, 196, 84, undefined, `agent${i}`);
    t.text(144, cy - 4, a.name, b, "title");
    t.text(144, cy + 22, a.body, b, "body");
    t.arrow(
      [
        [246, cy],
        [262, cy],
      ],
      undefined,
      `t${i}`,
    );
    const tb = t.box(266, top, 86, 84, 14, `team${i}`);
    t.text(309, cy - 6, copy.teamWord, tb, "tag");
    t.text(309, cy + 18, a.team, tb, "title");
    t.route(`s${i}`, [
      [309, top + 84],
      [309, last + 58],
    ]);
  });
  t.arrow([
    [309, last + 4],
    [308, last + 50],
  ]);
  const td = t.box(40, last + 62, 300, 96, undefined, "db");
  t.db(84, last + 110, 40, 46);
  t.text(206, last + 104, copy.database.name, td, "title");
  t.text(206, last + 130, copy.database.body, td, "body");
  const tr = t.arrow(
    [
      [180, last + 162],
      [181, last + 206],
    ],
    undefined,
    "out",
  );
  t.text(180, last + 232, `${copy.reply}: ${copy.client.name}`, tr, "tag");

  return (
    <Figure
      kind="system"
      count={n}
      ticker={{
        live: copy.live,
        requests: copy.agents.map((a) => `${a.request} ${rtl ? "←" : "→"} ${a.name}`),
      }}
    >
      <Svg board={w} className={styles.wide ?? ""} label={label} />
      <Svg board={t} className={styles.tall ?? ""} label={label} />
    </Figure>
  );
}

function Figure({
  kind,
  count,
  ticker,
  children,
}: {
  kind: "steps" | "system";
  count: number;
  ticker?: { live: string; requests: string[] };
  children: ReactNode;
}) {
  return (
    <div className={styles.figure} data-sketch={kind} data-n={count}>
      {ticker ? (
        // The request now running through the drawing; decoration, so hidden from screen readers.
        <p
          className={styles.ticker}
          aria-hidden="true"
          data-requests={JSON.stringify(ticker.requests)}
        >
          <span className={styles.dot} />
          <span className={styles.liveWord}>{ticker.live}</span>
          <span className={styles.request} data-ticker="" />
        </p>
      ) : null}
      {children}
    </div>
  );
}
