import {
  BoxGeometry, type BufferGeometry, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, Group, HemisphereLight, Mesh,
  MeshBasicMaterial, MeshLambertMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, RepeatWrapping, Scene, Shape,
  SRGBColorSpace, Texture,
} from "three";
import { LEAVES } from "@/components/logo-paths";
import { clamp, createStage, free, Glide, lerp, slice } from "./stage";

const REST = (64 * Math.PI) / 180;   // how far a pulled-out book turns towards the visitor
const FACE = Math.PI / 2;
const BOARD = 5;                     // thickness of a cover
export const CAPTION = 76;           // cloth band under the photo, where the HTML caption lies

type Book = {
  li: HTMLElement; cap: HTMLElement; bg: string; fg: string; title: string;
  group: Group; photo?: Mesh<PlaneGeometry, MeshBasicMaterial>; img?: ImageBitmap;
  stale: boolean; asked: boolean; left: number; T: number; H: number; W: number;
  x: Glide; p: Glide; lean: Glide; fade: Glide;
};

const paint = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const el = document.createElement("canvas");
  el.width = Math.max(1, Math.round(w)); el.height = Math.max(1, Math.round(h));
  draw(el.getContext("2d")!);
  const t = new CanvasTexture(el);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const weave = (c: CanvasRenderingContext2D, w: number, h: number, s: number) => {
  c.fillStyle = "rgba(255,255,255,.09)"; for (let y = 0; y < h; y += 3 * s) c.fillRect(0, y, w, s);
  c.fillStyle = "rgba(0,0,0,.07)"; for (let x = 0; x < w; x += 3 * s) c.fillRect(x, 0, s, h);
};

/**
 * The hero shelf in three dimensions. The HTML shelf stays where it is and stays in charge: every spine button is
 * measured, and the matching book is drawn exactly behind it. One unit is one CSS pixel on the plane of the spines.
 */
