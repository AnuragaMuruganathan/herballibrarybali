"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { MotionConfig } from "framer-motion";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollToPlugin, SplitText);

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** How the tiles of one section arrive. Every section uses a different move. */
const enters: Record<string, gsap.TweenVars> = {
  flip: { rotationX: -82, opacity: 0, transformOrigin: "50% 0%", transformPerspective: 900, duration: 0.6, stagger: 0.06, ease: "power3.out" },
  turn: { rotationY: 80, opacity: 0, transformOrigin: "0% 50%", transformPerspective: 1200, duration: 0.6, stagger: 0.09, ease: "power3.out" },
  slide: { xPercent: -104, duration: 0.55, stagger: 0.05, ease: "power3.out" },
  swing: { rotation: -7, y: -46, opacity: 0, transformOrigin: "50% 0%", duration: 0.6, stagger: 0.1, ease: "back.out(2.2)" },
  words: { x: -26, opacity: 0, duration: 0.45, stagger: { each: 0.014, from: "start" }, ease: "power2.out" },
  unroll: { clipPath: "inset(0% 0% 100% 0%)", duration: 0.55, stagger: 0.08, ease: "power3.inOut" },
};

/**
 * One GSAP layer for the page. Markup opts in with data attributes:
 *   data-lines            heading lines rise out of a mask
 *   data-fill             words take on colour as the line scrolls up
 *   data-enter="flip"…    children marked data-item arrive with that move
 *   data-open-as="circle|left|up" a photo uncovers
 *   data-drift            a photo moves slightly inside its own frame
 * Hidden states are set here only, so everything shows without JavaScript.
 */
export function Motion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const path = usePathname();

  // Menu links glide to their section and stay in the address bar.
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="/#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || window.location.pathname !== "/") return;
      const id = a.hash.slice(1);
      const to = document.getElementById(id);
      if (!to) return;
      e.preventDefault();
      window.history.pushState(null, "", a.hash);
      const done = () => to.focus({ preventScroll: true });
      const offsetY = document.querySelector("header")?.offsetHeight ?? 0;
      if (calm()) { gsap.set(window, { scrollTo: { y: to, offsetY } }); done(); return; }
      gsap.to(window, { scrollTo: { y: to, offsetY, autoKill: true }, duration: 0.9, ease: "power3.inOut", overwrite: true, onComplete: done });
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const all = gsap.utils.toArray<HTMLElement>;
      const wide = window.innerWidth >= 1024;
      const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.85;

      all("[data-lines]").filter(below).forEach((el) => {
        gsap.set(el, { opacity: 0 });
        ScrollTrigger.create({ trigger: el, start: "top 86%", once: true, onEnter: () => {
          const split = SplitText.create(el, { type: "lines", mask: "lines" });
          gsap.set(el, { opacity: 1 });
          gsap.from(split.lines, { yPercent: 112, rotation: 3, transformOrigin: "0% 100%", duration: 0.6, stagger: 0.09, ease: "power3.out", onComplete: () => split.revert() });
        } });
      });

      all("[data-fill]").filter(below).forEach((el) => {
        const split = SplitText.create(el, { type: "words" });
        gsap.fromTo(split.words, { opacity: 0.18 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 92%", end: wide ? "top 34%" : "top 62%", scrub: 0.4 } });
      });

      all("[data-enter]").filter(below).forEach((el) => {
        const items = el.querySelectorAll("[data-item]");
        gsap.from(items, { ...enters[el.dataset.enter!], clearProps: "transform,opacity,clipPath", scrollTrigger: { trigger: wide ? el.closest("section") : el, start: wide ? "top 72%" : "top 96%", once: true } });
      });

      const shapes: Record<string, [string, string]> = {
        circle: ["circle(0% at 50% 60%)", "circle(80% at 50% 60%)"],
        left: ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"],
        up: ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"],
      };
      all("[data-open-as]").filter(below).forEach((el) => {
        const [a, b] = shapes[el.dataset.openAs!];
        gsap.fromTo(el, { clipPath: a }, { clipPath: b, duration: 0.6, ease: "power2.inOut", clearProps: "clipPath", scrollTrigger: { trigger: el.parentElement, start: wide ? "top 72%" : "top 92%", once: true } });
      });

      all("[data-drift]").forEach((el) => {
        gsap.fromTo(el, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.3 } });
      });
    });
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => { window.removeEventListener("load", refresh); mm.revert(); };
  }, { scope: root, dependencies: [path], revertOnUpdate: true });

  return (
    <MotionConfig reducedMotion="user">
      <div ref={root}>{children}</div>
    </MotionConfig>
  );
}
