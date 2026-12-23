"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./Work.module.css";

type Shot = { src: string; title: string; body: string; alt: string };

/**
 * One project's screens. It starts as a line drawing; the logo's bar passes
 * across and leaves the working product behind it. The same pass brings each
 * further screen. They advance on their own while the sheet is in view, until
 * the visitor chooses one (or rests the pointer or focus on it).
 *
 * No scroll listener and no timers: one IntersectionObserver, and the caption's
 * own progress bar (a CSS animation) says when to move on. Without JavaScript
 * or with reduced motion the first screen simply stands there.
 */
export function WorkStage({
  shots,
  wire,
  phone,
  phoneRatio,
  waiting,
  head,
  foot,
}: {
  shots: Shot[];
  wire: string | null;
  phone: string | null;
  phoneRatio?: number;
  waiting: string;
  head: ReactNode;
  foot: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  // still: as rendered. armed: drawn, waiting to be seen. run: the bar has passed.
  const [phase, setPhase] = useState<"still" | "armed" | "run">("still");
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [last, setLast] = useState<number | null>(null);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e) return;
        const on = e.intersectionRatio >= 0.45;
        setVisible(on);
        setPhase((p) => (on ? "run" : p === "still" ? "armed" : p));
      },
      { threshold: [0, 0.45] },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const show = (to: number) => {
    if (to === step) return;
    setLast(step);
    setStep(to);
  };

  return (
    <div
      className={styles.pair}
      data-phase={phase}
      data-auto={(auto && phase === "run" && shots.length > 1) || undefined}
      data-paused={!visible || undefined}
    >
      <div ref={root} className={styles.stage}>
        <span className={styles.marks} aria-hidden="true" />
        <div className={styles.window}>
          {wire ? (
            <Image
              src={wire}
              alt=""
              fill
              sizes="(min-width: 1100px) 760px, (min-width: 700px) 90vw, 125vw"
              className={styles.wire}
            />
          ) : null}
          {shots.map((shot, i) =>
            // The first screen lazily; the others once the sheet has been reached.
            i === 0 || phase === "run" || i === step ? (
              <Image
                key={shot.src}
                src={shot.src}
                alt={i === step ? shot.alt : ""}
                fill
                sizes="(min-width: 1100px) 760px, (min-width: 700px) 90vw, 125vw"
                className={styles.shot}
                data-at={i === step ? "now" : i === last ? "last" : undefined}
              />
            ) : null,
          )}
          {shots.length ? (
            <span key={step} className={styles.bar} aria-hidden="true" />
          ) : (
            <p className={styles.waiting}>{waiting}</p>
          )}
        </div>
        {phone ? (
          <div className={styles.phone} style={{ aspectRatio: phoneRatio }}>
            <Image src={phone} alt="" fill sizes="(min-width: 1100px) 190px, 28vw" />
          </div>
        ) : null}
      </div>

      <div className={styles.side}>
        <div className={styles.head}>{head}</div>
        {shots.length ? (
          <ol className={styles.captions}>
            {shots.map((shot, i) => (
              <li key={shot.src}>
                <button
                  type="button"
                  aria-current={i === step ? "true" : undefined}
                  onClick={() => {
                    setAuto(false);
                    show(i);
                  }}
                >
                  <span className={styles.track} aria-hidden="true">
                    <i
                      onAnimationEnd={() => {
                        if (auto) show((step + 1) % shots.length);
                      }}
                    />
                  </span>
                  <strong>{shot.title}</strong>
                  <span className={styles.body}>{shot.body}</span>
                </button>
              </li>
            ))}
          </ol>
        ) : null}
        {foot}
      </div>
    </div>
  );
}
