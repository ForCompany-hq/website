"use client";

import { useEffect, useRef } from "react";

/**
 * Moves the track map a little: the pointer tilts the ground, and scrolling
 * pans along the road, as a camera would. Nothing moves for visitors who ask
 * for reduced motion. The map itself is drawn on the server.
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
    let frame = 0;
    const target = { rx: 0, ry: 0 };
    const now = { rx: 0, ry: 0 };

    const scroll = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      el.style.setProperty("--p", p.toFixed(3));
    };

    const step = () => {
      now.rx += (target.rx - now.rx) * 0.08;
      now.ry += (target.ry - now.ry) * 0.08;
      el.style.setProperty("--rx", `${now.rx.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${now.ry.toFixed(2)}deg`);
      const settled = Math.abs(target.rx - now.rx) < 0.01 && Math.abs(target.ry - now.ry) < 0.01;
      frame = settled ? 0 : requestAnimationFrame(step);
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      target.ry = x * 6;
      target.rx = -y * 5;
      kick();
    };
    const leave = () => {
      target.rx = 0;
      target.ry = 0;
      kick();
    };

    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.dataset.in = "";
          seen.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    seen.observe(el);

    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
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