export function mountShelf(root: HTMLElement, strip: HTMLElement, canvas: HTMLCanvasElement, onLost: () => void) {
  const scene = new Scene();
  const camera = new PerspectiveCamera();
  camera.matrixAutoUpdate = false;
  // Small screens get no shadow map, fewer pixels and no opening riffle.
  const calmEdge = strip.clientWidth < 900;
  let W = 0, H = 0, base = 0, tall = 0, eyeX = 0, boardDepth = 0, started = false, open = -1, t = 0;
  const flat = new Glide(1);
  let shown = false;
  const scroll = new Glide(0);

  const books: Book[] = [...strip.querySelectorAll<HTMLElement>(".book")].map((li) => {
    const group = new Group();
    scene.add(group);
    return {
      li, group, cap: li.querySelector<HTMLElement>(".book-cover")!, title: li.querySelector(".book-title")!.textContent!,
      bg: li.style.getPropertyValue("--bg"), fg: li.style.getPropertyValue("--fg"),
      stale: false, asked: false, left: 0, T: 0, H: 0, W: 0, x: new Glide(0), p: new Glide(0), lean: new Glide(0), fade: new Glide(0),
    };
  });

  scene.add(new HemisphereLight(0xffffff, 0xd9f2ee, 1.88));
  const sun = new DirectionalLight(0xffffff, 1.75);
  sun.castShadow = !calmEdge;
  sun.shadow.mapSize.set(2048, 1024);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 2;
  sun.shadow.intensity = 0.55;
  scene.add(sun, sun.target);
  const plank = new Mesh(new BoxGeometry(1, 1, 1), new MeshLambertMaterial({ color: "#5BC3BE" }));
  plank.receiveShadow = true;
  scene.add(plank);

  const leaf = new Path2D(LEAVES[0]);
  // Cloth and paper are the same for every book.
  const linen = paint(48, 48, (c) => { c.fillStyle = "#f4f4f4"; c.fillRect(0, 0, 48, 48); weave(c, 48, 48, 2); });
  linen.wrapS = linen.wrapT = RepeatWrapping;
  linen.repeat.set(1 / 24, 1 / 24);
  const sheets = paint(64, 8, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 64, 8); for (let x = 0; x < 64; x += 8) { c.fillStyle = "rgba(90,80,50,.34)"; c.fillRect(x, 0, 3, 8); } });
  sheets.wrapS = RepeatWrapping;
  const family = getComputedStyle(root).fontFamily;

  function build(b: Book) {
    b.group.children.slice().forEach((m) => { b.group.remove(m); free(m as Mesh); });
    const { T, H: h, W: d } = b;
    const s = Math.min(2, Math.max(1.5, devicePixelRatio || 1));
    const add = (g: BufferGeometry, m: MeshLambertMaterial | MeshLambertMaterial[]) => {
      const mesh = new Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; b.group.add(mesh); return mesh;
    };
    const cloth = new MeshLambertMaterial({ color: new Color(b.bg), map: linen });

    // Two cloth boards with rounded corners.
    const r = 7, shape = new Shape();
    shape.moveTo(0, 0); shape.lineTo(d - r, 0); shape.quadraticCurveTo(d, 0, d, r); shape.lineTo(d, h - r); shape.quadraticCurveTo(d, h, d - r, h); shape.lineTo(0, h); shape.closePath();
    const cover = new ExtrudeGeometry(shape, { depth: BOARD - 1.4, bevelThickness: 0.7, bevelSize: 0.7, bevelOffset: -0.7, bevelSegments: 2, curveSegments: 4 });
    cover.rotateY(FACE);
    add(cover.clone().translate(-BOARD + 0.7, 0, 0), cloth);
    add(cover.translate(-T + 0.7, 0, 0), cloth);

    // The page block: cream paper, with the sheets drawn along the top and the fore-edge.
    const paper = new MeshLambertMaterial({ color: "#fffdf2", map: sheets });
    sheets.repeat.set(Math.round(T / 18), 1);
    add(new BoxGeometry(T - BOARD * 2, h - 14, d - 12).translate(-T / 2, h / 2, -(d - 12) / 2 - 3), paper);

    // The spine: a solid strip, with a slightly rounded printed face.
    add(new BoxGeometry(T, h, BOARD).translate(-T / 2, h / 2, -BOARD / 2), cloth);
    const face = new PlaneGeometry(T, h, 14, 1), pos = face.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.4 + 7 * (1 - (pos.getX(i) / (T / 2)) ** 2));
    face.translate(-T / 2, h / 2, 0);
    face.computeVertexNormals();
    const size = parseFloat(getComputedStyle(b.li.querySelector(".book-title")!).fontSize);
    add(face, new MeshLambertMaterial({ map: paint(T * s, h * s, (c) => {
      c.fillStyle = b.bg; c.fillRect(0, 0, T * s, h * s);
      weave(c, T * s, h * s, s);
      c.fillStyle = b.fg;
      c.save(); c.scale(s, s);
      c.save(); c.translate(T / 2, 18); c.scale(28 / 318, 28 / 318); c.translate(-1411, 0); c.fill(leaf, "evenodd"); c.restore();
      c.translate(T / 2, h - 16); c.rotate(-Math.PI / 2);
      c.font = `650 ${size}px ${family}`; c.textBaseline = "middle"; c.fillText(b.title, 0, 1);
      c.restore();
    }) }));

    // The dish photo, let into the cloth of the front cover.
    const m = 14, pw = d - 26 - m, ph = h - CAPTION - m;
    const photo = new Mesh(new PlaneGeometry(pw, ph).rotateY(FACE).translate(1, CAPTION + ph / 2, -26 - pw / 2), new MeshBasicMaterial({ transparent: true, opacity: 0 }));
    b.photo = photo;
    b.group.add(photo);
    if (b.img) hang(b);
  }

  /** Puts the photo the page has already loaded on the cover, cropped like object-fit: cover. */
  function hang(b: Book) {
    const img = b.img!, mat = b.photo!.material, g = b.photo!.geometry.parameters;
    const tex = new Texture(img);
    tex.flipY = false;
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = 8;
    const is = img.width / img.height, want = g.width / g.height;
    if (is > want) tex.repeat.set(want / is, 1); else tex.repeat.set(1, is / want);
    tex.offset.set((1 - tex.repeat.x) / 2, (1 - tex.repeat.y) / 2);
    tex.needsUpdate = true;
    mat.map?.dispose(); mat.map = tex; mat.needsUpdate = true;
    if (shown) b.fade.to = 1; else b.fade.jump(1);
    stage?.invalidate();
  }
  /** Loads the same file the page's own <img> would pick, so nothing is downloaded twice. */
  async function fetchPhoto(b: Book) {
    const img = b.cap.querySelector("img");
    if (!img || b.asked) return;
    b.asked = true;
    const pick = new Image();
    pick.sizes = img.sizes; pick.srcset = img.srcset; pick.src = img.src;
    await pick.decode().catch(() => {});
    // Read it again by address: a picture chosen from srcset reports a corrected size, not its real one.
    const copy = new Image();
    copy.src = pick.currentSrc || img.src;
    await copy.decode().catch(() => {});
    if (!alive || !copy.naturalWidth) return;
    // Decoded and shrunk away from the main thread, so opening a book never holds up a frame.
    const want = Math.max(b.H * (copy.naturalWidth / copy.naturalHeight), b.W) * Math.min(calmEdge ? 1.5 : 2, devicePixelRatio || 1);
    b.img = await createImageBitmap(copy, { imageOrientation: "flipY", resizeQuality: "high", resizeWidth: Math.round(Math.min(copy.naturalWidth, want)) });
    if (alive && b.photo) hang(b);
  }

  /** Reads where the HTML puts every book. Rebuilds a book only when its size changed. */
  function layout() {
    const c = canvas.getBoundingClientRect(), sx = strip.scrollLeft;
    const boxes = books.map((b) => b.li.getBoundingClientRect());
    open = books.findIndex((b) => b.li.dataset.open === "true");
    const T = Math.min(...boxes.filter((_, i) => i !== open).map((r) => r.width));
    const slot = boxes[open].width;
    const depth = Math.max(60, (slot - T * Math.cos(REST) - 12) / Math.sin(REST));
    base = c.bottom - boxes[0].bottom;
    tall = Math.max(...boxes.map((r) => r.height));
    books.forEach((b, i) => {
      const r = boxes[i];
      b.left = r.left - c.left + sx;
      b.x.to = i === open ? b.left + T * Math.cos(REST) + 4 : b.left + T;
      b.p.to = i === open ? 1 : 0;
      void fetchPhoto(b);
      if (Math.abs(T - b.T) + Math.abs(r.height - b.H) + Math.abs(depth - b.W) > 0.6) {
        Object.assign(b, { T, H: r.height, W: depth });
        b.stale = true;
        b.x.jump(b.x.to); b.p.jump(b.p.to);
        if (shown) make(b);
      }
    });
    boardDepth = depth + 40;
    stage?.invalidate();
  }

  const make = (b: Book) => { b.stale = false; b.cap.style.setProperty("--cap-w", `${b.W}px`); build(b); };

  function frame(dt: number) {
    let moving = false;
    const before = scroll.at;
    if (shown) t += dt;
    if (shown) flat.to = 0;
    const go = (g: Glide, time: number, eps?: number) => { if (g.step(time, dt, eps)) moving = true; return g.at; };
    const sc = go(scroll, 0.12), sx = strip.scrollLeft;
    const scrolled = scroll.at !== before;
    moving = false;
    const f = go(flat, 0.75);

    // An eye above the shelf. The plane of the spines always fills the canvas exactly, so drawing and buttons agree.
    const D = 1 / lerp(1 / 2300, 1 / 60000, f);
    const eyeY = lerp(tall + 150, tall / 2, f) - sc * (tall + 260);
    eyeX = W / 2;
    camera.matrixWorld.makeTranslation(eyeX, eyeY, D);
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    const near = D - 620, k = near / D;
    camera.projectionMatrix.makePerspective(-eyeX * k, (W - eyeX) * k, (H - base - eyeY) * k, (-base - eyeY) * k, near, D + 1400);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    const lip = 2300 - 2300 / (1 + 30 / (tall + 150));
    plank.scale.set(W + 400, 70, boardDepth + lip);
    plank.position.set(W / 2, -35, (lip - boardDepth) / 2);

    books.forEach((b, i) => {
      const on = i === open;
      const x = go(b.x, on ? 0.3 : 0.24, 0.05), p = go(b.p, on ? 0.62 : 0.3), lean = go(b.lean, 0.16), fade = go(b.fade, 0.25);
      const rest = lerp(REST, FACE, Math.max(f, sc * 0.9));
      const turn = rest * slice(p, 0.08, 1);
      const riffle = calmEdge ? 0 : 60 * Math.sin(Math.PI * slice(t, 0.15 + i * 0.055, 0.75 + i * 0.055));
      const z = 24 * p + 150 * Math.sin(Math.PI * clamp(p)) + 34 * lean * (1 - p) + (on ? 0 : riffle * (1 - p));
      b.group.position.set(x - sx, 0, z);
      b.group.rotation.y = -turn;
      if (b.photo) { b.photo.material.opacity = fade; b.photo.visible = p > 0.02; }

      // Lay the HTML caption on the cover with the same eye and the same distance.
      if (on || p > 0.5) {
        const left = b.left - sx, c = b.cap.style;
        c.transformOrigin = `${eyeX - left}px ${CAPTION - eyeY}px`;
        c.transform = `perspective(${D}px) translate3d(${x - sx - eyeX}px,0,${z + 1.5}px) rotateY(${FACE - turn}rad) translate3d(${eyeX - left}px,0,0)`;
        c.opacity = String(on ? slice(p, 0.8, 0.97) : 0);
      }
    });
    if (shown && t < 1.6) moving = true;
    // The shadow is drawn again only when a book moved, not while the page scrolls past.
    if (stage && (moving || !scrolled)) stage.renderer.shadowMap.needsUpdate = true;
    return moving || scrolled;
  }

  let alive = true;
  const stage = createStage(canvas, {
    scene, camera, frame, lost: onLost, dprCap: calmEdge ? 1.5 : 2,
    resize(w, h) {
      W = w; H = h;
      sun.position.set(W * 0.5 + 620, 900, 1250);
      sun.target.position.set(W / 2, 200, -100);
      const s = sun.shadow.camera;
      s.left = -W / 2 - 120; s.right = W / 2 + 120; s.top = 620; s.bottom = -620; s.near = 200; s.far = 3600;
      s.updateProjectionMatrix();
      layout();
      books.forEach((b) => b.x.jump(b.x.to));
      if (!started) { started = true; onScroll(); scroll.jump(scroll.to); }
    },
  });
  if (!stage) return null;
  stage.renderer.shadowMap.enabled = !calmEdge;
  stage.renderer.shadowMap.type = PCFShadowMap;
  stage.renderer.shadowMap.autoUpdate = false;

  const onScroll = () => {
    const to = clamp(window.scrollY / window.innerHeight);
    if (to !== scroll.to) { scroll.to = to; stage.invalidate(); }
  };
  const onStrip = () => stage.invalidate();
  window.addEventListener("scroll", onScroll, { passive: true });
  strip.addEventListener("scroll", onStrip, { passive: true });

  return {
    /** Binds the books one per frame, so the page never stalls, and waits a moment for the open book's photo. */
    async prepare() {
      const breathe = () => new Promise((r) => setTimeout(r, 12));
      const until = performance.now() + 2500;
      while (alive && !books.some((b) => b.T) && performance.now() < until) await breathe();
      for (let b = books.find((x) => x.stale); alive && b; b = books.find((x) => x.stale)) { make(b); await breathe(); }
      while (alive && !books[open]?.img && performance.now() < until) await breathe();
      if (alive) await stage.start();
    },
    begin() { shown = true; layout(); },
    update: layout,
    /** A spine under the pointer slides out a little before it is chosen. */
    lean(i: number) { books.forEach((b, n) => { b.lean.to = n === i ? 1 : 0; }); stage.invalidate(); },
    destroy() {
      alive = false;
      window.removeEventListener("scroll", onScroll);
      strip.removeEventListener("scroll", onStrip);
      stage.destroy();
      books.forEach((b) => b.cap.removeAttribute("style"));
    },
  };
}
