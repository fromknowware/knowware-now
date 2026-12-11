// The 3D hardcover of Knowware. Loaded on demand by book3d.ts, so three.js never ships with the first paint.
// One wrap image (back | spine | front, public/assets/00-slatted-interviews.png) skins all three outer faces.
// The cover opens on its hinge, a sheaf of leaves can fan, and the first spread carries the real contents.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BoxGeometry, PlaneGeometry,
  MeshStandardMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, TextureLoader, CanvasTexture,
  SRGBColorSpace, FrontSide, BackSide, Texture, BufferAttribute, MathUtils,
} from 'three';

export type View = 'front' | 'spine' | 'back';
export interface BookState { open: boolean; fan: boolean; view: View }
export interface BookHandle {
  set(next: Partial<BookState>): void;
  nudge(dYaw: number, dPitch: number): void;
  setPaused(p: boolean): void;
  setVisible(v: boolean): void;
  dispose(): void;
}

// Wrap geometry, measured from the artwork: 1938 × 1348 px, folds at x = 903 and x = 1037.
const WRAP = { w: 1938, h: 1348, spineL: 903, spineR: 1037 };
const H = 3;                                            // book height in scene units
const W = H * (WRAP.w - WRAP.spineR) / WRAP.h;          // front-board width ≈ 2.0
const T = H * (WRAP.spineR - WRAP.spineL) / WRAP.h;     // spine thickness ≈ 0.30
const B = 0.035;                                        // board thickness
const LEAVES = 14;                                      // leaves that can fan
const LEAF_GAP = 0.0045;

const CREAM = '#F4F2EA';
const NAVY = '#191938';
const SIGNAL_RED = '#8E2A20';

const CHAPTERS: [string, string][] = [
  ['01', 'The Coordination Intelligence Revolution'],
  ['02', 'The Dawn of Systems Intelligence'],
  ['03', 'Architecture of Systems Intelligence'],
  ['04', 'Systems Intelligence in Action'],
  ['05', 'Human–Systems Intelligence Interaction'],
  ['06', 'Consciousness as Pattern Recognition'],
  ['07', 'Engineering Reality'],
  ['08', 'Beyond Human Intelligence'],
  ['09', 'No Way? Know-How'],
  ['X', 'The Grand Coordination'],
];

const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')!] as const;
}

function tex(c: HTMLCanvasElement, maxAniso: number) {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

// Paper edges: fine, slightly irregular lines across the thickness of the block.
function edgeTexture(vertical: boolean, maxAniso: number) {
  const [c, g] = canvas(vertical ? 256 : 32, vertical ? 32 : 256);
  g.fillStyle = '#EFEBE0'; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 256; i += 2) {
    g.fillStyle = `rgba(90,80,60,${0.05 + Math.random() * 0.09})`;
    if (vertical) g.fillRect(i, 0, 1, c.height); else g.fillRect(0, i, c.width, 1);
  }
  return tex(c, maxAniso);
}

// Endpapers: navy, with the slat rhythm of the cover in a quiet tone.
function endpaperTexture(maxAniso: number) {
  const [c, g] = canvas(512, 768);
  g.fillStyle = NAVY; g.fillRect(0, 0, 512, 768);
  g.fillStyle = 'rgba(237,238,228,0.07)';
  for (let y = 40, i = 0; y < 740; i++) {
    const h = 2 + (i % 7);
    g.fillRect(36, y, 440, h);
    y += h + 8;
  }
  return tex(c, maxAniso);
}

// A leaf with faint ruled text blocks. `mirror` pre-flips it for the back face of the leaf.
function leafTexture(maxAniso: number, seed: number) {
  const [c, g] = canvas(256, 384);
  g.fillStyle = CREAM; g.fillRect(0, 0, 256, 384);
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  g.fillStyle = 'rgba(25,25,56,0.16)';
  for (let y = 40; y < 350; y += 9) {
    if (rnd() < 0.08) { y += 9; continue; }
    const w = 170 - (rnd() < 0.18 ? rnd() * 90 : 0);
    g.fillRect(40, y, w, 3);
  }
  return tex(c, maxAniso);
}

