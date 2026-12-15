import {
  Color, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, MathUtils, Mesh, MeshPhysicalMaterial,
  MeshStandardMaterial, Path, PerspectiveCamera, PMREMGenerator, Scene, Shape, Vector2,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { LEAVES } from "@/components/logo-paths";
import { clamp, createStage, Glide, lerp, outCubic, slice } from "./stage";

const U = 1 / 100;                 // logo units to scene units
const CX = 1407, CY = 400;         // middle of the logo mark

/** Reads the logo's own path data (it only uses M, L and C) into closed outlines. */
function outlines(d: string) {
  return d.split(/(?=M)/).filter((s) => s.trim()).map((sub) => {
    const path = new Path();
    for (const [, cmd, args] of sub.matchAll(/([MLC])([^MLC]*)/g)) {
      const n = (args.match(/-?[\d.]+/g) ?? []).map(Number).map((v, i) => (i % 2 ? (CY - v) * U : (v - CX) * U));
      if (cmd === "M") { path.moveTo(n[0], n[1]); for (let i = 2; i + 1 < n.length; i += 2) path.lineTo(n[i], n[i + 1]); }
      if (cmd === "L") for (let i = 0; i + 1 < n.length; i += 2) path.lineTo(n[i], n[i + 1]);
      if (cmd === "C") for (let i = 0; i + 5 < n.length; i += 6) path.bezierCurveTo(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], n[i + 5]);
    }
    return path;
  });
}

/** The logo mark as an object: six leaves fall into the bowl while the section scrolls in, and the mark turns. */
export function mountBowl(section: HTMLElement, canvas: HTMLCanvasElement, onLost: () => void) {
  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 1, 60);
  const mark = new Group();
  scene.add(mark);

  const vein = new MeshPhysicalMaterial({ color: new Color("#A5CD39"), roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const blade = new MeshStandardMaterial({ color: new Color("#5d8a1c"), roughness: 0.7, side: DoubleSide });
  const glaze = new MeshPhysicalMaterial({ color: new Color("#5BC3BE"), roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.18, side: DoubleSide });

  const leaves = LEAVES.map((d, i) => {
    const [edge, ...holes] = outlines(d);
    const lines = new Shape(edge.getPoints(5));
    lines.holes = holes.map((h) => new Path(h.getPoints(4)));
    const thick = new ExtrudeGeometry(lines, { depth: 0.13, bevelThickness: 0.025, bevelSize: 0.015, bevelOffset: -0.015, bevelSegments: 2, curveSegments: 1 }).translate(0, 0, -0.065);
    const thin = new ExtrudeGeometry(new Shape(edge.getPoints(5)), { depth: 0.05, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.025);
    thin.computeBoundingBox();
    const b = thin.boundingBox!, x = (b.min.x + b.max.x) / 2, y = (b.min.y + b.max.y) / 2;
    for (const g of [thick, thin]) g.translate(-x, -y, 0);
    const leaf = new Group();
    leaf.add(new Mesh(thick, vein), new Mesh(thin, blade));
    mark.add(leaf);
    // Bottom row lands first, the top leaf last. Rows step back a little, so the turn shows depth.
    const row = i === 0 ? 2 : i < 3 ? 1 : 0;
    const side = Math.sign(Math.round(x * 2));
    return { leaf, x, y, z: [0.55, 0, -0.5][row] * (side === 0 ? -1 : 1), order: row * 2 + (i % 3) * 0.6, side: side || 1, seed: i * 1.7 };
  });

  // The bowl, turned from the logo's outline: wide dish, two grooves, a foot.
  const profile: [number, number][] = [[0, 668], [120, 664], [250, 642], [330, 614], [342, 609], [345, 614], [322, 634], [262, 662], [190, 688], [136, 701], [120, 706], [127, 713], [129, 722], [124, 737], [112, 743], [128, 751], [134, 762], [130, 776], [112, 786], [0, 788]];
  const bowl = new Mesh(new LatheGeometry(profile.map(([r, y]) => new Vector2(r * U, (CY - y) * U)), 72), glaze);
  mark.add(bowl);

  const key = new DirectionalLight(0xffffff, 1.9);
  key.position.set(4, 6, 7);
  scene.add(key);

  const fall = new Glide(0), turn = new Glide(-1);
  let reach = 6;
  function frame(dt: number) {
    const a = fall.step(0.9, dt), b = turn.step(0.7, dt);
    const p = fall.at;
    for (const l of leaves) {
      const q = slice(p, l.order * 0.085, l.order * 0.085 + 0.52), e = outCubic(q), air = 1 - e;
      const sway = Math.sin(q * Math.PI * 2.4 + l.seed) * air;
      l.leaf.position.set(l.x + sway * 1.5 + l.side * air * 1.2, lerp(l.y + reach, l.y, e), l.z + Math.cos(q * 5 + l.seed) * air * 1.4);
      l.leaf.rotation.set(air * 2.6 * l.side, air * (3.4 + l.seed * 0.3), sway * 1.1 + air * l.side);
      l.leaf.visible = q > 0;
    }
    mark.rotation.y = turn.at * 0.75;
    return a || b;
  }

  const stage = createStage(canvas, {
    scene, camera, frame, lost: onLost, dprCap: window.innerWidth < 900 ? 1.5 : 2,
    resize(w, h) {
      camera.aspect = w / h;
      // Fit the mark (about 7 by 8 units) in the lower part of the canvas, whatever its shape.
      const tall = Math.max(9.4, 8.6 / camera.aspect), dist = tall / 2 / Math.tan(MathUtils.degToRad(camera.fov / 2));
      camera.position.set(0, 2.1, dist);
      camera.lookAt(0, tall / 2 - 4.75, 0);
      camera.updateProjectionMatrix();
      reach = tall + 1;
    },
  });
  if (!stage) return null;
  const pmrem = new PMREMGenerator(stage.renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  pmrem.dispose();

  const onScroll = () => {
    const r = canvas.getBoundingClientRect(), vh = window.innerHeight, s = section.getBoundingClientRect();
    const f = clamp((vh * 0.98 - r.top) / (vh * 0.42)), y = clamp((vh - s.top) / (vh + s.height)) * 2 - 1;
    if (f === fall.to && y === turn.to) return;
    fall.to = f; turn.to = y;
    stage.invalidate();
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  return {
    /** Draws the first frame. If the flat mark is already in full view, the leaves are in place from the start. */
    async prepare() { await stage.start(); if (fall.to === 1) fall.jump(1); },
    destroy() { window.removeEventListener("scroll", onScroll); stage.destroy(); },
  };
}
