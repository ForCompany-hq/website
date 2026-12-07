/**
 * Geometry for the flow diagrams: rounded cards and right-angled connectors
 * with arrowheads. Every shape is one path, so it can be drawn in with
 * stroke-dashoffset. Coordinates are in the diagram's viewBox units.
 */

export type Pt = [number, number];

const n = (v: number) => Math.round(v * 10) / 10;

/** A rounded rectangle, drawn from the top start corner. */
export function card(x: number, y: number, w: number, h: number, r = 12): string {
  return [
    `M${n(x + r)} ${n(y)}`,
    `H${n(x + w - r)}`,
    `Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + r)}`,
    `V${n(y + h - r)}`,
    `Q${n(x + w)} ${n(y + h)} ${n(x + w - r)} ${n(y + h)}`,
    `H${n(x + r)}`,
    `Q${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - r)}`,
    `V${n(y + r)}`,
    `Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}`,
    "Z",
  ].join("");
}

/** A polyline with softly rounded corners. */
export function wire(pts: Pt[], r = 10): string {
  const first = pts[0];
  if (!first) return "";
  let d = `M${n(first[0])} ${n(first[1])}`;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i]!;
    const next = pts[i + 1];
    if (!next) {
      d += `L${n(p[0])} ${n(p[1])}`;
      break;
    }
    const prev = pts[i - 1]!;
    const inLen = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    const outLen = Math.hypot(next[0] - p[0], next[1] - p[1]);
    const k = Math.min(r, inLen / 2, outLen / 2);
    const a: Pt = [p[0] - ((p[0] - prev[0]) / inLen) * k, p[1] - ((p[1] - prev[1]) / inLen) * k];
    const b: Pt = [p[0] + ((next[0] - p[0]) / outLen) * k, p[1] + ((next[1] - p[1]) / outLen) * k];
    d += `L${n(a[0])} ${n(a[1])}Q${n(p[0])} ${n(p[1])} ${n(b[0])} ${n(b[1])}`;
  }
  return d;
}

/** A closed arrowhead at `tip`, pointing away from `from`. */
export function head(from: Pt, tip: Pt, size = 8): string {
  const a = Math.atan2(tip[1] - from[1], tip[0] - from[0]);
  const s = 0.45;
  const l: Pt = [tip[0] - size * Math.cos(a - s), tip[1] - size * Math.sin(a - s)];
  const r: Pt = [tip[0] - size * Math.cos(a + s), tip[1] - size * Math.sin(a + s)];
  return `M${n(l[0])} ${n(l[1])}L${n(tip[0])} ${n(tip[1])}L${n(r[0])} ${n(r[1])}`;
}

/** A connector ending in an arrowhead (and starting in one, if `both`). */
export function arrow(pts: Pt[], both = false, size = 8): string {
  const end = pts[pts.length - 1]!;
  const beforeEnd = pts[pts.length - 2]!;
  let d = wire(pts) + head(beforeEnd, end, size);
  if (both) d += head(pts[1]!, pts[0]!, size);
  return d;
}
