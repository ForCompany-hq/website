"use client";

import { useState } from "react";
import type { Episode } from "@/lib/course";
import styles from "./EpisodeList.module.css";

type Copy = {
  free: string;
  locked: string;
  soon: string;
  play: string;
  minutes: string;
  kinds: { theory: string; practice: string; project: string };
};

/**
 * The episodes of one chapter. Free episodes play right here (from
 * youtube-nocookie.com, loaded only on play); the rest show a lock until the
 * visitor has access. Access itself comes later, with student accounts.
 */
export function EpisodeList({
  episodes,
  free,
  copy,
}: {
  episodes: Episode[];
  free: boolean;
  copy: Copy;
}) {
  const [playing, setPlaying] = useState<string | null>(null);

  return (
    <ol className={styles.list}>
      {episodes.map((e) => {
        const open = playing === e.code && e.youtubeId;
        return (
          <li key={e.code} className={styles.episode} data-free={free ? "" : undefined}>
            <span className={styles.code}>{e.code}</span>
            <span className={styles.title} lang="ar" dir="rtl">
              {e.title}
            </span>
            <span className={styles.kind}>
              {copy.kinds[e.kind as keyof Copy["kinds"]]}
              {"minutes" in e && e.minutes ? (
                <bdi className={styles.minutes}>
                  {copy.minutes.replace("{n}", String(e.minutes))}
                </bdi>
              ) : null}
            </span>
            <span className={styles.access}>
              {!free ? (
                <span className={styles.lock}>
                  <Lock />
                  {copy.locked}
                </span>
              ) : e.youtubeId ? (
                <button
                  type="button"
                  className={styles.play}
                  aria-expanded={!!open}
                  onClick={() => setPlaying(open ? null : e.code)}
                >
                  <span className={styles.tri} aria-hidden="true" />
                  {copy.play}
                </button>
              ) : (
                <span className={styles.free}>
                  {copy.free} · {copy.soon}
                </span>
              )}
            </span>
            {open ? (
              <div className={styles.player}>
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${e.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                  title={e.title}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

function Lock() {
  return (
    <svg className={styles.lockIcon} viewBox="0 0 12 14" aria-hidden="true">
      <path d="M3 6V4a3 3 0 0 1 6 0v2" />
      <rect x="1" y="6" width="10" height="7" />
    </svg>
  );
}
