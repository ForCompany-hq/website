"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BAR, SpecMark, type SpecLabels } from "./SpecMark";
import styles from "./HeroFilm.module.css";

/**
 * The home page's intro film, made from the logo itself in the browser (no video
 * file): the spec draws, the bar drops into its slot, then the blank opens and
 * tells what FOR does, scene by scene, and settles back into the logo.
 *
 * Plays once on arrival, pauses when off screen or hidden, and has pause and
 * replay controls. Under prefers-reduced-motion it starts on the last frame and
 * plays only if asked.
 */
const SCENES = ["intro", "problem", "system", "teach", "product", "end"] as const;
type Scene = (typeof SCENES)[number];
type StoryScene = Exclude<Scene, "end">;
const STORY: StoryScene[] = ["intro", "problem", "system", "teach", "product"];

/** Milliseconds each scene holds before the next. */
const DURATION: Record<StoryScene, number> = {
  intro: 5200,
  problem: 3800,
  system: 4400,
  teach: 4400,
  product: 4600,
};

export type FilmCopy = {
  label: string;
  play: string;
  pause: string;
  replay: string;
  end: string;
  scenes: Record<StoryScene, string>;
  parts: { input: string; logic: string; output: string };
};

/** Three stations along the opened bar: input, logic, output. */
const OPEN_END = 440;
const SEGMENTS = (() => {
  const gap = 11;
  const width = (OPEN_END - BAR.x - 2 * gap) / 3;
  return [0, 1, 2].map((i) => ({ x: BAR.x + i * (width + gap), width }));
})();

export function HeroFilm({
  copy,
  labels,
  drawing,
  lang,
}: {
  copy: FilmCopy;
  labels: SpecLabels;
  drawing: string;
  lang: string;
}) {
  const [story, setScene] = useState<Scene>("intro");
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(true);
  const [run, setRun] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  // Reduced motion: start on the last frame, still, until the reader presses replay.
  const reduced = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
  const [started, setStarted] = useState(false);

  // Hold still while off screen or in a background tab.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting), {
      threshold: 0.25,
    });
    observer.observe(el);
    const onVisibility = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const scene: Scene = reduced && !started ? "end" : story;

  // Advance through the story.
  useEffect(() => {
    if (!playing || !visible || scene === "end") return;
    const next = SCENES[SCENES.indexOf(scene) + 1] ?? "end";
    const timer = window.setTimeout(() => setScene(next), DURATION[scene]);
    return () => window.clearTimeout(timer);
  }, [scene, playing, visible]);

  const replay = useCallback(() => {
    setRun((n) => n + 1);
    setScene("intro");
    setPlaying(true);
    setStarted(true);
  }, []);

  const caption = scene === "end" ? copy.end : copy.scenes[scene];
  const ended = scene === "end";
  const paused = (!playing || !visible) && !ended;

  return (
    <div
      ref={root}
      className={styles.film}
      data-scene={scene}
      data-paused={paused || undefined}
      data-run={run}
    >
      <SpecMark
        key={run}
        label={drawing}
        labels={labels}
        lang={lang}
        state="none"
        quiet={scene !== "intro" && scene !== "end"}
        className={styles.drawing}
      >
        <g className={styles.parts} aria-hidden="true">
          {SEGMENTS.map((segment, i) => (
            <rect
              key={i}
              className={styles.segment}
              x={segment.x}
              y={BAR.y}
              width={segment.width}
              height={BAR.height}
            />
          ))}
          {(["input", "logic", "output"] as const).map((part, i) => (
            <text
              key={part}
              className={styles.partLabel}
              x={(SEGMENTS[i]?.x ?? 0) + (SEGMENTS[i]?.width ?? 0) / 2}
              y="128"
              textAnchor="middle"
            >
              {copy.parts[part]}
            </text>
          ))}
        </g>
        <rect className={styles.bar} x={BAR.x} y={BAR.y} width={BAR.width} height={BAR.height} />
        <text className={styles.tag} x={BAR.x} y="128" aria-hidden="true">
          {scene === "product" ? "FOR Tech" : "FOR Academy"}
        </text>
      </SpecMark>

      <div className={styles.panel}>
        {/* One line at a time, like subtitles. Not announced: the same story is in the page. */}
        <p className={styles.caption} key={`${run}-${scene}`}>
          {caption}
        </p>
        <div className={styles.controls}>
          <ol className={styles.progress} aria-hidden="true">
            {STORY.map((s) => (
              <li
                key={s}
                data-state={
                  ended || STORY.indexOf(s) < STORY.indexOf(scene as StoryScene)
                    ? "done"
                    : s === scene
                      ? "now"
                      : undefined
                }
                style={{ "--d": `${DURATION[s]}ms` } as React.CSSProperties}
              />
            ))}
          </ol>
          {ended ? (
            <button type="button" className={styles.button} onClick={replay}>
              <ReplayIcon />
              {copy.replay}
            </button>
          ) : (
            <button
              type="button"
              className={styles.button}
              onClick={() => setPlaying((p) => !p)}
              aria-pressed={!playing}
            >
              {playing ? <PauseIcon /> : <PlayIcon />}
              {playing ? copy.pause : copy.play}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia(REDUCED).matches;
}

function PauseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <rect x="2" y="1" width="3" height="10" fill="currentColor" />
      <rect x="7" y="1" width="3" height="10" fill="currentColor" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2 1l9 5-9 5z" fill="currentColor" />
    </svg>
  );
}

function ReplayIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M1 9h10" stroke="currentColor" strokeWidth="2" />
      <path d="M1 3h7M6 1l2 2-2 2" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  );
}
