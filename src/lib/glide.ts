// Adapted from the brief2motion kit (motion-core.js), MIT, see src/three/LICENSE-brief2motion
/** A value that glides to its target and can change its mind half-way (critically damped). */
export class Glide {
  v = 0;
  constructor(public at: number, public to = at) {}
  jump(x: number) { this.at = this.to = x; this.v = 0; }
  /** `time` is roughly the seconds it takes to arrive. Returns true while still moving. */
  step(time: number, dt: number, eps = 0.001) {
    const w = 2 / time, x = w * dt, k = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const d = this.at - this.to, t = (this.v + w * d) * dt;
    this.v = (this.v - w * t) * k;
    this.at = this.to + (d + t) * k;
    if (Math.abs(this.at - this.to) < eps && Math.abs(this.v) < eps * 20) { this.jump(this.to); return false; }
    return true;
  }
}
