"use client";

import { useEffect, useRef } from "react";

/**
 * Wraps a small looping animation and pauses it while it is off screen
 * (sets data-offscreen; the global rule pauses every animation inside).
 */
export function PauseOffscreen({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) delete el.dataset.offscreen;
      else el.dataset.offscreen = "";
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  return (
    <span ref={ref} className={className}>
      {children}
    </span>
  );
}
