"use client";
import { useCallback, useRef } from "react";

/** On one-column screens the result of a choice can sit below the fold. Call reveal() after the choice to scroll it into view. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const reveal = useCallback(() => {
    if (window.innerWidth >= 1024) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => ref.current?.scrollIntoView({ block: "nearest", behavior: calm ? "instant" : "smooth" }));
  }, []);
  return [ref, reveal] as const;
}
