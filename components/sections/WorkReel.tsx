"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./WorkReel.module.css";

type Item = {
  slug: string;
  name: string;
  kind: string;
  problem: string;
  theme: { ground: string; ink: string; screen: string };
  shots: { src: string; title: string; body: string; alt: string }[];
  phone: string | null;
  note: string | null;
  link: string | null;
};

type Copy = { title: string; intro: string; choose: string; visit: string; waiting: string };

/* Lengths of the pinned reel, in screens of scrolling. */
const TITLE = 0.15; // the title holds before the bar opens
const OPEN = 0.7; // one scene opens over the last
const SHOT = 0.45; // one screen of a product
const TAIL = 0.15; // rest before the next scene

const PINNED =
  "(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * The work, as a reel. The logo's bar sits under the title; scrolling opens it
 * into the first project's scene, edge to edge in that project's colours. Its
 * real screens change inside the window as you scroll, then the next scene
 * opens over it. On phones the scenes follow one another, unpinned.
 *
 * Kept light: no library, one passive scroll listener with at most one update
 * per frame, which does nothing while the reel is off screen and writes only
 * custom properties that feed transforms and one clip. A scene's further
 * screens load only once the reel is about to reach it. Without JavaScript or
 * with reduced motion it is a plain list of scenes (see the CSS).
 */
