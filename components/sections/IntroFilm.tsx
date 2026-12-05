"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Logo } from "@/components/ui/Logo";
import { BAR, SpecMark, type SpecLabels } from "./SpecMark";
import styles from "./IntroFilm.module.css";

/**
 * The home page's intro film: about thirty seconds on who FOR is, built from the
 * approved logo motion ("Spec + the blank opens"). The logo draws as a spec, its
 * bar opens to fill the frame, and each scene is opened and closed by the bar.
 *
 * It plays on its own, silent, and loops. It pauses off screen, in a background
 * tab and with the pause button. Under reduced motion it rests on the last scene.
 *
 * All scenes are in the page from the start, stacked, with the active one on top;
 * an inactive scene shows its last frame, so its text is painted at once and the
 * film never delays the page's largest paint.
 */
const SCENES = [
  { id: "logo", ms: 4500 },
  { id: "blank", ms: 4500 },
  { id: "problem", ms: 4500 },
  { id: "system", ms: 5000 },
  { id: "teach", ms: 5000 },
  { id: "product", ms: 3500 },
  { id: "end", ms: 3000 },
] as const;
type SceneId = (typeof SCENES)[number]["id"];
const LAST = SCENES.length - 1;
const TOTAL = SCENES.reduce((sum, s) => sum + s.ms, 0);

/** The bar is gold on its way into and out of the Academy's scene, signal otherwise. */
function wipeColour(from: SceneId, to: SceneId) {
  return from === "teach" || to === "teach" ? "var(--academy-gold)" : "var(--signal)";
}

/** Where the logo's bar sits inside the spec drawing (its viewBox is -38 -46 480 190). */
const BAR_BOX = {
  left: `${((BAR.x + 38) / 480) * 100}%`,
  top: `${((BAR.y + 46) / 190) * 100}%`,
  width: `${(BAR.width / 480) * 100}%`,
  height: `${(BAR.height / 190) * 100}%`,
};

export type FilmCopy = {
  play: string;
  pause: string;
  logo: { line: string };
  blank: { lead: string; items: string[] };
  problem: { line: string; note: string; label: string };
  system: {
    line: string;
    note: string;
    tag: string;
    parts: { input: string; model: string; output: string; frame: string };
  };
  teach: { line: string; note: string; tag: string; steps: string[] };
  product: { line: string; note: string; tag: string; label: string };
  end: { line: string; units: string };
};