// The first right-hand page: the real table of contents.
function contentsTexture(maxAniso: number) {
  const [c, g] = canvas(1024, 1536);
  g.fillStyle = CREAM; g.fillRect(0, 0, 1024, 1536);
  g.fillStyle = NAVY;
  g.font = `600 28px ${MONO}`;
  g.fillText('CONTENTS', 112, 190);
  g.fillStyle = SIGNAL_RED; g.fillRect(112, 214, 56, 4);
  let y = 330;
  for (const [n, title] of CHAPTERS) {
    g.fillStyle = 'rgba(25,25,56,0.55)';
    g.font = `500 26px ${MONO}`;
    g.fillText(n, 112, y);
    g.fillStyle = NAVY;
    g.font = `500 36px ${SANS}`;
    g.fillText(title, 196, y);
    g.fillStyle = 'rgba(25,25,56,0.14)';
    g.fillRect(112, y + 30, 800, 2);
    y += 104;
  }
  g.fillStyle = 'rgba(25,25,56,0.55)';
  g.font = `500 24px ${MONO}`;
  g.fillText('81 VOICES · 3 TIERS · ~60 FIGURES', 112, 1420);
  return tex(c, maxAniso);
}

// Left page of the opening spread: the book's own epigraph from the back cover. Drawn mirrored (back face of a leaf).
function epigraphTexture(maxAniso: number) {
  const [c, g] = canvas(1024, 1536);
  g.translate(1024, 0); g.scale(-1, 1);
  g.fillStyle = CREAM; g.fillRect(0, 0, 1024, 1536);
  g.textAlign = 'center';
  g.fillStyle = NAVY;
  g.font = `500 40px ${MONO}`;
  g.fillText('The universe runs on three.', 512, 700);
  g.fillText("You've been working with two.", 512, 760);
  g.fillStyle = SIGNAL_RED;
  g.beginPath(); g.arc(512, 560, 9, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(25,25,56,0.55)';
  g.font = `600 24px ${MONO}`;
  g.fillText('KNOWWARE · SYSTEMS OF INTELLIGENCE', 512, 1380);
  return tex(c, maxAniso);
}

function wrapRegion(base: Texture, x0: number, x1: number) {
  const t = base.clone();
  t.repeat.set((x1 - x0) / WRAP.w, 1);
  t.offset.set(x0 / WRAP.w, 0);
  t.needsUpdate = true;
  return t;
}

// Ground shadow: a soft radial blot, tinted per theme.
function shadowTexture() {
  const [c, g] = canvas(128, 128);
  const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  r.addColorStop(0, 'rgba(0,0,0,0.55)');
  r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

export async function createBook(
  stage: HTMLElement,
  opts: { wrapUrl: string; reducedMotion: boolean; onReady?: () => void; onChange?: (s: BookState) => void },
): Promise<BookHandle> {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  const mobile = Math.min(window.innerWidth, window.innerHeight) < 700;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.75 : 2));
  renderer.setClearColor(0x000000, 0);
  const cv = renderer.domElement;
  cv.className = 'kw-book3d-canvas';
  cv.setAttribute('aria-hidden', 'true');
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 100);

  scene.add(new HemisphereLight(0xfffaf0, 0x5a5a70, 2.4));
  const key = new DirectionalLight(0xffffff, 2.6);
  key.position.set(4, 6, 8);
  scene.add(key);
  const rim = new DirectionalLight(0xdfe6ff, 0.8);
  rim.position.set(-6, 2, -4);
  scene.add(rim);
  // The back cover needs its own key, or it reads grey beside the spine.
  const backKey = new DirectionalLight(0xffffff, 2.2);
  backKey.position.set(-3, 5, -8);
  scene.add(backKey);

  const wrap = await new TextureLoader().loadAsync(opts.wrapUrl);
  wrap.colorSpace = SRGBColorSpace;
  wrap.anisotropy = aniso;
  if (document.fonts?.ready) { try { await document.fonts.ready; } catch { /* draw with fallbacks */ } }

  const matte = (o: ConstructorParameters<typeof MeshStandardMaterial>[0]) =>
    new MeshStandardMaterial({ roughness: 0.62, metalness: 0, ...o });
  const coverEdge = matte({ color: CREAM });
  const endpaper = matte({ map: endpaperTexture(aniso), roughness: 0.85 });

  // Root (yaw/pitch) → book (shifted right as it opens, so the spread stays centred).
  const root = new Group();
  const book = new Group();
  root.add(book);
  scene.add(root);

  // Back board: back cover outside (−z), endpaper inside (+z).
  const backBoard = new Mesh(new BoxGeometry(W, H, B), [
    coverEdge, coverEdge, coverEdge, coverEdge, endpaper,
    matte({ map: wrapRegion(wrap, 0, WRAP.spineL) }),
  ]);
  backBoard.position.set(0, 0, -T / 2 + B / 2);
  book.add(backBoard);

  // Spine: a thin board on the left edge, the wrap's middle panel facing out (−x).
  const spine = new Mesh(new BoxGeometry(0.02, H, T), [
    coverEdge, matte({ map: wrapRegion(wrap, WRAP.spineL, WRAP.spineR) }),
    coverEdge, coverEdge, coverEdge, coverEdge,
  ]);
  // The spine hinges at the back board. Opening, it folds flat behind the gutter (angle −π/2), so from behind
  // the wrap reads on unbroken: back | spine | front.
  const spineHinge = new Group();
  spineHinge.position.set(-W / 2, 0, -T / 2);
  spine.position.set(-0.01, 0, T / 2);
  spineHinge.add(spine);
  book.add(spineHinge);

  // Text block: slightly inset, paper edges on three sides.
  const blockT = T - 2 * B - 0.006;
  const pageEdgeV = edgeTexture(true, aniso);
  const pageEdgeH = edgeTexture(false, aniso);
  const paperFace = matte({ color: CREAM, roughness: 0.9 });
  const block = new Mesh(new BoxGeometry(W - 0.02, H - 0.07, blockT), [
    matte({ map: pageEdgeV, roughness: 0.95 }), paperFace,
    matte({ map: pageEdgeH, roughness: 0.95 }), matte({ map: pageEdgeH, roughness: 0.95 }),
    paperFace, paperFace,
  ]);
  block.position.set(-0.01, 0, -T / 2 + B + 0.003 + blockT / 2);
  book.add(block);
  const blockTop = block.position.z + blockT / 2;

  // Contents page lies on top of the block.
  const contents = new Mesh(
    new PlaneGeometry(W - 0.02, H - 0.07),
    matte({ map: contentsTexture(aniso), roughness: 0.9 }),
  );
  contents.position.set(block.position.x, 0, blockTop + 0.0008);
  book.add(contents);

  // Front board on a hinge at the spine. Pivot at z = 0 lands it flat beside the back board when open.
  const frontHinge = new Group();
  frontHinge.position.set(-W / 2, 0, T / 2);   // rides the free edge of the spine
  book.add(frontHinge);
  const frontBoard = new Mesh(new BoxGeometry(W, H, B), [
    coverEdge, coverEdge, coverEdge, coverEdge,
    matte({ map: wrapRegion(wrap, WRAP.spineR, WRAP.w) }), endpaper,
  ]);
  frontBoard.position.set(W / 2, 0, -B / 2);
  frontHinge.add(frontBoard);

  // Leaves: each hinged at the spine. Turned leaves stack in reverse order on the opened front board.
  const LW = W - 0.03, LH = H - 0.08, SEG = 14;
  const leafMats = [0, 1, 2].map((i) => matte({ map: leafTexture(aniso, 7 + i * 13), side: FrontSide, roughness: 0.92 }));
  const leafBackMats = [0, 1, 2].map((i) => matte({ map: leafTexture(aniso, 5 + i * 11), side: BackSide, roughness: 0.92 }));
  const epigraph = matte({ map: epigraphTexture(aniso), side: BackSide, roughness: 0.92 });
  const leftFloor = -T / 2 + B;
  interface Leaf { pivot: Group; geo: PlaneGeometry; base: Float32Array; angle: number; rate: number; bend: number }
  const leaves: Leaf[] = [];
  for (let i = 0; i < LEAVES; i++) {
    const zRight = blockTop + 0.002 + i * LEAF_GAP;
    const zLeft = leftFloor + 0.004 + (LEAVES - i) * LEAF_GAP;
    const pivot = new Group();
    pivot.position.set(-W / 2 + 0.01, 0, (zRight + zLeft) / 2);
    const geo = new PlaneGeometry(LW, LH, SEG, 1);
    geo.translate(LW / 2, 0, (zRight - zLeft) / 2);
    const base = Float32Array.from(geo.attributes.position.array as Float32Array);
    pivot.add(new Mesh(geo, leafMats[i % 3]));
    pivot.add(new Mesh(geo, i === 0 ? epigraph : leafBackMats[i % 3]));
    book.add(pivot);
    leaves.push({ pivot, geo, base, angle: 0, rate: 3.2 + (LEAVES - i) * 0.22, bend: 0 });
  }
  const leafHalfGap = (i: number) => {
    const zRight = blockTop + 0.002 + i * LEAF_GAP;
    const zLeft = leftFloor + 0.004 + (LEAVES - i) * LEAF_GAP;
    return (zRight - zLeft) / 2;
  };

  const shadowMat = new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: 0.5 });
  const shadow = new Mesh(new PlaneGeometry(1, 1), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -H / 2 - 0.03;
  root.add(shadow);

  stage.appendChild(cv);

  // ── State ──────────────────────────────────────────────────────────────────
  const VIEW_YAW: Record<View, number> = { front: 0.42, spine: Math.PI / 2 - 0.12, back: Math.PI - 0.42 };
  const state: BookState = { open: false, fan: false, view: 'front' };
  const cur = { yaw: VIEW_YAW.front + 0.35, pitch: -0.05, cover: 0, shift: 0, dist: 12, fan: 0 };
  const tgt = { yaw: VIEW_YAW.front, pitch: -0.1 };
  let dragYaw = 0, dragPitch = 0;
  let paused = false, visible = true, raf = 0, last = 0, settled = 0;
  const rm = opts.reducedMotion;
  // Scroll turn: as the figure crosses the viewport (0 = entering at the bottom, 1 = leaving at the top),
  // the closed book turns 140° in all, from the spine, through the front, toward the fore-edge.
  const SCROLL_SWEEP = MathUtils.degToRad(140);
  let scrollP = 0.5;
  function readScroll() {
    const r = stage.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    scrollP = MathUtils.clamp((vh - r.top) / (vh + r.height), 0, 1);
  }
  const onScroll = () => { readScroll(); kick(); };
  window.addEventListener('scroll', onScroll, { passive: true });
  readScroll();

  function leafTarget(i: number) {
    if (state.fan) return -Math.PI * (0.06 + 0.86 * Math.pow(i / (LEAVES - 1), 0.85));
    if (state.open) return -Math.PI * 0.985;
    return 0;
  }

  function bendLeaf(l: Leaf, i: number) {
    const k = Math.sin(-l.angle) * 0.22;
    if (Math.abs(k - l.bend) < 1e-4) return;
    l.bend = k;
    const p = l.geo.attributes.position as BufferAttribute;
    const arr = p.array as Float32Array;
    const off = leafHalfGap(i);
    for (let v = 0; v < arr.length; v += 3) {
      const u = l.base[v] / LW;              // 0 at the spine, 1 at the fore-edge
      arr[v + 2] = off - k * LW * 0.35 * u * u;
    }
    p.needsUpdate = true;
  }

  function resize() {
    const r = stage.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  // Camera distance that fits the book (closed) or the spread (open), with margin.
  function fitDistance(openAmt: number, fanAmt: number) {
    const ew = MathUtils.lerp(Math.max(W, T) * 1.25, W * 2.05 + T, openAmt);
    const eh = H * MathUtils.lerp(1.34, 1.14, openAmt);
    const vf = MathUtils.degToRad(camera.fov) / 2;
    const hf = Math.atan(Math.tan(vf) * camera.aspect);
    // Fanned leaves stand out toward the camera, so they need more room.
    return Math.max(eh / 2 / Math.tan(vf), ew / 2 / Math.tan(hf)) * (1.02 + 0.38 * fanAmt);
  }

  const approach = (c: number, t: number, rate: number, dt: number) =>
    rm ? t : c + (t - c) * (1 - Math.exp(-rate * dt));

  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;

    // Only the front view follows the page; Spine and Back hold still once chosen.
    const scrollTurn = !rm && !paused && state.view === 'front' ? (0.5 - scrollP) * SCROLL_SWEEP : 0;
    // Closing, the cover waits for the last leaf to come home; opening, leaves wait for the cover.
    const minLeaf = leaves.reduce((m, l) => Math.min(m, l.angle), 0);
    const coverT = state.open || state.fan ? -Math.PI * 0.995 : (minLeaf < -0.05 ? minLeaf - 0.04 : 0);
    const openAmt = Math.min(1, -cur.cover / Math.PI);
    const yawT = (state.open || state.fan ? 0 : tgt.yaw + scrollTurn) + dragYaw;
    const pitchT = (state.open || state.fan ? -0.18 : tgt.pitch) + dragPitch;

    cur.yaw = approach(cur.yaw, yawT, 2.2, dt);   // slow enough to trail the scroll a little
    cur.pitch = approach(cur.pitch, pitchT, 3.2, dt);
    cur.cover = approach(cur.cover, coverT, 3.0, dt);
    cur.shift = approach(cur.shift, ((W + T) / 2) * openAmt, 6, dt);
    cur.fan = approach(cur.fan, state.fan ? 1 : 0, 3.0, dt);
    cur.dist = approach(cur.dist, fitDistance(openAmt, cur.fan), 3.0, dt);

    root.rotation.set(cur.pitch, cur.yaw, 0);
    book.position.x = cur.shift;
    const fold = (Math.PI / 2) * openAmt;
    spineHinge.rotation.y = -fold;
    frontHinge.position.set(-W / 2 - T * Math.sin(fold), 0, -T / 2 + T * Math.cos(fold));
    frontHinge.rotation.y = cur.cover;

    let moving = Math.abs(cur.yaw - yawT) + Math.abs(cur.pitch - pitchT) + Math.abs(cur.cover - coverT) > 1e-3;
    leaves.forEach((l, i) => {
      // Leaves never turn past the cover while it is still opening.
      const goal = Math.max(leafTarget(i), Math.min(0, cur.cover + 0.03));
      l.angle = approach(l.angle, goal, l.rate, dt);
      if (Math.abs(l.angle - goal) > 1e-3) moving = true;
      l.pivot.rotation.y = l.angle;
      bendLeaf(l, i);
      l.pivot.visible = openAmt > 0.02 || l.angle < -0.01;
    });

    const sw = MathUtils.lerp(W * 1.35, W * 2.5, openAmt);
    shadow.scale.set(sw, MathUtils.lerp(T * 3.2, 0.9, openAmt), 1);
    shadow.position.x = cur.shift - ((W + T) / 2) * openAmt;

    camera.position.set(0, 0.15, cur.dist);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);

    if (!moving) settled++; else settled = 0;
    if (visible && settled < 3) raf = requestAnimationFrame(frame);
  }

  const kick = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } };

  function applyTheme() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    shadowMat.opacity = dark ? 0.85 : 0.45;
    kick();
  }
  const mo = new MutationObserver(applyTheme);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  applyTheme();

  const ro = new ResizeObserver(() => { resize(); kick(); });
  ro.observe(stage);
  resize();
  opts.onReady?.();
  kick();

  return {
    set(next) {
      Object.assign(state, next);
      if (next.view) { tgt.yaw = VIEW_YAW[next.view]; dragYaw = 0; dragPitch = 0; }
      if (next.view && next.view !== 'front') { state.open = false; state.fan = false; }
      if (next.fan) state.open = true;
      if (next.open === false) state.fan = false;
      if (state.open && !next.view) { dragYaw = 0; dragPitch = 0; }
      opts.onChange?.({ ...state });
      kick();
    },
    nudge(dy, dp) {
      dragYaw += dy;
      dragPitch = MathUtils.clamp(dragPitch + dp, -0.6, 0.6);
      kick();
    },
    setPaused(p) { paused = p; kick(); },
    setVisible(v) { visible = v; if (v) kick(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
    dispose() {
      if (raf) cancelAnimationFrame(raf);
      mo.disconnect(); ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      scene.traverse((o) => {
        const m = o as Mesh;
        if (m.geometry) m.geometry.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((mt) => { (mt as MeshStandardMaterial).map?.dispose(); mt.dispose(); });
      });
      renderer.dispose();
      cv.remove();
    },
  };
}
