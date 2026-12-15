// Adapted from the brief2motion kit (three-stage.js and motion-core.js), MIT, https://github.com/qualixar/brief2motion
import { type Camera, type Material, type Mesh, type Scene, SRGBColorSpace, type Texture, WebGLRenderer } from "three";

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** The part of a 0..1 progress between two points, itself 0..1. */
export const slice = (p: number, from: number, to: number) => clamp((p - from) / (to - from));
export const outCubic = (t: number) => 1 - (1 - t) ** 3;

export { Glide } from "@/lib/glide";

type Options = {
  scene: Scene;
  camera: Camera;
  /** Called when the canvas box changes. */
  resize: (w: number, h: number) => void;
  /** Runs before every drawn frame. Return true to ask for another one. */
  frame: (dt: number) => boolean;
  /** The graphics context is gone: show the flat version again. */
  lost: () => void;
  dprCap?: number;
};

/** Draws only while something changes, the canvas is on screen and the tab is open. Returns null without WebGL 2. */
export function createStage(canvas: HTMLCanvasElement, { scene, camera, resize, frame, lost, dprCap = 2 }: Options) {
  let renderer: WebGLRenderer;
  try { renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { return null; }
  renderer.outputColorSpace = SRGBColorSpace;
  let raf = 0, last = 0, live = false, seen = false, wanted = true, w = 0, h = 0, slow = 0;

  const tick = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    // A device that cannot hold about 14 frames a second gets the flat version back.
    slow = last && now - last > 70 ? slow + 1 : Math.max(0, slow - 1);
    last = now;
    if (slow > 24) { live = false; lost(); return; }
    wanted = frame(dt);
    renderer.render(scene, camera);
    if (wanted) queue(); else last = 0;
  };
  const queue = () => { if (!raf && live && seen && w && !document.hidden) raf = requestAnimationFrame(tick); };
  const invalidate = () => { wanted = true; queue(); };
  const size = () => {
    const cw = canvas.clientWidth, ch = canvas.clientHeight, dpr = Math.min(dprCap, devicePixelRatio || 1);
    if (!cw || !ch) return;
    if (cw !== w || ch !== h || renderer.getPixelRatio() !== dpr) {
      w = cw; h = ch;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
    }
    resize(w, h);
    invalidate();
  };

  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) last = 0; else if (wanted) queue(); }, { rootMargin: "60px" });
  io.observe(canvas);
  const onTab = () => { last = 0; if (wanted) queue(); };
  const onLost = (e: Event) => { e.preventDefault(); lost(); };
  document.addEventListener("visibilitychange", onTab);
  canvas.addEventListener("webglcontextlost", onLost);

  return {
    renderer, invalidate,
    /** Nothing is drawn before this. It lets a scene prepare its parts in small steps first. */
    async start() {
      await Promise.race([renderer.compileAsync(scene, camera).catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
      live = true;
      invalidate();
    },
    destroy() {
      cancelAnimationFrame(raf); raf = -1;
      ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", onTab);
      canvas.removeEventListener("webglcontextlost", onLost);
      scene.traverse((o) => free(o as Mesh));
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}

/** Releases what a mesh holds on the graphics card. */
export function free(o: Mesh) {
  o.geometry?.dispose();
  for (const m of [o.material].flat().filter(Boolean) as Material[]) {
    for (const v of Object.values(m)) if ((v as Texture | null)?.isTexture) (v as Texture).dispose();
    m.dispose();
  }
}
