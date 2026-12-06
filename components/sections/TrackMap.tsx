import { getLocale, getTranslations } from "next-intl/server";
import { box, bounds, frontFace, poly, proj, round, type Box, type Iso, type Pt } from "@/lib/iso";
import { TrackMapMotion } from "./TrackMapMotion";
import styles from "./TrackMap.module.css";

/** Courses after the first: not announced yet, drawn as closed chests. */
const LOCKED = ["02", "03", "04"] as const;

/** Platform size (world units) and height. */
const PW = 2.4;
const PH = 0.7;

/**
 * Where things stand on the ground. `route` is the road: it starts at the
 * entrance, reaches course 01 (drawn in gold), then runs on, dashed, past
 * every station to the goal. Stations are the five stops, in order.
 */
type Layout = {
  name: "wide" | "tall";
  S: number;
  route: Pt[];
  stations: Pt[];
};

const WIDE: Layout = {
  name: "wide",
  S: 30,
  route: [
    [-6, 0],
    [0, 0],
    [0, -9],
    [9, -9],
    [9, -18],
    [18, -18],
  ],
  stations: [
    [0, 0],
    [0, -9],
    [9, -9],
    [9, -18],
    [18, -18],
  ],
};

const TALL: Layout = {
  name: "tall",
  S: 30,
  route: [
    [-4, 0],
    [0, 0],
    [12, 0],
    [12, 12],
    [24, 12],
    [24, 24],
  ],
  stations: [
    [0, 0],
    [12, 0],
    [12, 12],
    [24, 12],
    [24, 24],
  ],
};

type Copy = {
  first: { code: string; name: string; status: string };
  locked: { code: string; status: string }[];
  goal: { label: string; name: string };
  lockedLabel: string;
};

/**
 * The FOR Academy track as a level map: a winding road on a blueprint ground.
 * Course 01 is lit and being prepared; the next courses are closed chests,
 * because they are not announced yet. The road ends at the building: the goal.
 */
