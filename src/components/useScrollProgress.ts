"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Calls `onProgress` with 0 → 1 while `ref` travels through the viewport
 * (0: its top reaches the bottom of the screen, 1: its bottom leaves the top).
 * Does nothing for visitors who prefer reduced motion, so the default styles must be readable.
 */
export default function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  onProgress: (progress: number, viewport: number) => void,
) {
  const callback = useRef(onProgress);
  useEffect(() => {
    callback.current = onProgress;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      callback.current(Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh))), vh);
    };
    const schedule = () => {
      raf ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}
