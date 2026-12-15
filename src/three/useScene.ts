"use client";
import { type RefObject, useEffect, useRef, useState } from "react";

type Scene = { destroy: () => void };

const able = () => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "reduced";
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return "static";
  return "ready";
};

let webgl: boolean | undefined;
/** Asked once, after the page has loaded. Says no on computers that would draw 3D without a graphics card: the flat page is faster there. */
const hasWebGL = () => {
  if (webgl === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    const info = gl?.getExtension("WEBGL_debug_renderer_info");
    const card = gl ? String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : "";
    webgl = !!gl && !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(card);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webgl;
};

/**
 * Adds a 3D scene to markup that already works without it. The scene is fetched after the page has loaded and
 * only when its place comes near. With reduced motion, without WebGL or after an error the flat version stays.
 */
export function useScene<T extends Scene>(near: RefObject<HTMLElement | null>, load: (fail: () => void) => Promise<T | null>, ahead = "80% 0px") {
  const scene = useRef<T | null>(null);
  const [on, setOn] = useState(false);
  const start = useRef(load);

  useEffect(() => {
    const el = near.current;
    const state = able();
    document.documentElement.dataset.motion = state;
    if (!el || state !== "ready") return;
    let gone = false;
    const fail = () => { scene.current?.destroy(); scene.current = null; setOn(false); document.documentElement.dataset.motion = "static"; };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      start.current(fail).then((s) => {
        if (gone) return s?.destroy();
        scene.current = s;
        setOn(!!s);
        if (!s) document.documentElement.dataset.motion = "static";
      }).catch(fail);
    }, { rootMargin: ahead });
    const begin = () => { if (!gone) ("requestIdleCallback" in window ? window.requestIdleCallback : setTimeout)(() => {
      if (gone) return;
      if (hasWebGL()) io.observe(el); else document.documentElement.dataset.motion = "static";
    }); };
    if (document.readyState === "complete") begin(); else window.addEventListener("load", begin, { once: true });
    // Asking for less motion while the page is open brings the flat version back.
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const calm = () => { if (mq.matches) { fail(); document.documentElement.dataset.motion = "reduced"; } };
    mq.addEventListener("change", calm);
    return () => { gone = true; io.disconnect(); mq.removeEventListener("change", calm); window.removeEventListener("load", begin); scene.current?.destroy(); scene.current = null; };
  }, [near, ahead]);

  return [scene, on] as const;
}