export function WorkReel({ projects, copy }: { projects: Item[]; copy: Copy }) {
  const root = useRef<HTMLElement>(null);
  const scenes = useRef<(HTMLElement | null)[]>([]);
  // The scene on screen and the product screen shown in each scene.
  const [active, setActive] = useState(-1);
  const [steps, setSteps] = useState<number[]>(() => projects.map(() => 0));
  // On phones a tap on a caption wins over the scroll from then on.
  const picked = useRef(new Set<number>());

  // Where each scene starts to open, in screens from the top of the reel.
  const holds = projects.map((p) => Math.max(1, p.shots.length) * SHOT + TAIL);
  const starts = holds.map((_, i) =>
    holds.slice(0, i).reduce((at, hold) => at + OPEN + hold, TITLE),
  );
  const length = (starts.at(-1) ?? 0) + OPEN + (holds.at(-1) ?? 0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const pinned = window.matchMedia(PINNED);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let onScreen = false;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const list = scenes.current;
      const isPinned = pinned.matches;
      // Read first, then write.
      const top = el.getBoundingClientRect().top;
      const rects = isPinned ? [] : list.map((s) => s?.getBoundingClientRect());
      const at = -top / vh;
      let now = -1;
      const next: (number | null)[] = projects.map(() => null);

      projects.forEach((p, i) => {
        const s = list[i];
        if (!s) return;
        let open: number;
        let time: number;
        if (isPinned) {
          const from = starts[i] ?? 0;
          open = clamp((at - from) / OPEN);
          time = clamp((at - from - OPEN) / (holds[i] ?? 1));
          if (open > 0.85) now = i;
          const after = starts[i + 1];
          const cover = after === undefined ? 0 : clamp((at - after) / OPEN);
          s.style.setProperty("--cover", cover.toFixed(3));
          s.toggleAttribute("data-shut", open === 0 || cover === 1);
        } else {
          const r = rects[i];
          if (!r) return;
          open = clamp((vh - r.top) / (vh * 0.75));
          time = clamp((vh * 0.55 - r.top) / r.height);
          s.removeAttribute("data-shut");
          if (r.top < vh * 0.6) now = i;
        }
        s.style.setProperty("--open", open.toFixed(3));
        s.style.setProperty("--time", time.toFixed(3));
        if (p.shots.length && (isPinned || !picked.current.has(i))) {
          const usable = isPinned ? 1 - TAIL / (holds[i] ?? 1) : 1;
          next[i] = Math.min(p.shots.length - 1, Math.floor((time / usable) * p.shots.length));
        }
      });
      setActive(now);
      setSteps((old) => {
        const to = old.map((v, i) => next[i] ?? v);
        return to.every((v, i) => v === old[i]) ? old : to;
      });
    };

    const onScroll = () => {
      if (onScreen && !still.matches && !frame) frame = requestAnimationFrame(update);
    };
    const seen = new IntersectionObserver(
      ([e]) => {
        onScreen = !!e?.isIntersecting;
        onScroll();
      },
      { rootMargin: "50% 0px" },
    );
    seen.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // The reel's lengths follow from the projects, which never change on a page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects]);

  const goTo = (scene: number, shot = 0) => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia(PINNED).matches) {
      const at = (starts[scene] ?? 0) + OPEN + (shot + 0.4) * SHOT;
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + at * window.innerHeight, behavior: "smooth" });
    } else {
      picked.current.add(scene);
      setSteps((old) => old.map((v, i) => (i === scene ? shot : v)));
    }
  };

  const theme = projects[active]?.theme;

  return (
    <section
      id="work"
      ref={root}
      className={styles.reel}
      data-surface="dark"
      data-flow=""
      aria-labelledby="work-title"
      style={{ "--length": length } as CSSProperties}
    >
      <div className={styles.stage}>
        <header className={styles.title}>
          <h2 id="work-title">{copy.title}</h2>
          <p>{copy.intro}</p>
        </header>

        {projects.map((p, i) => {
          const step = steps[i] ?? 0;
          return (
            <article
              key={p.slug}
              id={`work-${p.slug}`}
              ref={(el) => {
                scenes.current[i] = el;
              }}
              className={styles.scene}
              data-first={i === 0 || undefined}
              data-shut=""
              aria-labelledby={`work-name-${p.slug}`}
              style={
                {
                  "--ground": p.theme.ground,
                  "--ink": p.theme.ink,
                  "--screen": p.theme.screen,
                  "--focus": p.theme.ink,
                  // Short names are set larger, so each fills its column.
                  "--letters": Math.max(
                    3.4,
                    [...p.name.normalize("NFD").replace(/\p{M}/gu, "")].length,
                  ),
                } as CSSProperties
              }
            >
              <div className={styles.inner}>
                <div className={styles.head}>
                  <p className={styles.kind}>{p.kind}</p>
                  <h3 id={`work-name-${p.slug}`} className={styles.name}>
                    {p.name}
                  </h3>
                  <p className={styles.problem}>{p.problem}</p>
                </div>

                <div className={styles.devices}>
                  <div className={styles.window}>
                    {p.shots.length ? (
                      p.shots.map((shot, k) =>
                        // The first screen waits for the scroll; the others for their scene.
                        k === 0 || active >= i - 1 ? (
                          <Image
                            key={shot.src}
                            src={shot.src}
                            alt={k === step ? shot.alt : ""}
                            fill
                            sizes="(min-width: 900px) 62vw, 116vw"
                            className={styles.shot}
                            data-at={k === step ? "now" : k < step ? "past" : "next"}
                          />
                        ) : null,
                      )
                    ) : (
                      <p className={`blueprint ${styles.waiting}`}>{copy.waiting}</p>
                    )}
                  </div>
                  {p.phone ? (
                    <div className={styles.phone}>
                      <Image src={p.phone} alt="" fill sizes="(min-width: 900px) 17vw, 38vw" />
                    </div>
                  ) : null}
                </div>

                <div className={styles.foot}>
                  {p.shots.length ? (
                    <ol className={styles.captions}>
                      {p.shots.map((shot, k) => (
                        <li key={shot.src}>
                          <button
                            type="button"
                            aria-current={k === step ? "true" : undefined}
                            onClick={() => goTo(i, k)}
                          >
                            <strong>{shot.title}</strong>
                            <span>{shot.body}</span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  ) : null}
                  {p.note ? <p className={styles.note}>{p.note}</p> : null}
                  {p.link ? (
                    <a href={p.link} className="bar-link" target="_blank" rel="noopener noreferrer">
                      {copy.visit}
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}

        <nav
          className={styles.index}
          aria-label={copy.choose}
          style={
            theme ? ({ "--ink": theme.ink, "--ground": theme.ground } as CSSProperties) : undefined
          }
        >
          {projects.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              aria-current={i === active ? "true" : undefined}
              onClick={() => goTo(i)}
            >
              {p.name}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
