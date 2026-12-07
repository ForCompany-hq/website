"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./CourseTrailer.module.css";

/**
 * The course trailer as the opening of the course page: it fills the first
 * screen like the home intro, with no player frame. The file is played exactly
 * as delivered (picture and sound unchanged).
 *
 * Browsers only allow sound after a tap, so it starts on its own without sound,
 * on a loop; "Play with sound" restarts it from the beginning with its sound
 * and plays it once. Off screen it pauses. Under reduced motion it does not
 * start on its own; the first frame waits with the same button.
 */
export function CourseTrailer({
  src,
  poster,
  label,
  copy,
  next,
}: {
  src: string;
  poster: string;
  label: string;
  copy: { sound: string; mute: string; replay: string; skip: string };
  /** Where "skip" goes: the id of the section after the trailer. */
  next: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);
  const [ended, setEnded] = useState(false);

  // Muted autoplay while on screen (and allowed); paused off screen.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          if ((!still || !v.muted) && !v.ended) v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: 0.25 },
    );
    seen.observe(v);
    return () => seen.disconnect();
  }, []);

  const playWithSound = () => {
    const v = video.current;
    if (!v) return;
    v.loop = false;
    v.muted = false;
    v.currentTime = 0;
    setSound(true);
    setEnded(false);
    v.play().catch(() => {
      // Some browsers still refuse: fall back to silence rather than a frozen frame.
      v.muted = true;
      setSound(false);
      v.play().catch(() => {});
    });
  };

  const mute = () => {
    const v = video.current;
    if (!v) return;
    v.muted = true;
    v.loop = true;
    setSound(false);
  };

  const onEnded = () => {
    // Once played with sound, it stops on its last frame and offers a replay.
    setEnded(true);
    setSound(false);
    if (video.current) video.current.muted = true;
  };

  return (
    <section className={styles.trailer} data-surface="dark" aria-label={label}>
      <div className={styles.stage}>
        <video
          ref={video}
          className={styles.video}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="auto"
          aria-label={label}
          onEnded={onEnded}
        />
      </div>
      <div className={styles.controls}>
        {sound ? (
          <button type="button" className={styles.sound} onClick={mute} aria-pressed="true">
            <span className={styles.icon} aria-hidden="true" />
            {copy.mute}
          </button>
        ) : (
          <button
            type="button"
            className={styles.sound}
            onClick={playWithSound}
            aria-pressed="false"
          >
            <span className={styles.icon} aria-hidden="true" />
            {ended ? copy.replay : copy.sound}
          </button>
        )}
        <a href={`#${next}`} className={styles.skip}>
          {copy.skip}
          <span aria-hidden="true" className={styles.down} />
        </a>
      </div>
    </section>
  );
}
