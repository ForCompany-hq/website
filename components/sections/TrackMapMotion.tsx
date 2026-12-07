"use client";

import { useEffect, useRef } from "react";

/**
 * Moves the track map a little: the pointer tilts the ground, and scrolling
 * pans along the road, as a camera would. Work happens at most once a frame and
 * only while the map is on screen; off screen its loops pause. Nothing moves for
 * visitors who ask for reduced motion. The map itself is drawn on the server.
 */
export function TrackMapMotion({
  className,
  dir,
  children,
}: {
  className?: string;
  dir: 1 | -1;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    el.dataset.armed = "";
    let onScreen = false;
    let frame = 0;
    let scrollQueued = false;
    const target = { rx: 0, ry: 0 };
    const now = { rx: 0, ry: 0 };
    const svgs = () => el.querySelectorAll("svg");

    const pan = () => {
      scrollQueued = false;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      el.style.setProperty("--p", p.toFixed(3));
    };
    const onScroll = () => {
      if (!onScreen || scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(pan);
    };

    const step = () => {
      now.rx += (target.rx - now.rx) * 0.1;
      now.ry += (target.ry - now.ry) * 0.1;
      el.style.setProperty("--rx", `${now.rx.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${now.ry.toFixed(2)}deg`);
      const settled = Math.abs(target.rx - now.rx) < 0.01 && Math.abs(target.ry - now.ry) < 0.01;
      if (settled) {
        frame = 0;
        delete el.dataset.tilting;
      } else {
        frame = requestAnimationFrame(step);
      }
    };
    const kick = () => {
      el.dataset.tilting = "";
      if (!frame) frame = requestAnimationFrame(step);
    };

    let rect: DOMRect | null = null;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      rect ??= el.getBoundingClientRect();
      target.ry = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
      target.rx = -((e.clientY - rect.top) / rect.height - 0.5) * 5;
      kick();
    };
    const leave = () => {
      rect = null;
      target.rx = 0;
      target.ry = 0;
      kick();
    };

    // On screen: play, and arrive the first time. Off screen: everything holds still.
    const seen = new IntersectionObserver(
      ([entry]) => {
        onScreen = !!entry?.isIntersecting;
        if (onScreen) {
          el.dataset.in = "";
          delete el.dataset.offscreen;
          svgs().forEach((s) => s.unpauseAnimations?.());
          pan();
        } else {
          el.dataset.offscreen = "";
          svgs().forEach((s) => s.pauseAnimations?.());
        }
      },
      { threshold: 0.15 },
    );
    seen.observe(el);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={ref} className={className} style={{ "--dir": dir } as React.CSSProperties}>
      {children}
    </div>
  );
}
