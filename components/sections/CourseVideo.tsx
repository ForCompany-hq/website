"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./CourseVideo.module.css";

/**
 * The course introduction video: a file served by the website, or a YouTube
 * video. Nothing is loaded from YouTube until the
 * visitor presses play (the privacy page says so); then the player loads from
 * youtube-nocookie.com. Without a video ID it shows a "coming soon" frame.
 */
export function CourseVideo({
  src,
  poster,
  youtubeId,
  title,
  play,
  soon,
  note,
}: {
  src?: string | null;
  poster?: string | null;
  youtubeId: string | null;
  title: string;
  play: string;
  soon: string;
  note: string;
}) {
  const [on, setOn] = useState(false);
  const clip = useRef<HTMLVideoElement>(null);

  // The roadmap has no sound: play it muted on a loop while it is on screen,
  // unless the visitor asks for less motion. Off screen it pauses (no decoding).
  useEffect(() => {
    const v = clip.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.25 },
    );
    seen.observe(v);
    return () => seen.disconnect();
  }, []);

  // A file served by the website, in the browser's own player.
  if (src && !youtubeId) {
    return (
      <div className={styles.frame} data-ready="">
        <video
          className={styles.player}
          src={src}
          poster={poster ?? undefined}
          ref={clip}
          muted
          loop
          controls
          playsInline
          preload="metadata"
          aria-label={title}
        />
      </div>
    );
  }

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
