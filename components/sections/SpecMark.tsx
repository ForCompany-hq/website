import type { ReactNode } from "react";
import { BAR, WORDMARK_PATH, WORDMARK_TRANSFORM } from "@/lib/brand/wordmark";
import styles from "./SpecMark.module.css";

const GAP_START = BAR.x - 10;
const BAR_END = BAR.x + BAR.width;
const BAR_MID = BAR.x + BAR.width / 2;

/**
 * The FOR logo drawn as an engineering spec, after the approved motion logo
 * ("Spec + the blank opens"): the measurements draw in, the glyphs appear, the bar
 * drops into its slot and then blinks. Static under prefers-reduced-motion.
 * Logo units: cap height 100, so every label is a real measurement.
 */
export { BAR };

export type SpecLabels = { cap: string; gap: string; slot: string; bar: string; baseline: string };

export function SpecMark({
  label,
  labels,
  lang,
  state = "filled",
  quiet = false,
  className,
  children,
}: {
  label: string;
  labels: SpecLabels;
  lang: string;
  /**
   * `filled`: the bar drops into its slot and blinks. `empty`: the slot stays a
   * dashed outline (a unit not built yet). `none`: no bar; `children` draw their own.
   */
  state?: "filled" | "empty" | "none";
  /** Fades the bar-width dimension, for scenes that move the bar. */
  quiet?: boolean;
  className?: string;
  /** Extra SVG drawn on top, in logo units. */
  children?: ReactNode;
}) {
  return (
    <svg
      className={[styles.svg, className].filter(Boolean).join(" ")}
      data-state={state}
      data-quiet={quiet || undefined}
      viewBox="-38 -46 480 190"
      role="img"
      aria-label={label}
      direction="ltr"
      lang={lang}
    >
      <g className={styles.lines}>
        {/* The open line: the baseline runs on past the bar. */}
        <line x1="-38" y1="100" x2="440" y2="100" pathLength={1} />
        {/* Cap height. */}
        <line x1="-12" y1="0" x2="-12" y2="100" pathLength={1} />
        <line x1="-17" y1="0" x2="-7" y2="0" pathLength={1} />
        <line x1="-17" y1="100" x2="-7" y2="100" pathLength={1} />
        {/* Gap between the R and the bar. */}
        <line x1={GAP_START} y1="-22" x2={GAP_START} y2="-10" pathLength={1} />
        <line x1={BAR.x} y1="-22" x2={BAR.x} y2="-10" pathLength={1} />
        <line x1={GAP_START} y1="-16" x2={BAR.x} y2="-16" pathLength={1} />
        <line x1="440" y1="94" x2="440" y2="106" pathLength={1} />
      </g>
      {/* Bar width: its own group, so the intro film can fade it. */}
      <g className={`${styles.lines} ${styles.barDim}`}>
        <line x1={BAR.x} y1="110" x2={BAR.x} y2="122" pathLength={1} />
        <line x1={BAR_END} y1="110" x2={BAR_END} y2="122" pathLength={1} />
        <line x1={BAR.x} y1="116" x2={BAR_END} y2="116" pathLength={1} />
        <text x={BAR_MID} y="138" textAnchor="middle" className={styles.text}>
          {labels.bar}
        </text>
      </g>
      <g className={styles.guides}>
        <line x1="-7" y1="0" x2={BAR_END + 20} y2="0" />
        <rect x={BAR.x} y={BAR.y} width={BAR.width} height={BAR.height} />
      </g>

      <g className={styles.text}>
        <text x="-21" y="50" transform="rotate(-90 -21 50)" textAnchor="middle">
          {labels.cap}
        </text>
        <text x={(GAP_START + BAR.x) / 2} y="-28" textAnchor="middle">
          {labels.gap}
        </text>
        <text x={BAR_MID} y="74" textAnchor="middle">
          {labels.slot}
        </text>
        <text x="0" y="118" className={styles.start}>
          {labels.baseline}
        </text>
      </g>

      <path className={styles.glyphs} transform={WORDMARK_TRANSFORM} d={WORDMARK_PATH} />
      {state === "filled" ? (
        <rect className={styles.bar} x={BAR.x} y={BAR.y} width={BAR.width} height={BAR.height} />
      ) : null}
      {children}
    </svg>
  );
}
