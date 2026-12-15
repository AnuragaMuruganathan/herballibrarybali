"use client";
import { useRef } from "react";
import { useScene } from "@/three/useScene";
import { Mark } from "./Logo";

/** The logo's leaves falling into the logo's bowl. The flat mark stands in until, or unless, the 3D one can run. */
export function Bowl() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [, solid] = useScene(box, async (fail) => {
    const { mountBowl } = await import("@/three/bowl");
    const section = box.current?.closest("section");
    const made = section && canvas.current ? mountBowl(section, canvas.current, fail) : null;
    await made?.prepare();
    return made;
  }, "400% 0px");
  return (
    <div ref={box} aria-hidden="true" className="relative min-w-0 flex-1 self-stretch">
      <div data-fallback className={`absolute inset-0 grid place-items-end justify-center ${solid ? "invisible" : ""}`}><Mark className="h-full max-h-[260px] w-full" /></div>
      <canvas ref={canvas} data-webgl className={`pointer-events-none absolute inset-0 size-full [mask-image:linear-gradient(transparent,#000_16%)] ${solid ? "" : "opacity-0"}`} />
    </div>
  );
}
