import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { buttonClassName } from "@/components/ui/Button";
import { Link } from "@/lib/i18n/navigation";
import { arrow, wire, type Pt } from "@/lib/diagram";
import { PAGES } from "@/lib/pages";
import styles from "./HowFlow.module.css";

/*
 * The "how we work" sections, each answering one question:
 *   StartSteps  – how a visitor starts with FOR (three steps, plain HTML);
 *   MethodFlow  – how FOR Tech runs a client project (seven phases).
 *
 * Diagrams are SVG laid out left to right and mirrored for Arabic, with a wide
 * version for desktop and a tall one for phones. FlowPlay draws them in when
 * they come into view (groups: `data-o`), then runs a request along the route
 * (`data-route`), lighting the stations it reaches (`data-node`).
 */

/* ---------- Diagram board ---------- */

type Kind = "card" | "wire" | "soft";
type Shape = { d: string; o: number; kind: Kind; node?: string };
type Label = {
  x: number;
  y: number;
  text: string;
  o: number;
  kind: "title" | "body" | "num" | "wireLabel";
  anchor?: "start" | "middle";
};

class Board {
  shapes: Shape[] = [];
  labels: Label[] = [];
  routes: { key: string; d: string }[] = [];
  order = 0;
  /** Top of the visible area, to trim empty space above the drawing. */
  y0 = 0;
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
      viewBox={`0 ${board.y0} ${board.w} ${board.h - board.y0}`}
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

function Figure({ kind, count, children }: { kind: "steps"; count: number; children: ReactNode }) {
  return (
    <div className={styles.figure} data-flow={kind} data-n={count}>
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

/* ---------- 2. FOR Tech's project method ---------- */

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
