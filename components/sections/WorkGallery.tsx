"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import styles from "./WorkGallery.module.css";

type Item = {
  slug: string;
  name: string;
  kind: string;
  problem: string;
  built: string;
  note: string | null;
  stack: string[];
  link: string | null;
  images: { src: string; alt: string }[];
};

type Copy = {
  choose: string;
  problem: string;
  built: string;
  visit: string;
  picture: string;
  waiting: string;
};

/**
 * The logo's own move as a gallery: the bar slides along the baseline to the
 * chosen project, and that project's picture opens like the blank. On phones
 * the projects are simply listed, one under the other.
 *
 * Light by design: no library and no timers, only transforms move, and
 * pictures wait until the gallery is near the screen.
 */
export function WorkGallery({
  projects,
  copy,
  rtl,
}: {
  projects: Item[];
  copy: Copy;
  rtl: boolean;
}) {
  const [active, setActive] = useState(0);
  // Pictures open only when someone chooses, never on page load.
  const [chosen, setChosen] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const show = (i: number) => {
    if (i === active) return;
    setActive(i);
    setChosen(true);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const last = projects.length - 1;
    const next = rtl ? "ArrowLeft" : "ArrowRight";
    const prev = rtl ? "ArrowRight" : "ArrowLeft";
    let to: number;
    if (e.key === next) to = active === last ? 0 : active + 1;
    else if (e.key === prev) to = active === 0 ? last : active - 1;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = last;
    else return;
    e.preventDefault();
    show(to);
    tabs.current[to]?.focus();
  };

  return (
    <div
      className={styles.gallery}
      data-chosen={chosen || undefined}
      style={{ "--count": projects.length, "--at": active } as CSSProperties}
    >
      <div className={styles.stage}>
        {projects.map((p, i) => (
          <Panel key={p.slug} item={p} index={i} active={i === active} copy={copy} />
        ))}
      </div>
      <div className={styles.line} role="tablist" aria-label={copy.choose} onKeyDown={onKeyDown}>
        {projects.map((p, i) => (
          <button
            key={p.slug}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`work-tab-${p.slug}`}
            aria-controls={`work-${p.slug}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            className={styles.tab}
            onClick={() => show(i)}
          >
            <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
            <span className={styles.tabName}>{p.name}</span>
          </button>
        ))}
        <span className={styles.bar} aria-hidden="true" />
      </div>
    </div>
  );
}

function Panel({
  item,
  index,
  active,
  copy,
}: {
  item: Item;
  index: number;
  active: boolean;
  copy: Copy;
}) {
  const [picture, setPicture] = useState(0);
  const shown = item.images[picture];

  return (
    <article
      id={`work-${item.slug}`}
      role="tabpanel"
      aria-labelledby={`work-name-${item.slug}`}
      className={styles.panel}
      data-active={active || undefined}
    >
      <div className={styles.frame}>
        {shown ? (
          <Image
            src={shown.src}
            alt={shown.alt}
            fill
            sizes="(min-width: 1240px) 800px, (min-width: 900px) 64vw, 100vw"
            className={styles.picture}
          />
        ) : (
          <div className={`blueprint ${styles.waiting}`}>
            <span className={styles.big} aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className={styles.slot} aria-hidden="true" />
            <p>{copy.waiting}</p>
            <p className={styles.size} dir="ltr">
              1600 × 1000
            </p>
          </div>
        )}
      </div>
      <div className={styles.text}>
        <p className={styles.kind}>{item.kind}</p>
        <h3 id={`work-name-${item.slug}`} className={styles.name}>
          {item.name}
        </h3>
        <dl className={styles.facts}>
          <div>
            <dt>{copy.problem}</dt>
            <dd>{item.problem}</dd>
          </div>
          <div>
            <dt>{copy.built}</dt>
            <dd>{item.built}</dd>
          </div>
        </dl>
        {item.stack.length ? (
          <ul className={styles.stack} dir="ltr">
            {item.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        ) : null}
        {item.images.length > 1 ? (
          <div className={styles.pictures}>
            {item.images.map((image, i) => (
              <button
                key={image.src}
                type="button"
                aria-label={`${copy.picture} ${i + 1}`}
                aria-pressed={i === picture}
                onClick={() => setPicture(i)}
              >
                <Image src={image.src} alt="" fill sizes="80px" className={styles.picture} />
              </button>
            ))}
          </div>
        ) : null}
        {item.note ? <p className={styles.note}>{item.note}</p> : null}
        {item.link ? (
          <a href={item.link} className="bar-link" target="_blank" rel="noopener noreferrer">
            {copy.visit}
          </a>
        ) : null}
      </div>
    </article>
  );
}
