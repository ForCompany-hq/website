import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { buttonClassName } from "@/components/ui/Button";
import { Link } from "@/lib/i18n/navigation";
import { arrow, card, wire, type Pt } from "@/lib/diagram";
import { PAGES } from "@/lib/pages";
import styles from "./HowFlow.module.css";

/*
 * The "how we work" sections, each answering one question:
 *   StartSteps  – how a visitor starts with FOR (three steps, plain HTML);
 *   SystemFlow  – how a smart system we design handles a request (diagram);
 *   MethodFlow  – how FOR Tech runs a client project (seven phases).
 *
 * Diagrams are SVG laid out left to right and mirrored for Arabic, with a wide
 * version for desktop and a tall one for phones. FlowPlay draws them in when
 * they come into view (groups: `data-o`), then runs requests along the routes
 * (`data-route`), lighting the cards they reach (`data-node`).
 */

/* ---------- Diagram board ---------- */

type Kind = "card" | "dark" | "wire" | "soft" | "accent";
type Shape = { d: string; o: number; kind: Kind; node?: string };
type Label = {
  x: number;
  y: number;
  text: string;
  o: number;
  kind: "title" | "body" | "tag" | "num" | "onDark" | "onDarkBody" | "onDarkTag" | "wireLabel";
  anchor?: "start" | "middle";
};