export async function TrackMap() {
  const t = await getTranslations("academy.map");
  const m = (await getLocale()) === "ar" ? -1 : 1;

  const copy: Copy = {
    first: { code: t("first.code"), name: t("first.name"), status: t("first.status") },
    locked: LOCKED.map((n) => ({ code: t("locked.code", { n }), status: t("locked.status") })),
    goal: { label: t("goal.label"), name: t("goal.name") },
    lockedLabel: t("locked.aria"),
  };

  return (
    <section
      id="track"
      className={`section ${styles.section}`}
      data-surface="dark"
      data-accent="academy"
      aria-labelledby="track-title"
    >
      <div className="container">
        <div className="section-head">
          <div>
            <p className={styles.label}>{t("label")}</p>
            <h2 id="track-title" className="section-title">
              {t("title")}
            </h2>
          </div>
          <p className="section-intro">{t("intro")}</p>
        </div>

        <TrackMapMotion className={styles.stage} dir={m}>
          <MapView layout={WIDE} m={m} copy={copy} />
          <MapView layout={TALL} m={m} copy={copy} />
        </TrackMapMotion>

        <p className={styles.note}>{t("note")}</p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

type Station = {
  kind: "current" | "locked" | "goal";
  n: string;
  at: Pt;
};

function MapView({ layout, m, copy }: { layout: Layout; m: 1 | -1; copy: Copy }) {
  const v: Iso = { S: layout.S, m };
  const stations: Station[] = layout.stations.map((at, i) => ({
    kind: i === 0 ? "current" : i === layout.stations.length - 1 ? "goal" : "locked",
    n: String(i + 1).padStart(2, "0"),
    at,
  }));

  const drawings = stations.map((s) => ({ ...drawStation(v, s), s }));

  // The map's frame: every drawing, the road, and room for the labels below.
  const road = layout.route.map(([x, y]) => proj(v, x, y));
  const all = [
    ...road,
    ...drawings.flatMap((d) => [[d.b.x, d.b.y] as Pt, [d.b.x + d.b.w, d.b.y + d.b.h] as Pt]),
  ];
  const raw = bounds(all, v.S * 0.6);
  const frame = { ...raw, h: raw.h + v.S * 2.6 };

  const pct = (p: Pt) => ({
    left: `${round(((p[0] - frame.x) / frame.w) * 100)}%`,
    top: `${round(((p[1] - frame.y) / frame.h) * 100)}%`,
  });

  // Ground grid, a little wider than the road.
  const xs = layout.route.map((p) => p[0]);
  const ys = layout.route.map((p) => p[1]);
  const [x0, x1, y0, y1] = [
    Math.min(...xs) - 6,
    Math.max(...xs) + 6,
    Math.min(...ys) - 6,
    Math.max(...ys) + 6,
  ];
  const grid: string[] = [];
  for (let x = Math.ceil(x0 / 1.5) * 1.5; x <= x1; x += 1.5) {
    grid.push(`M${poly([proj(v, x, y0)])}L${poly([proj(v, x, y1)])}`);
  }
  for (let y = Math.ceil(y0 / 1.5) * 1.5; y <= y1; y += 1.5) {
    grid.push(`M${poly([proj(v, x0, y)])}L${poly([proj(v, x1, y)])}`);
  }

  const reached = road.slice(0, 2);
  const entry = road[0] ?? [0, 0];
  const ahead = road.slice(1);
  const maskId = `track-fade-${layout.name}`;

  return (
    <div
      className={`${styles.map} ${styles[layout.name]}`}
      style={{ aspectRatio: `${round(frame.w)} / ${round(frame.h)}` }}
    >
      <svg
        className={styles.ground}
        viewBox={`${round(frame.x)} ${round(frame.y)} ${round(frame.w)} ${round(frame.h)}`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${maskId}-g`}>
            <stop offset="0.55" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </radialGradient>
          <mask id={maskId}>
            <rect
              x={frame.x}
              y={frame.y}
              width={frame.w}
              height={frame.h}
              fill={`url(#${maskId}-g)`}
            />
          </mask>
        </defs>
        <path className={styles.grid} d={grid.join("")} mask={`url(#${maskId})`} />
        <polyline className={styles.roadBed} points={poly(road)} />
        <polyline className={styles.ahead} points={poly(ahead)} />
        <polyline className={styles.reached} points={poly(reached)} pathLength={1} />
        <rect className={styles.traveler} x="-3" y="-3" width="6" height="6">
          <animateMotion
            dur="2.6s"
            repeatCount="indefinite"
            keyPoints="0;1;1"
            keyTimes="0;0.6;1"
            calcMode="linear"
            path={`M${poly(reached).replace(/ /g, " L")}`}
          />
        </rect>
        <rect
          className={styles.entrance}
          x={round(entry[0] - 4)}
          y={round(entry[1] - 4)}
          width="8"
          height="8"
        />
      </svg>

      <ol className={styles.stations}>
        {drawings.map((d, i) => {
          const s = d.s;
          const side = d.b.x + d.b.w / 2 > frame.x + frame.w / 2 ? "left" : "right";
          const place = {
            "--i": i,
            left: pct([d.b.x, 0]).left,
            top: pct([0, d.b.y]).top,
            width: `${round((d.b.w / frame.w) * 100)}%`,
            height: `${round((d.b.h / frame.h) * 100)}%`,
          } as React.CSSProperties;
          const art = (
            <svg
              className={styles.art}
              viewBox={`${round(d.b.x)} ${round(d.b.y)} ${round(d.b.w)} ${round(d.b.h)}`}
              aria-hidden="true"
            >
              {d.art}
            </svg>
          );

          if (s.kind === "current") {
            return (
              <li
                key={s.n}
                className={`${styles.station} ${styles.current}`}
                style={place}
                data-side={side}
              >
                <a href="#course" className={styles.hit}>
                  {art}
                  <span className={styles.tag}>
                    <span className={styles.code}>{copy.first.code}</span>
                    <span className={styles.name}>{copy.first.name}</span>
                    <span className={styles.status}>{copy.first.status}</span>
                  </span>
                </a>
              </li>
            );
          }
          if (s.kind === "goal") {
            return (
              <li
                key={s.n}
                className={`${styles.station} ${styles.goal}`}
                style={place}
                data-side={side}
              >
                <div className={styles.hit}>
                  {art}
                  <span className={styles.tag}>
                    <span className={styles.code}>{copy.goal.label}</span>
                    <span className={`${styles.name} ${styles.goalName}`}>{copy.goal.name}</span>
                  </span>
                </div>
              </li>
            );
          }
          const c = copy.locked[i - 1] ?? copy.locked[0]!;
          return (
            <li
              key={s.n}
              className={`${styles.station} ${styles.locked}`}
              style={place}
              data-side={side}
            >
              <div className={styles.hit} tabIndex={0} aria-label={`${c.code}: ${c.status}`}>
                {art}
                <span className={styles.tag} aria-hidden="true">
                  <span className={styles.code}>{c.code}</span>
                  <span className={styles.later}>{c.status}</span>
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Faces({ b, className }: { b: Box; className?: string }) {
  return (
    <g className={className}>
      <polygon className={styles.side} points={poly(b.side)} />
      <polygon className={styles.front} points={poly(b.front)} />
      <polygon className={styles.top} points={poly(b.top)} />
    </g>
  );
}

/** The front face's top-left corner as read on screen, for frontFace(). */
function faceOrigin(v: Iso, x: number, y: number, z: number, w: number): Pt {
  return v.m === 1 ? proj(v, x, y, z) : proj(v, x + w, y, z);
}

function drawStation(v: Iso, s: Station) {
  const [cx, cy] = s.at;
  const pts: Pt[] = [];
  const keep = (b: Box) => {
    pts.push(...b.top, ...b.front, ...b.side);
    return b;
  };

  const px = cx - PW / 2;
  const py = cy - PW / 2;
  const plat = keep(box(v, px, py, 0, PW, PW, PH));
  const number = (
    <g transform={frontFace(v, faceOrigin(v, px, py + PW, PH, PW))}>
      <text className={styles.engraved} x="0.22" y="0.5" fontSize="0.36">
        {s.n}
      </text>
    </g>
  );

  let art: React.ReactNode;

  if (s.kind === "current") {
    // A loading ring on the ground around the platform, drawing itself.
    const r = 2.15;
    const c = proj(v, cx, cy);
    const rx = Math.SQRT2 * r * 0.866 * v.S;
    const ry = Math.SQRT2 * 0.5 * r * v.S;
    pts.push([c[0] - rx, c[1] - ry], [c[0] + rx, c[1] + ry]);
    // The logo's bar, floating above: "you are here".
    const bar = keep(box(v, cx - 0.8, cy - 0.17, PH + 1.4, 1.6, 0.34, 0.16));
    const shadow = box(v, cx - 0.8, cy - 0.17, PH, 1.6, 0.34, 0);
    art = (
      <>
        <ellipse
          className={styles.ringTrack}
          cx={round(c[0])}
          cy={round(c[1])}
          rx={round(rx)}
          ry={round(ry)}
        />
        <ellipse
          className={styles.ring}
          cx={round(c[0])}
          cy={round(c[1])}
          rx={round(rx)}
          ry={round(ry)}
          pathLength={100}
        />
        <Faces b={plat} className={styles.platform} />
        {number}
        <polygon className={styles.barShadow} points={poly(shadow.top)} />
        <g className={styles.bob}>
          <Faces b={bar} className={styles.bar} />
        </g>
      </>
    );
  } else if (s.kind === "locked") {
    const bw = 1.3;
    const bd = 0.9;
    const bh = 0.55;
    const bx = cx - bw / 2;
    const by = cy - bd / 2;
    const body = keep(box(v, bx, by, PH, bw, bd, bh));
    const lid = keep(box(v, bx - 0.05, by - 0.05, PH + bh, bw + 0.1, bd + 0.1, 0.26));
    pts.push(proj(v, bx, by, PH + bh + 0.7)); // room for the lid to lift
    art = (
      <>
        <Faces b={plat} className={styles.platform} />
        {number}
        <g className={styles.chest}>
          <Faces b={body} className={styles.body} />
          <g className={styles.lid}>
            <Faces b={lid} />
          </g>
          <g transform={frontFace(v, faceOrigin(v, bx, by + bd, PH + bh, bw))}>
            <g className={styles.lock}>
              <path
                d={`M${bw / 2 - 0.1} 0.12 V0.04 a0.1 0.1 0 0 1 0.2 0 V0.12`}
                vectorEffect="non-scaling-stroke"
              />
              <rect
                x={bw / 2 - 0.15}
                y="0.12"
                width="0.3"
                height="0.24"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </g>
        </g>
      </>
    );
  } else {
    // The goal: the building from the home page, drawn small.
    const gw = 1.9;
    const gh = 3.6;
    const gx = cx - gw / 2;
    const gy = cy - gw / 2;
    const tower = keep(box(v, gx, gy, PH, gw, gw, gh));
    const lines: string[] = [];
    for (let k = 1; k < 6; k++) {
      const z = PH + (gh * k) / 6;
      lines.push(
        `M${poly([proj(v, gx, gy + gw, z)])}L${poly([proj(v, gx + gw, gy + gw, z)])}L${poly([proj(v, gx + gw, gy, z)])}`,
      );
    }
    for (let k = 1; k < 4; k++) {
      const a = (gw * k) / 4;
      lines.push(
        `M${poly([proj(v, gx + a, gy + gw, PH)])}L${poly([proj(v, gx + a, gy + gw, PH + gh)])}`,
      );
      lines.push(
        `M${poly([proj(v, gx + gw, gy + a, PH)])}L${poly([proj(v, gx + gw, gy + a, PH + gh)])}`,
      );
    }
    art = (
      <>
        <Faces b={plat} className={styles.platform} />
        <Faces b={tower} className={styles.tower} />
        <path className={styles.windows} d={lines.join("")} />
      </>
    );
  }

  return { art, b: bounds(pts, 4) };
}