export function IntroFilm({
  copy,
  spec,
  drawing,
  lang,
}: {
  copy: FilmCopy;
  spec: SpecLabels;
  drawing: string;
  lang: string;
}) {
  const [index, setIndex] = useState(0);
  const [loop, setLoop] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [started, setStarted] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const remaining = useRef<number | null>(null);

  const reduced = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
  const render = useSyncExternalStore(noop, getRenderMode, () => false);

  // Reduced motion: rest on the last scene until the reader presses play.
  const resting = reduced && !started;
  const shown = resting ? LAST : index;
  const running = !userPaused && visible && !resting && !render;

  // Hold still while off screen or in a background tab.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let onScreen = true;
    const update = () => setVisible(onScreen && document.visibilityState === "visible");
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = !!entry?.isIntersecting;
        update();
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  // Advance scene by scene; a pause keeps the time left in the scene.
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    const wait = remaining.current ?? SCENES[index]!.ms;
    let fired = false;
    const timer = window.setTimeout(() => {
      fired = true;
      if (index === LAST) setLoop((n) => n + 1);
      setIndex((index + 1) % SCENES.length);
    }, wait);
    return () => {
      window.clearTimeout(timer);
      remaining.current = fired ? null : wait - (performance.now() - start);
    };
  }, [running, index]);

  // Frame-exact seeking, only for rendering the film to a video file (?film=render).
  useEffect(() => {
    if (!render) return;
    const film = window as unknown as { __filmSeek?: (ms: number) => void; __filmTotal?: number };
    film.__filmTotal = TOTAL;
    film.__filmSeek = (ms: number) => {
      let at = ((ms % TOTAL) + TOTAL) % TOTAL;
      let i = 0;
      while (at >= SCENES[i]!.ms) at -= SCENES[i++]!.ms;
      flushSync(() => setIndex(i));
      for (const animation of root.current?.getAnimations({ subtree: true }) ?? []) {
        animation.pause();
        animation.currentTime = at;
      }
    };
  }, [render]);

  const toggle = () => {
    if (resting) {
      remaining.current = null;
      setStarted(true);
      setIndex(0);
      setUserPaused(false);
      return;
    }
    setUserPaused((p) => !p);
  };

  const paused = !running && !render;
  const scene = SCENES[shown]!.id;

  const sceneProps = (i: number) => {
    const id = SCENES[i]!.id;
    const prev = SCENES[(i - 1 + SCENES.length) % SCENES.length]!.id;
    const next = SCENES[(i + 1) % SCENES.length]!.id;
    return {
      className: styles.scene,
      "data-scene": id,
      "data-active": i === shown || undefined,
      style: {
        "--ms": `${SCENES[i]!.ms}ms`,
        "--wipe-in": wipeColour(prev, id),
        "--wipe-out": wipeColour(id, next),
      } as React.CSSProperties,
    };
  };

  const words = (text: string) => (
    <span className={styles.words}>
      {text}
      <span className={styles.wipe} />
    </span>
  );

  return (
    <div
      ref={root}
      className={`${styles.film} ${resting ? styles.still : ""}`}
      data-scene={scene}
      data-paused={paused || undefined}
      data-render={render || undefined}
    >
      <div className={styles.stage} aria-hidden="true">
        {/* 1. The logo draws as a spec; then its bar opens to fill the frame. */}
        <div {...sceneProps(0)}>
          <div className={styles.center}>
            <div className={styles.mark} dir="ltr">
              <SpecMark key={loop} label={drawing} labels={spec} lang={lang} />
              <span className={styles.barOpen} style={BAR_BOX} />
            </div>
            <p className={styles.caption}>{copy.logo.line}</p>
          </div>
        </div>

        {/* 2. The blank: everything we build is for ___. */}
        <div {...sceneProps(1)}>
          <span className={styles.coverIn} />
          <div className={styles.center}>
            <p className={styles.blankLead}>{copy.blank.lead}</p>
            <p className={styles.blank}>
              {copy.blank.items.map((item, i) => (
                <span
                  key={item}
                  className={styles.blankItem}
                  style={{ "--i": i } as React.CSSProperties}
                >
                  {item}
                </span>
              ))}
              <span className={styles.slot} />
            </p>
          </div>
          <span className={styles.coverOut} />
        </div>

        {/* 3. A real problem: one step in a process, marked. */}
        <div {...sceneProps(2)}>
          <span className={styles.coverIn} />
          <div className={styles.split}>
            <div className={styles.copy}>
              <p className={styles.line}>{words(copy.problem.line)}</p>
              <p className={styles.note}>{copy.problem.note}</p>
            </div>
            <div className={styles.process}>
              <span className={styles.processLine} />
              {[0, 1, 2, 3, 4].map((n) => (
                <span
                  key={n}
                  className={styles.node}
                  data-problem={n === 2 || undefined}
                  style={{ "--i": n } as React.CSSProperties}
                >
                  {n === 2 ? <span className={styles.nodeLabel}>{copy.problem.label}</span> : null}
                </span>
              ))}
            </div>
          </div>
          <span className={styles.coverOut} />
        </div>

        {/* 4. A system that works: input, model, output, inside the system. */}
        <div {...sceneProps(3)}>
          <span className={styles.coverIn} />
          <div className={styles.split}>
            <div className={styles.copy}>
              <p className={styles.tag}>{copy.system.tag}</p>
              <p className={styles.line}>{words(copy.system.line)}</p>
              <p className={styles.note}>{copy.system.note}</p>
            </div>
            <div className={styles.system}>
              <span className={styles.frameLabel}>{copy.system.parts.frame}</span>
              <div className={styles.flow}>
                <span className={styles.part}>{copy.system.parts.input}</span>
                <span className={styles.link} />
                <span className={`${styles.part} ${styles.model}`}>{copy.system.parts.model}</span>
                <span className={styles.link} />
                <span className={styles.part}>{copy.system.parts.output}</span>
                <span className={styles.pulse} />
              </div>
            </div>
          </div>
          <span className={styles.coverOut} />
        </div>

        {/* 5. We teach how it's built: the four steps of a lesson. */}
        <div {...sceneProps(4)} data-accent="academy">
          <span className={styles.coverIn} />
          <div className={styles.split}>
            <div className={styles.copy}>
              <p className={styles.tag}>{copy.teach.tag}</p>
              <p className={styles.line}>{words(copy.teach.line)}</p>
              <p className={styles.note}>{copy.teach.note}</p>
            </div>
            <div className={styles.lesson}>
              <span className={styles.stepsBar} />
              <ol className={styles.steps}>
                {copy.teach.steps.map((step, i) => (
                  <li
                    key={step}
                    className={styles.step}
                    style={{ "--i": i } as React.CSSProperties}
                  >
                    <span className={styles.stepNo}>{String(i + 1).padStart(2, "0")}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <span className={styles.coverOut} />
        </div>

        {/* 6. What repeats becomes a product: three builds settle into one. */}
        <div {...sceneProps(5)}>
          <span className={styles.coverIn} />
          <div className={styles.split}>
            <div className={styles.copy}>
              <p className={styles.tag}>{copy.product.tag}</p>
              <p className={styles.line}>{words(copy.product.line)}</p>
              <p className={styles.note}>{copy.product.note}</p>
            </div>
            <div className={styles.stack}>
              {[0, 1, 2].map((n) => (
                <span key={n} className={styles.build} style={{ "--i": n } as React.CSSProperties}>
                  <span />
                  <span />
                  <span />
                </span>
              ))}
              <span className={styles.product}>
                {copy.product.label}
                <span className={styles.productBar} />
              </span>
            </div>
          </div>
          <span className={styles.coverOut} />
        </div>

        {/* 7. The company, in one line; then the film fades back to the start. */}
        <div {...sceneProps(6)}>
          <span className={styles.coverIn} />
          <div className={styles.center}>
            <Logo ink="bone" height={88} alt="" className={styles.endLogo} />
            <p className={styles.endLine}>{copy.end.line}</p>
            <p className={styles.units}>{copy.end.units}</p>
          </div>
        </div>
      </div>

      <div className={styles.controls}>
        <ol className={styles.progress} aria-hidden="true">
          {SCENES.map((s, i) => (
            <li
              key={s.id}
              data-state={i < shown ? "done" : i === shown ? "now" : undefined}
              style={{ "--ms": `${s.ms}ms` } as React.CSSProperties}
            >
              <span />
            </li>
          ))}
        </ol>
        <button
          type="button"
          className={styles.toggle}
          onClick={toggle}
          aria-label={paused ? copy.play : copy.pause}
        >
          <span className={styles.icon} data-icon={paused ? "play" : "pause"} />
        </button>
      </div>
    </div>
  );
}

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function noop() {
  return () => {};
}

function getRenderMode() {
  return new URLSearchParams(window.location.search).get("film") === "render";
}
