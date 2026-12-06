"use client";

import { useState } from "react";
import styles from "./CourseVideo.module.css";

/**
 * The course introduction video. Nothing is loaded from YouTube until the
 * visitor presses play (the privacy page says so); then the player loads from
 * youtube-nocookie.com. Without a video ID it shows a "coming soon" frame.
 */
export function CourseVideo({
  youtubeId,
  title,
  play,
  soon,
  note,
}: {
  youtubeId: string | null;
  title: string;
  play: string;
  soon: string;
  note: string;
}) {
  const [on, setOn] = useState(false);

  if (youtubeId && on) {
    return (
      <div className={styles.frame}>
        <iframe
          className={styles.player}
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.frame} data-ready={youtubeId ? "" : undefined}>
        <span className={styles.corner} aria-hidden="true">
          {title}
        </span>
        {youtubeId ? (
          <button type="button" className={styles.play} onClick={() => setOn(true)}>
            <span className={styles.icon} aria-hidden="true" />
            <span>{play}</span>
          </button>
        ) : (
          <p className={styles.soon}>
            <span className={styles.icon} aria-hidden="true" />
            <span>{soon}</span>
          </p>
        )}
        <span className={styles.bar} aria-hidden="true" />
      </div>
      {youtubeId ? <p className={styles.note}>{note}</p> : null}
    </div>
  );
}