class Board {
  shapes: Shape[] = [];
  labels: Label[] = [];
  routes: { key: string; d: string }[] = [];
  order = 0;
  constructor(
    readonly w: number,
    readonly h: number,
    readonly rtl: boolean,
  ) {}
  x(x: number) {
    return this.rtl ? this.w - x : x;
  }
  pts(pts: Pt[]) {
    return pts.map(([x, y]) => [this.x(x), y] as Pt);
  }
  card(x: number, y: number, w: number, h: number, node?: string, dark = false) {
    const o = this.order++;
    this.shapes.push({
      d: card(this.rtl ? this.w - x - w : x, y, w, h),
      o,
      kind: dark ? "dark" : "card",
      node,
    });
    return o;
  }
  arrow(pts: Pt[], opts: { both?: boolean; route?: string; soft?: boolean; size?: number } = {}) {
    const o = this.order++;
    const m = this.pts(pts);
    this.shapes.push({ d: arrow(m, opts.both, opts.size), o, kind: opts.soft ? "soft" : "wire" });
    if (opts.route) this.route(opts.route, pts);
    return o;
  }
  line(pts: Pt[]) {
    const o = this.order++;
    this.shapes.push({ d: wire(this.pts(pts)), o, kind: "wire" });
    return o;
  }
  circle(cx: number, cy: number, r: number, node?: string) {
    const o = this.order++;
    const x = this.x(cx);
    const d = `M${x} ${cy - r}A${r} ${r} 0 1 1 ${x - 0.01} ${cy - r}Z`;
    this.shapes.push({ d, o, kind: "card", node });
    return o;
  }
  /** The brand bar: one signal stroke per diagram. */
  bar(cx: number, y: number, w: number, o: number) {
    const x = this.x(cx) - w / 2;
    this.shapes.push({ d: `M${x} ${y}H${x + w}`, o, kind: "accent" });
  }
  route(key: string, pts: Pt[]) {
    this.routes.push({ key, d: wire(this.pts(pts)) });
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
      {board.shapes.map((s, i) => (
        <path
          key={i}
          d={s.d}
          pathLength={1}
          data-o={s.o}
          data-node={s.node}
          className={styles[s.kind] ?? ""}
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
    <div className={styles.figure} data-flow={kind} data-n={count}>
      {ticker ? (
        // Names the request now running through the diagram; decoration, hidden from screen readers.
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

function Head({
  id,
  eyebrow,
  title,
  intro,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  intro: string;
}) {
  return (
    <div className="section-head">
      <div className={styles.titleBlock}>
        {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
        <h2 id={id} className="section-title">
          {title}
        </h2>
      </div>
      <p className="section-intro">{intro}</p>
    </div>
  );
}

/* ---------- 1. How to start with us ---------- */

const DESTINATIONS = [
  { key: "tech", href: `${PAGES.contact}#write` },
  { key: "academy", href: PAGES.join },
  { key: "support", href: `${PAGES.contact}#write` },
] as const;

/** `more`: on the home page, a link on to the full "how we work" page. */
export async function StartSteps({ more = false }: { more?: boolean } = {}) {
  const t = await getTranslations("how.start");
  const rtl = (await getLocale()) === "ar";
  const steps = ["choose", "send", "follow"] as const;

  return (
    <section id="start" className="section" aria-labelledby="start-title">
      <div className="container">
        <Head id="start-title" eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
        <ol className={styles.start}>
          {steps.map((step, i) => (
            <li
              key={step}
              className={`reveal scroll-rise ${styles.startStep}`}
              style={{ "--n": i } as never}
            >
              <span className={styles.startNum}>{String(i + 1).padStart(2, "0")}</span>
              <h3 className={styles.startTitle}>{t(`steps.${step}.title`)}</h3>
              <p className={styles.startBody}>{t(`steps.${step}.body`)}</p>
              {step === "choose" ? (
                <ul className={styles.choices}>
                  {DESTINATIONS.map((d) => (
                    <li key={d.key}>
                      <Link href={d.href} className={styles.choice}>
                        <span>{t(`destinations.${d.key}.name`)}</span>
                        <span className={styles.choiceUnit}>{t(`destinations.${d.key}.unit`)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              {step === "send" ? (
                <Link href={`${PAGES.contact}#write`} className={styles.choice}>
                  <span>{t("steps.send.link")}</span>
                  <span className={styles.choiceUnit} aria-hidden="true">
                    {rtl ? "←" : "→"}
                  </span>
                </Link>
              ) : null}
              {step === "follow" ? (
                <ol className={styles.stages} aria-label={t("steps.follow.stagesLabel")}>
                  {(t.raw("steps.follow.stages") as string[]).map((stage) => (
                    <li key={stage}>{stage}</li>
                  ))}
                </ol>
              ) : null}
            </li>
          ))}
        </ol>
        {more ? (
          <p className={styles.more}>
            <Link href={PAGES.how} className={buttonClassName("secondary")}>
              {t("more")}
            </Link>
          </p>
        ) : null}
      </div>
    </section>
  );
}

/* ---------- 2. How a smart system we design works ---------- */

type Lane = { agent: string; body: string; team: string; request: string };

export async function SystemFlow() {
  const t = await getTranslations("how.system");
  const rtl = (await getLocale()) === "ar";
  const lanes = (t.raw as (key: string) => unknown)("lanes") as Lane[];
  const tasks = (t.raw as (key: string) => unknown)("orchestrator.tasks") as string[];
  const n = lanes.length;

  /* Wide: client → orchestrator → four lanes (agent ↔ team) → database → reply. */
  const w = new Board(1200, 600, rtl);
  const mid = 288;
  const c = w.card(20, mid - 48, 150, 96, "client");
  w.text(95, mid - 4, t("client.name"), c, "title");
  w.text(95, mid + 22, t("client.channels"), c, "body");
  w.arrow(
    [
      [170, mid],
      [228, mid],
    ],
    { route: "in" },
  );
  const o = w.card(232, mid - 104, 226, 208, "orch", true);
  w.text(345, mid - 58, t("orchestrator.name"), o, "onDark");
  w.text(345, mid - 34, t("orchestrator.tag"), o, "onDarkTag");
  w.bar(345, mid - 16, 28, o);
  tasks.forEach((task, i) => w.text(345, mid + 20 + i * 28, task, o, "onDarkBody"));

  const rowH = 76;
  const gap = 26;
  const top0 = mid - (n * rowH + (n - 1) * gap) / 2;
  const cy = (i: number) => top0 + i * (rowH + gap) + rowH / 2;
  // Lanes are drawn together: one group per column.
  const g = w.order;
  lanes.forEach((lane, i) => {
    w.order = g;
    const y = cy(i);
    w.arrow(
      [
        [458, mid],
        [494, mid],
        [494, y],
        [526, y],
      ],
      { route: `a${i}` },
    );
    const a = w.card(530, y - rowH / 2, 210, rowH, `agent${i}`);
    w.text(635, y - 4, lane.agent, a, "title");
    w.text(635, y + 20, lane.body, a, "body");
    w.arrow(
      [
        [744, y],
        [786, y],
      ],
      { both: true, route: `t${i}` },
    );
    const tm = w.card(790, y - rowH / 2, 150, rowH, `team${i}`);
    w.text(865, y + 6, lane.team, tm, "title");
    w.arrow(
      [
        [940, y],
        [972, y],
        [972, mid],
        [1000, mid],
      ],
      { route: `s${i}` },
    );
  });
  w.order = g + 4;
  const db = w.card(1004, mid - 48, 180, 96, "db");
  w.text(1094, mid - 4, t("database.name"), db, "title");
  w.text(1094, mid + 22, t("database.body"), db, "body");
  const r = w.arrow(
    [
      [1094, mid + 48],
      [1094, 560],
      [95, 560],
      [95, mid + 52],
    ],
    { route: "out" },
  );
  w.text(600, 548, t("reply"), r, "wireLabel");

  /* Tall, for phones: the same flow from top to bottom. */
  const lane0 = 318;
  const laneStep = 92;
  const ly = (i: number) => lane0 + i * laneStep + 34;
  const dbTop = lane0 + n * laneStep + 26;
  const tb = new Board(340, dbTop + 160, rtl);
  const tc = tb.card(20, 0, 300, 70, "client");
  tb.text(170, 30, t("client.name"), tc, "title");
  tb.text(170, 54, t("client.channels"), tc, "body");
  tb.arrow(
    [
      [170, 70],
      [170, 100],
    ],
    { route: "in" },
  );
  const to = tb.card(20, 104, 300, 170, "orch", true);
  tb.text(170, 140, t("orchestrator.name"), to, "onDark");
  tb.text(170, 162, t("orchestrator.tag"), to, "onDarkTag");
  tb.bar(170, 178, 24, to);
  tasks.forEach((task, i) => tb.text(170, 206 + i * 24, task, to, "onDarkBody"));
  const tg = tb.order;
  lanes.forEach((lane, i) => {
    tb.order = tg;
    const y = ly(i);
    tb.arrow(
      [
        [60, 274],
        [60, 292],
        [10, 292],
        [10, y],
        [24, y],
      ],
      { route: `a${i}`, size: 6 },
    );
    const a = tb.card(26, y - 34, 168, 68, `agent${i}`);
    tb.text(110, y - 4, lane.agent, a, "title");
    tb.text(110, y + 18, lane.body, a, "body");
    tb.arrow(
      [
        [196, y],
        [214, y],
      ],
      { both: true, route: `t${i}`, size: 6 },
    );
    const tm = tb.card(216, y - 34, 102, 68, `team${i}`);
    tb.text(267, y + 6, lane.team, tm, "title");
    tb.arrow(
      [
        [318, y],
        [330, y],
        [330, dbTop - 4],
      ],
      { route: `s${i}`, size: 6 },
    );
  });
  tb.order = tg + 4;
  const tdb = tb.card(20, dbTop, 300, 70, "db");
  tb.text(170, dbTop + 30, t("database.name"), tdb, "title");
  tb.text(170, dbTop + 54, t("database.body"), tdb, "body");
  const tr = tb.arrow(
    [
      [170, dbTop + 70],
      [170, dbTop + 110],
    ],
    { route: "out" },
  );
  tb.text(170, dbTop + 140, t("replyShort"), tr, "wireLabel");

  const arrowWord = rtl ? "←" : "→";
  return (
    <section id="system" className="section" aria-labelledby="system-title">
      <div className="container">
        <Head id="system-title" eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
        <Figure
          kind="system"
          count={n}
          ticker={{
            live: t("live"),
            requests: lanes.map((l) => `${l.request} ${arrowWord} ${l.agent}`),
          }}
        >
          <Svg board={w} className={styles.wide ?? ""} label={t("label")} />
          <Svg board={tb} className={styles.tall ?? ""} label={t("label")} />
        </Figure>
        <p className={styles.note}>{t("note")}</p>
      </div>
    </section>
  );
}

/* ---------- 3. FOR Tech's project method ---------- */

type Phase = { name: string; body: string };

export async function MethodFlow() {
  const t = await getTranslations("how.method");
  const rtl = (await getLocale()) === "ar";
  const phases = (t.raw as (key: string) => unknown)("phases") as Phase[];
  const n = phases.length;

  const w = new Board(1200, 230, rtl);
  const xs = phases.map((_, i) => 80 + (i * 1040) / (n - 1));
  const y = 110;
  phases.forEach((p, i) => {
    const x = xs[i]!;
    const o = w.circle(x, y, 24, `s${i}`);
    if (i < n - 1)
      w.line([
        [x + 24, y],
        [xs[i + 1]! - 24, y],
      ]);
    w.text(x, y + 5, String(i + 1).padStart(2, "0"), o, "num");
    w.text(x, y + 62, p.name, o, "title");
    w.text(x, y + 88, p.body, o, "body");
  });
  const loopPts: Pt[] = [
    [xs[n - 1]!, y - 24],
    [xs[n - 1]!, 44],
    [xs[0]!, 44],
    [xs[0]!, y - 28],
  ];
  const lo = w.arrow(loopPts, { soft: true });
  w.text(600, 34, t("loop"), lo, "wireLabel");
  w.route("line", [
    [xs[0]!, y],
    [xs[n - 1]!, y],
  ]);
  w.route("loop", loopPts);

  const tall = new Board(340, 40 + n * 84 + 40, rtl);
  const tx = 30;
  phases.forEach((p, i) => {
    const cy = 30 + i * 84;
    const o = tall.circle(tx, cy, 20, `s${i}`);
    if (i < n - 1)
      tall.line([
        [tx, cy + 20],
        [tx, cy + 64],
      ]);
    tall.text(tx, cy + 5, String(i + 1).padStart(2, "0"), o, "num");
    tall.text(tx + 38, cy - 1, p.name, o, "title", "start");
    tall.text(tx + 38, cy + 21, p.body, o, "body", "start");
  });
  const end = 30 + (n - 1) * 84;
  const tlo = tall.arrow(
    [
      [tx, end + 20],
      [tx, end + 50],
      [tx + 30, end + 50],
    ],
    { soft: true, size: 6 },
  );
  tall.text(tx + 40, end + 55, t("loop"), tlo, "wireLabel", "start");
  tall.route("line", [
    [tx, 30],
    [tx, end],
  ]);

  return (
    <section id="method" className="section" aria-labelledby="method-title">
      <div className="container">
        <Head id="method-title" eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
        <Figure kind="steps" count={n}>
          <Svg board={w} className={styles.wide ?? ""} label={t("label")} />
          <Svg board={tall} className={styles.tall ?? ""} label={t("label")} />
        </Figure>
      </div>
    </section>
  );
}
