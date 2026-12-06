/**
 * Isometric drawing helpers for the FOR Academy track map. World units: x and
 * y lie on the ground, z points up. `m` mirrors the drawing for right-to-left
 * pages, so the track starts on the reading side.
 */
export const COS = Math.cos(Math.PI / 6);

export type Pt = [number, number];

export type Iso = {
  S: number;
  m: 1 | -1;
};

export function proj(v: Iso, x: number, y: number, z = 0): Pt {
  return [v.m * (x - y) * COS * v.S, ((x + y) * 0.5 - z) * v.S];
}

export function poly(pts: Pt[]): string {
  return pts.map(([a, b]) => `${round(a)},${round(b)}`).join(" ");
}

export function round(n: number): number {
  return Math.round(n * 100) / 100;
}

export type Box = { top: Pt[]; front: Pt[]; side: Pt[] };

/** A box from (x, y, z) with size w (x), d (y), h (z): its three visible faces. */
export function box(v: Iso, x: number, y: number, z: number, w: number, d: number, h: number): Box {
  const p = (a: number, b: number, c: number) => proj(v, a, b, c);
  const t = z + h;
  return {
    top: [p(x, y, t), p(x + w, y, t), p(x + w, y + d, t), p(x, y + d, t)],
    // The face at y + d: its baseline runs along x.
    front: [p(x, y + d, z), p(x + w, y + d, z), p(x + w, y + d, t), p(x, y + d, t)],
    // The face at x + w: its baseline runs along y.
    side: [p(x + w, y, z), p(x + w, y + d, z), p(x + w, y + d, t), p(x + w, y, t)],
  };
}

/**
 * An SVG matrix that lays flat 2D drawing (1 unit = 1 world unit) onto the
 * front face of a box, reading left to right on screen, with 2D y pointing down.
 * `o` is the 2D origin's screen point.
 */
export function frontFace(v: Iso, o: Pt): string {
  const ux = v.m * COS * v.S;
  const uy = 0.5 * v.S;
  // Keep text readable: if x runs leftwards on screen, read the face the other way.
  const s = ux < 0 ? -1 : 1;
  return `matrix(${round(ux * s)} ${round(uy * s)} 0 ${v.S} ${round(o[0])} ${round(o[1])})`;
}

export type Bounds = { x: number; y: number; w: number; h: number };

export function bounds(pts: Pt[], pad = 0): Bounds {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x = Math.min(...xs) - pad;
  const y = Math.min(...ys) - pad;
  return { x, y, w: Math.max(...xs) + pad - x, h: Math.max(...ys) + pad - y };
}
