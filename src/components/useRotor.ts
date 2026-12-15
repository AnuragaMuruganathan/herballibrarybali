"use client";
import { useEffect, useState } from "react";
import { Glide } from "@/lib/glide";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Turns something to a position and then rests. It asks for frames only while it is moving. */
class Rotor {
  private g: Glide;
  private raf = 0;
  private last = 0;
  private time = 0.36;
  private draw: (at: number) => void = () => {};
  private rest: () => void = () => {};
  constructor(at: number) { this.g = new Glide(at); }
  on(draw: (at: number) => void, rest?: () => void) { this.draw = draw; if (rest) this.rest = rest; }
  get at() { return this.g.at; }
  get target() { return this.g.to; }
  /** Glide there. It looks settled after about 2.5 times `time` seconds. Visitors who ask for less motion get the result at once. */
  to(x: number, time = 0.36) {
    this.g.to = x;
    this.time = time;
    if (calm()) { this.hold(x); this.rest(); return; }
    if (!this.raf) { this.last = 0; this.raf = requestAnimationFrame(this.tick); }
  }
  /** Put it exactly here, as under a finger. */
  hold(x: number) { this.stop(); this.g.jump(x); this.draw(x); }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; }
  private tick = (now: number) => {
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    this.last = now;
    const moving = this.g.step(this.time, dt, 0.002);
    this.draw(this.g.at);
    this.raf = moving ? requestAnimationFrame(this.tick) : 0;
    if (!moving) this.rest();
  };
}

export function useRotor(start: number) {
  const [rotor] = useState(() => new Rotor(start));
  useEffect(() => () => rotor.stop(), [rotor]);
  return rotor;
}
export type { Rotor };

/** Drag to turn. `axis` is read when the drag starts, `px` is the distance that equals one step. Arrow buttons and clicks do the same job. */
export function dragTurn(e: React.PointerEvent<HTMLElement>, rotor: Rotor, o: { axis: () => "x" | "y"; px: () => number; start?: () => void; drop: (at: number) => void }) {
  const axis = o.axis();
  if (e.button || (axis === "y" && e.pointerType === "touch")) return;
  const el = e.currentTarget, id = e.pointerId, read = (m: PointerEvent) => (axis === "x" ? m.clientX : m.clientY);
  const from = read(e.nativeEvent), px = o.px();
  let base = 0, on = false, v = 0, lx = from, lt = e.timeStamp;
  const move = (m: PointerEvent) => {
    if (m.pointerId !== id) return;
    const x = read(m);
    if (!on) {
      if (Math.abs(x - from) < 7) return;
      on = true; base = rotor.at + (x - from) / px; el.setPointerCapture(id); o.start?.();
    }
    const dt = m.timeStamp - lt;
    if (dt > 0) { v = v * 0.6 + ((x - lx) / dt) * 0.4; lx = x; lt = m.timeStamp; }
    rotor.hold(base - (x - from) / px);
  };
  const end = (m: PointerEvent) => {
    if (m.pointerId !== id) return;
    el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", end); el.removeEventListener("pointercancel", end);
    if (!on) return;
    const still = m.timeStamp - lt > 90;
    o.drop(rotor.at - (still ? 0 : (v * 160) / px));
    // The click that follows a drag is not a choice.
    const eat = (c: MouseEvent) => { c.stopPropagation(); c.preventDefault(); };
    el.addEventListener("click", eat, { capture: true, once: true });
    setTimeout(() => el.removeEventListener("click", eat, { capture: true }), 60);
  };
  el.addEventListener("pointermove", move); el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
}
