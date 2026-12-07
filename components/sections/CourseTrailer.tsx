"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./CourseTrailer.module.css";

/**
 * The course trailer as the opening of the course page: it runs edge to edge
 * and fills the first screen, as part of the page rather than a player. The
 * file is played exactly as delivered (picture and sound unchanged).
 *
 * Browsers only allow sound after a tap, so it starts on its own without sound,
 * on a loop. The one control is a small speaker in the top corner: tapping it
 * restarts the trailer from the beginning with its sound (played once); tapping
 * it again mutes. Off screen it pauses. Under reduced motion it does not start
 * on its own; the first frame waits with the same speaker.
 */
export function CourseTrailer({
  src,
  poster,
  label,
  copy,
}: {
  src: string;
  poster: string;
  label: string;
  copy: { sound: string; mute: string; replay: string };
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
    // Once played with sound, it stops on its last frame; the speaker replays it.
    setEnded(true);
    setSound(false);
    if (video.current) video.current.muted = true;
  };

  const name = sound ? copy.mute : ended ? copy.replay : copy.sound;

  return (
    <section className={styles.trailer} data-surface="dark" aria-label={label}>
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
      <button
        type="button"
        className={styles.sound}
        onClick={sound ? mute : playWithSound}
        aria-pressed={sound}
        aria-label={name}
        title={name}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path className={styles.speaker} d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
          {sound ? (
            <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
          ) : (
            <path d="M16 9.5l5 5M21 9.5l-5 5" />
          )}
        </svg>
      </button>
    </section>
  );
}
