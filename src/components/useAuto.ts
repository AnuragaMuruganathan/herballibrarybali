"use client";
import { useCallback, useEffect, useRef } from "react";

/**
 * Moves a picture set on by itself while it is on screen: one full round, then it rests.
 * Hovering or focusing holds it; any choice by the visitor ends it. Reduced motion never starts it.
 */
export function useAuto<T extends HTMLElement>(count: number, next: () => void, ms = 4200) {
  const root = useRef<T>(null);
  const left = useRef(count);
  const step = useRef(next);
  useEffect(() => { step.current = next; });

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.4 });
    io.observe(el);
    const t = setInterval(() => {
      if (left.current <= 0) return clearInterval(t);
      if (!seen || document.hidden || el.matches(":hover") || el.querySelector(":focus-visible")) return;
      left.current--;
      step.current();
    }, ms);
    return () => { clearInterval(t); io.disconnect(); };
  }, [ms]);

  const stop = useCallback(() => { left.current = 0; }, []);
  return [root, stop] as const;
}
