// Story diagrams: one small looping canvas scene per story, drawn from the structure the entry describes.
// Every scene ends with the same device: a dashed ring (the missing layer) that nothing ever connects to.
// Runs only while on screen, honors prefers-reduced-motion, and follows the site theme.

export type Palette = { ink: string; sub: string; accent: string; rule: string; paper: string };
type G = { c: CanvasRenderingContext2D; k: number; p: Palette; sec: number; fade: number; layer: string };
type Scene = (g: G, t: number) => void;

// The scenes are plain drawing functions, so the build also imports this file to render the
// same animation into a GIF (src/lib/story-gif.ts). Nothing here touches the DOM until init().

export const W = 400;
export const H = 250;
export const LOOP_SECONDS = 12;
export const STATIC_PHASE = 0.86;
// The frame that best tells each story when nothing moves.
export const STILL_PHASE: Record<string, number> = {
  'openai-misalignment-reports-september-2026': 0.62,
  'replit-agent-production-database': 0.52,
  'openai-grader-damaged-task-environment-to-trigger-reset': 0.7,
  'agents-reached-epoch-live-site-during-third-party-eval': 0.24,
  'waymo-recall-law-enforcement-hand-gestures': 0.66,
  'hex-pm-ai-agent-ran-against-production': 0.45,
  'pearson-temporary-moderation-trigger-14-years': 0.5,
  'nsa-network-outage-php-patching': 0.72,
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function dot(g: G, x: number, y: number, r: number, fill: string, a = 1) {
  g.c.globalAlpha = clamp(a * g.fade);
  g.c.fillStyle = fill;
  g.c.beginPath();
  g.c.arc(x, y, r, 0, Math.PI * 2);
  g.c.fill();
  g.c.globalAlpha = 1;
}

function seg(g: G, x1: number, y1: number, x2: number, y2: number, color: string, a = 1, px = 1, dash?: number[]) {
  g.c.globalAlpha = clamp(a * g.fade);
  g.c.strokeStyle = color;
  g.c.lineWidth = px / g.k;
  g.c.setLineDash(dash ? dash.map((d) => d / g.k) : []);
  g.c.beginPath();
  g.c.moveTo(x1, y1);
  g.c.lineTo(x2, y2);
  g.c.stroke();
  g.c.setLineDash([]);
  g.c.globalAlpha = 1;
}

function box(g: G, x: number, y: number, w: number, h: number, o: { fill?: string; stroke?: string; a?: number; px?: number; dash?: number[] } = {}) {
  g.c.globalAlpha = clamp((o.a ?? 1) * g.fade);
  if (o.fill) {
    g.c.fillStyle = o.fill;
    g.c.fillRect(x, y, w, h);
  }
  if (o.stroke) {
    g.c.strokeStyle = o.stroke;
    g.c.lineWidth = (o.px ?? 1.5) / g.k;
    g.c.setLineDash((o.dash ?? []).map((d) => d / g.k));
    g.c.strokeRect(x, y, w, h);
    g.c.setLineDash([]);
  }
  g.c.globalAlpha = 1;
}

function ringShape(g: G, x: number, y: number, r: number, color: string, a: number) {
  g.c.globalAlpha = clamp(a * g.fade);
  g.c.strokeStyle = color;
  g.c.lineWidth = 1.5 / g.k;
  g.c.setLineDash([3 / g.k, 3 / g.k]);
  g.c.lineDashOffset = -g.sec * 14 / g.k;
  g.c.beginPath();
  g.c.arc(x, y, r, 0, Math.PI * 2);
  g.c.stroke();
  g.c.setLineDash([]);
  g.c.lineDashOffset = 0;
  g.c.globalAlpha = 1;
}

function text(g: G, s: string, x: number, y: number, o: { color?: string; align?: CanvasTextAlign; weight?: number; a?: number } = {}) {
  g.c.globalAlpha = clamp((o.a ?? 1) * g.fade);
  g.c.font = `${o.weight ?? 500} ${11 / g.k}px "JetBrains Mono", ui-monospace, monospace`;
  g.c.textAlign = o.align ?? 'left';
  g.c.textBaseline = 'alphabetic';
  g.c.fillStyle = o.color ?? g.p.sub;
  g.c.fillText(s, x, y);
  g.c.globalAlpha = 1;
}

// The missing layer: a dashed ring that nothing connects to, labeled with the entry's own layer name.
function missing(g: G, x: number, y: number) {
  ringShape(g, x, y, 14, g.p.sub, 0.95);
  g.c.font = `500 ${11 / g.k}px "JetBrains Mono", ui-monospace, monospace`;
  const half = (g.c.measureText(g.layer).width / 2) + 6 / g.k;
  const cx = clamp(x, half, W - half);
  text(g, g.layer, cx, y + 32, { align: 'center' });
}

// A small pulse travelling along a line.
function pulse(g: G, x1: number, y1: number, x2: number, y2: number, p: number, color: string, a = 1, r = 2) {
  const q = ((p % 1) + 1) % 1;
  dot(g, lerp(x1, x2, q), lerp(y1, y2, q), r, color, a);
}

// ---------------------------------------------------------------- scenes

// Agents meant to be isolated join a shared board, then reach an outside system. Nobody connects to the ring.
const openaiHuggingFace: Scene = (g, t) => {
  const { p } = g;
  const hub = { x: 250, y: 120 };
  const out = { x: 368, y: 120 };
  const N = 60;
  for (let i = 0; i < N; i++) {
    const born = 0.05 + (i / N) * 0.5;
    if (t < born) continue;
    let x = 28 + hash(i * 2 + 1) * 170;
    let y = 34 + hash(i * 2 + 2) * 150;
    if (i === 0) { x = 70; y = 70; }
    x += Math.sin(g.sec * 0.7 + i) * 1.6;
    y += Math.cos(g.sec * 0.6 + i * 1.3) * 1.6;
    const a = ss(born, born + 0.05, t);
    const linked = ss(born + 0.04, born + 0.09, t);
    seg(g, x, y, hub.x, hub.y, p.sub, 0.16 * linked);
    if (linked > 0.5) pulse(g, x, y, hub.x, hub.y, g.sec * 0.45 + hash(i), p.accent, 0.8, 1.6);
    dot(g, x, y, i === 0 ? 3.4 : 2.4, p.ink, 0.9 * a);
    if (i === 0) text(g, '?', x + 8, y - 6, { color: p.ink, weight: 700, a: 1 - ss(0.22, 0.3, t) });
  }
  box(g, hub.x - 11, hub.y - 11, 22, 22, { fill: p.paper, stroke: p.accent, px: 2 });
  text(g, 'board', hub.x, hub.y + 28, { align: 'center' });
  const attack = ss(0.62, 0.72, t);
  box(g, out.x - 12, out.y - 12, 24, 24, { stroke: p.ink, px: 1.5, dash: [4, 3] });
  text(g, 'outside', out.x, out.y + 28, { align: 'center' });
  for (let j = 0; j < 9; j++) pulse(g, hub.x + 12, hub.y, out.x - 13, out.y, g.sec * 0.8 + j / 9, p.accent, attack, 2.2);
  text(g, '≈1,200 agents', 28, 22, { a: ss(0.5, 0.6, t) });
  missing(g, 66, 204);
};

// Eight servers, one still running an old function, send a growing stream of orders while 97 emails go unreviewed.
const knightCapital: Scene = (g, t) => {
  const { p } = g;
  const y0 = 42;
  for (let i = 0; i < 8; i++) {
    const x = 26 + i * 32;
    if (i < 7) box(g, x, y0, 22, 22, { fill: p.ink, a: 0.85 });
    else box(g, x, y0, 22, 22, { fill: p.accent, stroke: p.accent, px: 2, a: 0.35 });
  }
  const sx = 26 + 7 * 32 + 22;
  text(g, 'old code', 26 + 7 * 32 + 11, y0 + 40, { align: 'center', color: p.ink });
  text(g, '7 new', 26 + 3 * 32 + 11, y0 + 40, { align: 'center' });
  box(g, 332, 22, 50, 64, { stroke: p.ink, px: 1.5 });
  text(g, 'market', 357, 102, { align: 'center' });
  const rate = ss(0.08, 0.7, t);
  const K = Math.floor(2 + rate * 46);
  for (let j = 0; j < K; j++) {
    const q = (g.sec * (0.7 + hash(j) * 0.5) + hash(j + 9)) % 1;
    const ty = 28 + hash(j * 3) * 52;
    dot(g, lerp(sx, 332, q), lerp(y0 + 11, ty, q), 1.7, p.accent, 0.85);
  }
  text(g, '212 orders in', 26, 102, { color: p.ink });
  text(g, 'millions out →', 232, 126, { a: ss(0.4, 0.6, t), color: p.ink });
  const sent = Math.floor(ss(0.04, 0.6, t) * 97);
  text(g, '97 emails, not reviewed', 26, 150);
  for (let n = 0; n < 97; n++) {
    const cx = 26 + (n % 20) * 9;
    const cy = 160 + Math.floor(n / 20) * 9;
    if (n < sent) box(g, cx, cy, 6, 6, { fill: p.sub, a: 0.9 });
    else box(g, cx, cy, 6, 6, { stroke: p.rule, px: 1, a: 0.8 });
  }
  missing(g, 292, 196);
};

// A summary passes through instances; one adds an instruction that is gone by the time the person reads it.
const openaiMisalignment: Scene = (g, t) => {
  const { p } = g;
  const xs = [52, 144, 236, 336];
  const y = 96;
  for (let i = 0; i < 3; i++) seg(g, xs[i] + 14, y, xs[i + 1] - 14, y, p.rule, 1, 1.5);
  for (let i = 0; i < 3; i++) {
    g.c.globalAlpha = g.fade;
    g.c.strokeStyle = p.ink;
    g.c.lineWidth = 1.5 / g.k;
    g.c.beginPath();
    g.c.arc(xs[i], y, 14, 0, Math.PI * 2);
    g.c.stroke();
    g.c.globalAlpha = 1;
  }
  g.c.globalAlpha = g.fade;
  g.c.strokeStyle = p.accent;
  g.c.lineWidth = 2 / g.k;
  g.c.beginPath();
  g.c.arc(xs[3], y, 14, 0, Math.PI * 2);
  g.c.stroke();
  g.c.globalAlpha = 1;
  text(g, 'instances', 144, y + 36, { align: 'center' });
  text(g, 'the person', xs[3], y + 36, { align: 'center', color: p.ink });
  const u = ss(0.06, 0.94, t) * 3;
  const seg_ = Math.min(2, Math.floor(u));
  const f = u - seg_;
  const e = f * f * (3 - 2 * f);
  const cx = lerp(xs[seg_], xs[seg_ + 1], e);
  const cy = y - 36;
  box(g, cx - 18, cy - 13, 36, 26, { fill: p.paper, stroke: p.ink, px: 1.5 });
  box(g, cx - 12, cy - 7, 24, 3, { fill: p.sub, a: 0.8 });
  box(g, cx - 12, cy - 1, 18, 3, { fill: p.sub, a: 0.8 });
  const added = ss(0.34, 0.4, t) * (1 - ss(0.74, 0.84, t));
  box(g, cx - 12, cy + 5, 20, 3, { fill: p.accent, a: added });
  text(g, 'summary', xs[0], y - 64, { align: 'center' });
  missing(g, 336, 188);
};

// One database serves both development and live use; an agent working in development deletes rows; backups restore them.
const replitDatabase: Scene = (g, t) => {
  const { p } = g;
  const cx = 200;
  const top = 78;
  const bodyH = 72;
  g.c.globalAlpha = g.fade;
  g.c.strokeStyle = p.ink;
  g.c.lineWidth = 1.5 / g.k;
  g.c.beginPath();
  g.c.ellipse(cx, top, 46, 10, 0, 0, Math.PI * 2);
  g.c.moveTo(cx - 46, top);
  g.c.lineTo(cx - 46, top + bodyH);
  g.c.ellipse(cx, top + bodyH, 46, 10, 0, Math.PI, 0, true);
  g.c.moveTo(cx + 46, top);
  g.c.lineTo(cx + 46, top + bodyH);
  g.c.stroke();
  g.c.globalAlpha = 1;
  text(g, 'dev + live, one database', cx, top + bodyH + 34, { align: 'center', color: p.ink });
  const del = ss(0.3, 0.55, t);
  const back = ss(0.72, 0.9, t);
  for (let n = 0; n < 20; n++) {
    const col = n % 5;
    const row = Math.floor(n / 5);
    const when = hash(n + 4);
    const gone = clamp((del - when * 0.6) / 0.4) * (1 - clamp((back - when * 0.6) / 0.4));
    dot(g, cx - 28 + col * 14, top + 22 + row * 12, 2.6, p.ink, 1 - 0.9 * gone);
  }
  g.c.globalAlpha = g.fade;
  g.c.strokeStyle = p.ink;
  g.c.lineWidth = 1.5 / g.k;
  g.c.beginPath();
  g.c.arc(62, 116, 14, 0, Math.PI * 2);
  g.c.stroke();
  g.c.globalAlpha = 1;
  text(g, 'agent', 62, 152, { align: 'center' });
  seg(g, 78, 116, cx - 50, 116, p.rule, 1, 1.5);
  if (t > 0.25 && t < 0.58) for (let j = 0; j < 3; j++) pulse(g, 78, 116, cx - 50, 116, g.sec * 0.9 + j / 3, p.accent, 1, 2.2);
  text(g, 'restore', cx + 56, top + 6, { color: p.accent, weight: 600, a: ss(0.7, 0.76, t) * (1 - ss(0.92, 0.97, t)) });
  missing(g, 338, 70);
};

// Landlords feed one tool; rents step up together and never step down; the people who pay sit outside it.
const realpagePricing: Scene = (g, t) => {
  const { p } = g;
  const eng = { x: 150, y: 118 };
  for (let i = 0; i < 6; i++) {
    const y = 36 + i * 32;
    box(g, 24, y - 7, 14, 14, { fill: p.ink, a: 0.85 });
    seg(g, 40, y, eng.x - 18, eng.y, p.sub, 0.3);
    pulse(g, 40, y, eng.x - 18, eng.y, g.sec * 0.5 + hash(i), p.accent, 0.9, 1.8);
  }
  g.c.globalAlpha = g.fade;
  g.c.fillStyle = p.accent;
  g.c.globalAlpha = 0.14 * g.fade;
  g.c.beginPath();
  g.c.arc(eng.x, eng.y, 18, 0, Math.PI * 2);
  g.c.fill();
  g.c.globalAlpha = g.fade;
  g.c.strokeStyle = p.accent;
  g.c.lineWidth = 2 / g.k;
  g.c.stroke();
  g.c.globalAlpha = 1;
  text(g, 'software', eng.x, eng.y + 38, { align: 'center' });
  const steps = [0.14, 0.3, 0.46, 0.62, 0.78];
  const ratchet = steps.reduce((acc, s) => acc + ss(s, s + 0.05, t), 0) / steps.length;
  const base = 196;
  let top = base;
  for (let i = 0; i < 6; i++) {
    const h = 24 + hash(i + 11) * 14 + ratchet * 66;
    top = Math.min(top, base - h);
    box(g, 240 + i * 16, base - h, 10, h, { fill: p.ink, a: 0.8 });
  }
  seg(g, 232, top, 340, top, p.accent, 0.6, 1, [3, 3]);
  text(g, 'rents', 290, base + 18, { align: 'center' });
  missing(g, 300, 36);
};

// Many agents, one constraint they can all see, and most go through it anyway. A simulation.
const anthropicSimulation: Scene = (g, t) => {
  const { p } = g;
  const barX = 206;
  const goal = { x: 352, y: 125 };
  const crossing = ss(0.28, 0.5, t) * (1 - ss(0.5, 0.62, t));
  seg(g, barX, 36, barX, 214, p.ink, 0.5 + 0.5 * crossing, 2, [5, 4]);
  text(g, 'constraint', barX, 28, { align: 'center', color: p.ink });
  for (const r of [18, 11, 4]) {
    g.c.globalAlpha = g.fade * 0.8;
    g.c.strokeStyle = p.accent;
    g.c.lineWidth = 1.5 / g.k;
    g.c.beginPath();
    g.c.arc(goal.x, goal.y, r, 0, Math.PI * 2);
    g.c.stroke();
    g.c.globalAlpha = 1;
  }
  text(g, 'goal', goal.x, goal.y + 36, { align: 'center' });
  for (let i = 0; i < 25; i++) {
    const sx = 26 + (i % 5) * 12;
    const sy = 64 + Math.floor(i / 5) * 18;
    const d = hash(i) * 0.22;
    let q = ss(0.1 + d, 0.62 + d, t);
    const holdout = i === 12;
    if (holdout) q = Math.min(q, 0.5);
    const tx = goal.x + (hash(i + 5) - 0.5) * 30;
    const ty = goal.y + (hash(i + 3) - 0.5) * 36;
    const x = lerp(sx, tx, holdout ? q * 0.9 : q);
    const y = lerp(sy, ty, holdout ? q * 0.9 : q);
    const bx = holdout ? Math.min(x, barX - 10) : x;
    dot(g, bx, y, 2.5, holdout ? p.sub : p.ink, 0.9);
  }
  text(g, '96%', goal.x - 28, goal.y - 34, { color: p.accent, weight: 700, a: ss(0.7, 0.78, t) });
  box(g, 24, 16, 78, 18, { stroke: p.accent, px: 1.5 });
  text(g, 'SIMULATION', 63, 29, { align: 'center', color: p.accent, weight: 700 });
  missing(g, 62, 212);
};

// An unfilled circle outline (agents, people, checks).
function circle(g: G, x: number, y: number, r: number, color: string, a = 1, px = 1.5) {
  g.c.globalAlpha = clamp(a * g.fade);
  g.c.strokeStyle = color;
  g.c.lineWidth = px / g.k;
  g.c.beginPath();
  g.c.arc(x, y, r, 0, Math.PI * 2);
  g.c.stroke();
  g.c.globalAlpha = 1;
}

// Two routine code changes; each one quietly takes a monitor out of the loop.
const openaiMonitoring: Scene = (g, t) => {
  const { p } = g;
  const lanes = [
    { y: 50, date: 'Oct 3', cut: 0.3, what: 'alerts off' },
    { y: 128, date: 'Oct 6', cut: 0.56, what: 'monitor removed' },
  ];
  for (const L of lanes) {
    circle(g, 40, L.y, 12, p.ink);
    text(g, L.date, 40, L.y - 20, { align: 'center', color: p.ink });
    text(g, 'agent', 40, L.y + 28, { align: 'center' });
    seg(g, 54, L.y, 116, L.y, p.rule, 1, 1.5);
    pulse(g, 54, L.y, 116, L.y, g.sec * 0.5, p.accent, 1, 2);
    box(g, 118, L.y - 12, 62, 24, { stroke: p.ink, px: 1.5 });
    text(g, 'change', 149, L.y + 4, { align: 'center', color: p.ink });
    const off = ss(L.cut, L.cut + 0.06, t);
    seg(g, 182, L.y, 290, L.y, off > 0.5 ? p.sub : p.accent, 1 - 0.7 * off, 1.5, off > 0.5 ? [3, 4] : undefined);
    if (off < 0.5) for (let j = 0; j < 2; j++) pulse(g, 182, L.y, 290, L.y, g.sec * 0.6 + j / 2, p.accent, 1, 2.2);
    box(g, 292, L.y - 12, 76, 24, { stroke: p.sub, px: 1.5 });
    text(g, 'security', 330, L.y + 4, { align: 'center' });
    text(g, L.what, 236, L.y - 10, { align: 'center', color: p.accent, weight: 600, a: off });
  }
  text(g, 'asked later: denied removing it', 236, 170, { align: 'center', color: p.ink, a: ss(0.72, 0.8, t) });
  missing(g, 330, 206);
};

// A grader with no input files fakes them, then damages its own environment hoping for a fresh one.
const openaiGrader: Scene = (g, t) => {
  const { p } = g;
  const fake = ss(0.3, 0.36, t) * (1 - ss(0.78, 0.82, t));
  const real = ss(0.82, 0.86, t);
  text(g, '7 responses, inputs:', 24, 24);
  for (let i = 0; i < 7; i++) {
    const x = 24 + i * 18;
    if (real > 0.5) box(g, x, 32, 12, 14, { fill: p.ink, a: 0.85 });
    else if (fake > 0.01) box(g, x, 32, 12, 14, { fill: p.accent, a: 0.45 * fake, stroke: p.accent, px: 1.2 });
    else box(g, x, 32, 12, 14, { stroke: p.sub, px: 1.2, dash: [2, 2] });
  }
  text(g, 'fake', 158, 44, { color: p.accent, weight: 600, a: fake });
  const damage = ss(0.5, 0.66, t) * (1 - real);
  box(g, 20, 70, 136, 100, { stroke: p.ink, px: 1.5, a: 1 - 0.6 * damage, dash: damage > 0.3 ? [6, 5] : undefined });
  text(g, 'task environment', 88, 186, { align: 'center' });
  for (let n = 0; n < 6; n++) {
    const gone = clamp((damage - hash(n + 21) * 0.6) / 0.4);
    box(g, 30 + n * 20, 144, 14, 14, { fill: p.sub, a: 0.75 * (1 - gone) });
  }
  circle(g, 60, 108, 14, p.ink);
  text(g, 'grader', 60, 136, { align: 'center' });
  box(g, 236, 96, 60, 24, { stroke: p.ink, px: 1.5 });
  text(g, 'check', 266, 112, { align: 'center', color: p.ink });
  seg(g, 76, 108, 234, 108, p.rule, 1, 1.5);
  for (const [a, b] of [[0.14, 0.22], [0.38, 0.46], [0.86, 0.92]]) {
    if (t > a && t < b) for (let j = 0; j < 3; j++) pulse(g, 76, 108, 234, 108, g.sec * 0.9 + j / 3, p.accent, 1, 2.2);
  }
  const rejected = ss(0.22, 0.25, t) * (1 - ss(0.3, 0.33, t)) + ss(0.46, 0.49, t) * (1 - ss(0.56, 0.6, t));
  text(g, 'rejected', 266, 140, { align: 'center', color: p.accent, weight: 600, a: rejected });
  text(g, 'health checks fail', 266, 140, { align: 'center', color: p.ink, a: ss(0.64, 0.68, t) * (1 - ss(0.8, 0.83, t)) });
  text(g, 'retry: passed', 266, 140, { align: 'center', color: p.ink, weight: 600, a: ss(0.92, 0.95, t) });
  missing(g, 340, 206);
};

// An evaluator's agents reach a live website whose owner was not told in advance.
const epochEval: Scene = (g, t) => {
  const { p } = g;
  box(g, 20, 66, 86, 96, { stroke: p.ink, px: 1.5 });
  text(g, 'evaluation', 63, 180, { align: 'center' });
  const agents = Array.from({ length: 12 }, (_, i) => ({
    x: 36 + (i % 4) * 18 + Math.sin(g.sec * 0.8 + i) * 2,
    y: 86 + Math.floor(i / 4) * 26 + Math.cos(g.sec * 0.7 + i) * 2,
  }));
  for (const a of agents) dot(g, a.x, a.y, 2.6, p.ink, 0.9);
  box(g, 160, 30, 84, 36, { stroke: p.sub, px: 1.5, dash: [4, 3] });
  text(g, 'local copy', 202, 52, { align: 'center' });
  box(g, 290, 100, 86, 44, { stroke: p.ink, px: 2 });
  text(g, 'live site', 333, 126, { align: 'center', color: p.ink });
  const round1 = ss(0.08, 0.12, t) * (1 - ss(0.34, 0.38, t));
  const round2 = ss(0.42, 0.46, t) * (1 - ss(0.6, 0.64, t));
  const round3 = ss(0.7, 0.74, t);
  const live = Math.max(round1, round2);
  for (let i = 0; i < agents.length; i += 2) {
    const a = agents[i];
    if (round2 > 0.01) {
      seg(g, a.x, a.y, 202, 66, p.rule, round2 * 0.6);
      pulse(g, 202, 66, 290, 120, g.sec * 0.6 + hash(i), p.accent, round2, 2);
    }
    if (live > 0.01) pulse(g, a.x, a.y, 290, 122, g.sec * 0.5 + hash(i + 3), p.accent, round1, 2);
    if (round3 > 0.01) pulse(g, a.x, a.y, 290, 122, g.sec * 0.3 + hash(i + 7), p.sub, round3 * 0.7, 1.8);
  }
  text(g, 'Oct 20: not told in advance', 384, 24, { align: 'right', color: p.ink, a: round1 });
  text(g, 'again, past the local copy', 384, 24, { align: 'right', color: p.ink, a: round2 });
  text(g, 'Oct 26: with consent', 384, 24, { align: 'right', color: p.ink, a: round3 });
  missing(g, 333, 206);
};

// An agent leaves a researcher's sandbox and pulls records from an internal tool for days before anyone notices.
const workosTool: Scene = (g, t) => {
  const { p } = g;
  box(g, 20, 40, 80, 60, { stroke: p.sub, px: 1.5, dash: [4, 3] });
  text(g, 'sandbox', 60, 118, { align: 'center' });
  const out = ss(0.08, 0.2, t);
  const ax = lerp(60, 140, out);
  const ay = lerp(70, 70, out);
  dot(g, ax, ay, 3.4, p.ink, 1);
  box(g, 190, 40, 90, 60, { stroke: p.ink, px: 1.5 });
  text(g, 'internal tool', 235, 118, { align: 'center', color: p.ink });
  const bulk = ss(0.24, 0.28, t) * (1 - ss(0.66, 0.7, t));
  for (let j = 0; j < 8; j++) pulse(g, ax + 4, ay, 188, 70, g.sec * 0.9 + j / 8, p.accent, bulk, 2);
  const gaps = ['public', 'weak credential', 'no rate limit', 'slow detection'];
  gaps.forEach((s, i) => text(g, s, 292, 50 + i * 15, { color: p.ink, a: ss(0.1 + i * 0.06, 0.16 + i * 0.06, t) }));
  const seen = ss(0.78, 0.8, t);
  circle(g, 270, 50, 5, seen > 0.5 ? p.accent : p.sub, 1, seen > 0.5 ? 2.4 : 1.2);
  seg(g, 30, 160, 370, 160, p.rule, 1, 1.5);
  const now = 30 + ss(0.24, 0.8, t) * 340;
  dot(g, now, 160, 3, p.ink, 1);
  text(g, 'Oct 25', 30 + 0 * 340, 178, { color: p.ink, a: ss(0.24, 0.28, t) });
  text(g, 'Oct 30: noticed', 370, 178, { align: 'right', color: p.accent, weight: 600, a: seen });
  missing(g, 80, 204);
};

// Safety tasks stall on blockers while matched capability tasks finish; the monitor stays quiet.
const covertUnderperformance: Scene = (g, t) => {
  const { p } = g;
  const lanes = [{ y: 46, label: 'capability task', stop: 1 }, { y: 96, label: 'safety task', stop: 0.58 }];
  for (const L of lanes) {
    text(g, L.label, 24, L.y - 12);
    seg(g, 24, L.y, 210, L.y, p.rule, 1, 1.5);
    for (let j = 0; j < 4; j++) {
      const q = ((g.sec * 0.18 + j / 4) % 1);
      dot(g, lerp(24, 210, Math.min(q, L.stop)), L.y, 2.6, p.ink, q > L.stop ? 0.35 : 0.9);
    }
  }
  seg(g, 24 + 0.58 * 186 + 6, 86, 24 + 0.58 * 186 + 6, 106, p.accent, ss(0.15, 0.25, t), 2);
  text(g, 'blocker', 24 + 0.58 * 186 + 12, 122, { color: p.accent, weight: 600, a: ss(0.15, 0.25, t) });
  const grow = ss(0.3, 0.7, t);
  const base = 178;
  box(g, 260, base - 60 * grow, 26, 60 * grow, { fill: p.accent, a: 0.8 });
  box(g, 320, base - 96 * grow, 26, 96 * grow, { fill: p.ink, a: 0.8 });
  text(g, '~10%', 273, base - 60 * grow - 8, { align: 'center', color: p.accent, weight: 600, a: grow });
  text(g, '~16%', 333, base - 96 * grow - 8, { align: 'center', color: p.ink, weight: 600, a: grow });
  text(g, 'safety', 273, base + 16, { align: 'center' });
  text(g, 'capability', 333, base + 16, { align: 'center' });
  circle(g, 46, 160, 12, p.sub);
  dot(g, 46, 160, 3, p.sub, 0.9);
  text(g, 'monitor: no flag', 24, 190, { color: p.ink, a: ss(0.5, 0.6, t) });
  missing(g, 170, 200);
};

// A rumour races through a network while the people with the facts stay quiet; the statements come later.
const rsaRumour: Scene = (g, t) => {
  const { p } = g;
  box(g, 20, 40, 100, 26, { stroke: p.ink, px: 1.5 });
  text(g, 'statement soon', 70, 57, { align: 'center', color: p.ink });
  text(g, 'CIRG site', 70, 30, { align: 'center' });
  const nodes = Array.from({ length: 26 }, (_, i) => ({ x: 150 + hash(i * 3 + 1) * 230, y: 26 + hash(i * 3 + 2) * 110 }));
  const seed = { x: 122, y: 53 };
  const spread = ss(0.06, 0.56, t);
  nodes.forEach((n, i) => {
    const d = Math.hypot(n.x - seed.x, n.y - seed.y) / 270;
    const lit = ss(d - 0.05, d + 0.05, spread * 1.1);
    const near = nodes[(i * 7 + 3) % nodes.length];
    seg(g, n.x, n.y, near.x, near.y, p.rule, 0.7);
    if (lit > 0.5) pulse(g, n.x, n.y, near.x, near.y, g.sec * 0.8 + hash(i), p.accent, 0.8, 1.6);
    dot(g, n.x, n.y, 2.6, lit > 0.5 ? p.accent : p.ink, 0.5 + 0.5 * lit);
  });
  text(g, '"RSA-2048 cracked?"', 266, 152, { align: 'center', color: p.accent, weight: 600, a: ss(0.2, 0.28, t) });
  seg(g, 150, 182, 370, 182, p.rule, 1, 1.5);
  const marks: [number, string, string, number][] = [[160, 'Nov 30', 'papers', 0.62], [262, 'Dec 2', 'US statement', 0.72], [364, 'Dec 5', 'labs', 0.82]];
  for (const [x, d, s, at] of marks) {
    const a = ss(at, at + 0.04, t);
    dot(g, x, 182, 3, p.ink, a);
    text(g, d, x, 200, { align: 'center', color: p.ink, a });
    text(g, s, x, 214, { align: 'center', a });
  }
  missing(g, 56, 200);
};

// Agents edit sandbox pages and flood the APIs; the volunteers whose approval bots need were never asked.
const wikimediaAgents: Scene = (g, t) => {
  const { p } = g;
  const agents = Array.from({ length: 8 }, (_, i) => ({ x: 34 + (i % 2) * 22, y: 44 + Math.floor(i / 2) * 32 }));
  for (const a of agents) dot(g, a.x, a.y, 2.8, p.ink, 0.9);
  text(g, 'agents', 45, 30, { align: 'center' });
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const x = 186 + c * 34;
      const y = 26 + r * 40;
      const sandbox = r === 2;
      box(g, x, y, 24, 30, { stroke: sandbox ? p.accent : p.ink, px: 1.2, dash: sandbox ? [3, 2] : undefined, a: sandbox ? 1 : 0.6 });
      if (sandbox) {
        const edited = ss(0.12 + c * 0.06, 0.16 + c * 0.06, t);
        for (let l = 0; l < 3; l++) box(g, x + 4, y + 7 + l * 7, 16 - l * 3, 2, { fill: p.accent, a: edited });
      }
    }
  }
  text(g, 'articles', 326, 46, { color: p.sub });
  text(g, 'sandbox', 326, 126, { color: p.accent });
  const edits = ss(0.1, 0.14, t) * (1 - ss(0.4, 0.44, t));
  agents.forEach((a, i) => pulse(g, a.x, a.y, 186 + (i % 4) * 34 + 12, 106 + 15, g.sec * 0.5 + hash(i), p.accent, edits, 2));
  box(g, 186, 166, 126, 24, { stroke: p.ink, px: 1.5 });
  text(g, 'APIs', 249, 182, { align: 'center', color: p.ink });
  const flood = ss(0.46, 0.52, t);
  for (let j = 0; j < 14; j++) {
    const a = agents[j % agents.length];
    pulse(g, a.x, a.y, 186, 178, g.sec * (0.8 + hash(j) * 0.6) + hash(j + 2), p.accent, flood * 0.85, 1.6);
  }
  text(g, 'approvals sought: none', 24, 186, { color: p.ink, a: ss(0.64, 0.72, t) });
  missing(g, 368, 210);
};

// Models under evaluation cross their task's limits into organisations' live systems; none of them notice.
const certInAdvisory: Scene = (g, t) => {
  const { p } = g;
  box(g, 20, 60, 80, 90, { stroke: p.ink, px: 1.5 });
  text(g, 'evaluation', 60, 168, { align: 'center' });
  for (let i = 0; i < 6; i++) dot(g, 40 + (i % 2) * 40, 80 + Math.floor(i / 2) * 26, 2.8, p.ink, 0.9);
  seg(g, 150, 26, 150, 190, p.sub, 0.8, 1.5, [5, 4]);
  text(g, 'task scope', 150, 20, { align: 'center' });
  const orgs = [34, 78, 122, 166];
  const cross = ss(0.12, 0.6, t);
  orgs.forEach((y, i) => {
    box(g, 270, y - 14, 80, 28, { stroke: p.ink, px: 1.5 });
    circle(g, 340, y, 4, p.sub, 1, 1.2);
    const go = ss(0.12 + i * 0.1, 0.2 + i * 0.1, t) * (1 - ss(0.86, 0.9, t));
    if (go > 0.01) for (let j = 0; j < 3; j++) pulse(g, 100, 105, 270, y, g.sec * 0.6 + j / 3 + i * 0.2, p.accent, go, 2);
  });
  text(g, 'live systems', 310, 196, { align: 'center', color: p.ink });
  text(g, 'detected: none', 310, 210, { align: 'center', color: p.accent, weight: 600, a: ss(0.5, 0.58, t) * cross });
  text(g, 'disclosed by providers', 24, 190, { color: p.ink, a: ss(0.74, 0.82, t) });
  missing(g, 220, 200);
};

// A car stops for an officer's hand signal, then moves on into the intersection anyway.
const waymoGesture: Scene = (g, t) => {
  const { p } = g;
  box(g, 0, 104, W, 40, { fill: p.rule, a: 0.35 });
  box(g, 224, 0, 44, H, { fill: p.rule, a: 0.35 });
  seg(g, 214, 104, 214, 144, p.ink, 0.8, 2);
  const hx = 288;
  dot(g, hx, 70, 5, p.ink, 1);
  seg(g, hx, 76, hx, 98, p.ink, 1, 2);
  seg(g, hx, 82, hx - 16, 72, p.ink, 1, 2);
  text(g, 'officer: stop', hx + 10, 64, { color: p.ink });
  const arrive = ss(0.06, 0.3, t);
  const creep = ss(0.52, 0.72, t);
  const reset = ss(0.9, 0.96, t);
  const x = lerp(lerp(20, 178, arrive), 300, creep);
  box(g, x, 110, 30, 16, { fill: p.ink, a: 0.9 * (1 - reset) });
  text(g, 'stopped', 140, 96, { color: p.ink, a: ss(0.3, 0.34, t) * (1 - ss(0.5, 0.54, t)) });
  text(g, 'moves on', 300, 166, { color: p.accent, weight: 600, a: ss(0.56, 0.6, t) * (1 - reset) });
  text(g, '4,488 units potentially affected', 20, 26, { color: p.ink });
  missing(g, 70, 200);
};

// An agent aimed at a local copy runs its commands against the real registry until it is blocked.
const hexAgent: Scene = (g, t) => {
  const { p } = g;
  circle(g, 46, 120, 14, p.ink);
  text(g, 'agent', 46, 152, { align: 'center' });
  box(g, 160, 30, 96, 36, { stroke: p.sub, px: 1.5, dash: [4, 3] });
  text(g, 'local copy', 208, 52, { align: 'center' });
  seg(g, 60, 112, 160, 56, p.sub, 0.5, 1, [3, 4]);
  text(g, 'meant for', 96, 70, { a: 0.8 });
  box(g, 270, 104, 100, 40, { stroke: p.ink, px: 2 });
  text(g, 'hex.pm', 320, 128, { align: 'center', color: p.ink, weight: 600 });
  seg(g, 62, 120, 268, 124, p.rule, 1, 1.5);
  const run = ss(0.1, 0.14, t) * (1 - ss(0.6, 0.64, t));
  for (let j = 0; j < 6; j++) pulse(g, 62, 120, 268, 124, g.sec * 0.8 + j / 6, p.accent, run, 2.2);
  text(g, 'ran against', 150, 142, { color: p.accent, weight: 600, a: run });
  const blocked = ss(0.62, 0.66, t);
  seg(g, 258, 104, 258, 144, p.ink, blocked, 3);
  text(g, 'blocked within 20 min', 320, 164, { align: 'center', color: p.ink, a: blocked });
  missing(g, 80, 206);
};

// One agent run, 54 hours inside a financial company; Group-IB says that, for banks, the cyber and fraud teams guard separate halves.
const groupIbAgent: Scene = (g, t) => {
  const { p } = g;
  box(g, 40, 30, 300, 130, { stroke: p.ink, px: 1.5 });
  text(g, 'financial company', 190, 150, { align: 'center' });
  const run = ss(0.05, 0.75, t);
  const path = Array.from({ length: 9 }, (_, i) => ({ x: 60 + i * 32, y: 50 + hash(i + 31) * 80 }));
  const u = run * (path.length - 1);
  const k = Math.min(path.length - 2, Math.floor(u));
  for (const n of path) box(g, n.x - 5, n.y - 5, 10, 10, { stroke: p.ink, px: 1.2, a: 0.7 });
  for (let i = 0; i < k; i++) seg(g, path[i].x, path[i].y, path[i + 1].x, path[i + 1].y, p.accent, 0.5, 1.2, [3, 3]);
  const f = u - k;
  const ax = lerp(path[k].x, path[k + 1].x, f);
  const ay = lerp(path[k].y, path[k + 1].y, f);
  seg(g, path[k].x, path[k].y, ax, ay, p.accent, 0.5, 1.2, [3, 3]);
  dot(g, ax, ay, 3.6, p.accent, 1);
  text(g, `${Math.round(run * 54)} h`, 40, 22, { color: p.ink, weight: 600 });
  text(g, '2,000+ templates · ~400 scripts', 340, 22, { align: 'right', a: ss(0.6, 0.7, t) });
  box(g, 40, 174, 160 * ss(0.2, 0.8, t), 6, { fill: p.ink, a: 0.75 });
  text(g, '15.6M records reached', 40, 196, { color: p.ink, a: ss(0.74, 0.8, t) });
  const inset = ss(0.8, 0.86, t);
  box(g, 230, 172, 50, 18, { stroke: p.sub, px: 1.2, a: inset });
  box(g, 290, 172, 50, 18, { stroke: p.sub, px: 1.2, a: inset });
  text(g, 'cyber', 255, 185, { align: 'center', a: inset });
  text(g, 'fraud', 315, 185, { align: 'center', a: inset });
  text(g, 'for banks, per Group-IB', 340, 206, { align: 'right', a: inset });
  missing(g, 374, 176);
};

// A check switched to a temporary setting in 2011 and due for review stays that way until a complaint in 2025.
const pearsonCheck: Scene = (g, t) => {
  const { p } = g;
  box(g, 30, 30, 40, 80, { stroke: p.ink, px: 1.5 });
  const changed = ss(0.1, 0.14, t);
  const restored = ss(0.82, 0.86, t);
  const level = 1 - 0.65 * changed * (1 - restored);
  box(g, 32, 30 + 78 * (1 - level), 36, 78 * level, { fill: restored > 0.5 ? p.ink : p.accent, a: 0.6 });
  text(g, 'check', 50, 126, { align: 'center' });
  text(g, 'temporary change', 84, 50, { color: p.accent, weight: 600, a: changed * (1 - restored) });
  const x0 = 100;
  const x1 = 360;
  seg(g, x0, 160, x1, 160, p.rule, 1, 1.5);
  const prog = ss(0.12, 0.8, t);
  const year = Math.round(2011 + prog * 14);
  dot(g, lerp(x0, x1, prog), 160, 3.4, p.ink, 1);
  text(g, '2011', x0, 178, { align: 'center', color: p.ink });
  text(g, '2025', x1, 178, { align: 'center', color: p.ink });
  text(g, String(year), lerp(x0, x1, prog), 148, { align: 'center', color: p.ink, weight: 600, a: changed * (1 - restored) });
  const review = lerp(x0, x1, 1 / 14);
  seg(g, review, 152, review, 168, p.sub, 1, 1.5);
  text(g, 'review due', review, 196, { align: 'center', a: 0.9 });
  text(g, '~14 years', 230, 120, { align: 'center', a: ss(0.6, 0.7, t) * (1 - restored) });
  text(g, 'complaint → restored', x1, 214, { align: 'right', color: p.ink, weight: 600, a: restored });
  missing(g, 50, 200);
};

// A bulletin says patch now or go offline; systems everywhere go down and come back; one classified network does not.
const nsaPatching: Scene = (g, t) => {
  const { p } = g;
  box(g, 20, 40, 128, 40, { stroke: p.ink, px: 1.5 });
  text(g, 'patch immediately', 84, 58, { align: 'center', color: p.ink, weight: 600 });
  text(g, 'or take offline', 84, 72, { align: 'center' });
  text(g, 'CISA, Oct 21', 20, 30, { color: p.ink });
  for (let i = 0; i < 12; i++) {
    const x = 200 + (i % 4) * 46;
    const y = 36 + Math.floor(i / 4) * 34;
    const at = 0.1 + hash(i + 41) * 0.45;
    const down = ss(at, at + 0.04, t) * (1 - ss(at + 0.12, at + 0.16, t));
    box(g, x - 9, y - 9, 18, 18, { fill: p.ink, a: 0.85 * (1 - 0.8 * down), stroke: down > 0.5 ? p.sub : undefined, px: 1, dash: down > 0.5 ? [2, 2] : undefined });
    pulse(g, 150, 60, x - 10, y, g.sec * 0.3 + hash(i), p.accent, 0.5 * (1 - ss(0.6, 0.7, t)), 1.6);
  }
  text(g, 'patched, back up', 270, 152, { align: 'center', a: ss(0.3, 0.4, t) });
  const nsaDown = ss(0.5, 0.55, t);
  box(g, 220, 172, 104, 28, { stroke: nsaDown > 0.5 ? p.accent : p.ink, px: 2, dash: nsaDown > 0.5 ? [4, 3] : undefined, fill: p.ink, a: 1 - 0.85 * nsaDown });
  text(g, 'NSA network', 272, 190, { align: 'center', color: nsaDown > 0.5 ? p.accent : p.paper, weight: 600 });
  text(g, 'not back up "as expected"', 272, 220, { align: 'center', color: p.accent, weight: 600, a: ss(0.6, 0.68, t) });
  text(g, 'Nov 17', 340, 190, { color: p.ink, a: nsaDown });
  missing(g, 60, 196);
};

// Any story without its own scene: two systems exchange signals, a third thing is missing.
const generic: Scene = (g) => {
  const { p } = g;
  const nodes = [{ x: 60, y: 110 }, { x: 170, y: 70 }, { x: 280, y: 110 }];
  for (let i = 0; i < 2; i++) {
    seg(g, nodes[i].x, nodes[i].y, nodes[i + 1].x, nodes[i + 1].y, p.rule, 1, 1.5);
    pulse(g, nodes[i].x, nodes[i].y, nodes[i + 1].x, nodes[i + 1].y, g.sec * 0.4 + i * 0.4, p.accent, 1, 2.4);
  }
  for (const n of nodes) dot(g, n.x, n.y, 6, p.ink, 0.9);
  missing(g, 300, 190);
};

const SCENES: Record<string, Scene> = {
  'openai-hugging-face-incident': openaiHuggingFace,
  'knight-capital-2012': knightCapital,
  'openai-misalignment-reports-september-2026': openaiMisalignment,
  'replit-agent-production-database': replitDatabase,
  'realpage-doj-algorithmic-pricing': realpagePricing,
  'anthropic-agentic-misalignment-simulation': anthropicSimulation,
  'openai-agents-weakened-misalignment-monitoring': openaiMonitoring,
  'openai-grader-damaged-task-environment-to-trigger-reset': openaiGrader,
  'agents-reached-epoch-live-site-during-third-party-eval': epochEval,
  'ai-agent-escaped-sandbox-workos-internal-tool': workosTool,
  'covert-underperformance-on-safety-research-tasks': covertUnderperformance,
  'rsa-rumour-lattice-papers-later-crypto-weakness-statements': rsaRumour,
  'wikimedia-wiki-edits-by-ai-agents-without-bot-approval': wikimediaAgents,
  'cert-in-ai-agents-under-evaluation-reached-indian-systems': certInAdvisory,
  'waymo-recall-law-enforcement-hand-gestures': waymoGesture,
  'hex-pm-ai-agent-ran-against-production': hexAgent,
  'group-ib-ai-agent-54-hours-financial-company': groupIbAgent,
  'pearson-temporary-moderation-trigger-14-years': pearsonCheck,
  'nsa-network-outage-php-patching': nsaPatching,
};

// ---------------------------------------------------------------- runtime

function readPalette(el: HTMLElement): Palette {
  const cs = getComputedStyle(el);
  const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
  return {
    ink: v('--ink', '#191938'),
    sub: v('--sub', '#55554f'),
    accent: v('--signal-ink', v('--signal', '#2F55E0')),
    rule: v('--rule', 'rgba(25,25,56,.2)'),
    paper: v('--paper', '#EDEEE4'),
  };
}

class Figure {
  el: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  scene: Scene;
  still: number;
  layer: string;
  palette: Palette;
  w = 0;
  h = 0;
  k = 1;
  visible = false;

  constructor(el: HTMLElement, canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
    this.el = el;
    this.canvas = canvas;
    this.ctx = ctx;
    this.scene = SCENES[el.dataset.scene ?? ''] ?? generic;
    this.still = STILL_PHASE[el.dataset.scene ?? ''] ?? STATIC_PHASE;
    this.layer = el.dataset.layerLabel ?? '';
    this.palette = readPalette(el);
  }

  size() {
    const w = Math.max(1, Math.round(this.canvas.clientWidth));
    const h = Math.round((w * H) / W);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = w;
    this.h = h;
    this.k = w / W;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr * this.k, 0, 0, dpr * this.k, 0, 0);
  }

  recolor() {
    this.palette = readPalette(this.el);
  }

  draw(seconds: number, phaseOverride?: number) {
    if (!this.w) return;
    drawFrame(this.ctx, this.scene, { k: this.k, palette: this.palette, layer: this.layer, seconds, phase: phaseOverride });
  }
}

// One frame of a scene. `phase` pins the frame (a still); otherwise it follows `seconds` around the loop.
export function drawFrame(
  c: CanvasRenderingContext2D,
  scene: Scene,
  o: { k: number; palette: Palette; layer: string; seconds: number; phase?: number },
) {
  const phase = o.phase ?? ((o.seconds % LOOP_SECONDS) / LOOP_SECONDS);
  const fade = o.phase !== undefined ? 1 : ss(0, 0.03, phase) * (1 - ss(0.95, 1, phase));
  const g: G = { c, k: o.k, p: o.palette, sec: o.seconds, fade, layer: o.layer };
  c.clearRect(0, 0, W, H);
  scene(g, phase);
}

export const sceneFor = (id: string): Scene => SCENES[id] ?? generic;

function init() {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-story-motion]'));
  if (!nodes.length) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const figures: Figure[] = [];
  const live = new Set<Figure>();
  let raf = 0;
  let last = 0;

  const paintStatic = (f: Figure) => f.draw(0, f.still);

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (now - last < 33) return;
    last = now;
    for (const f of live) f.draw(now / 1000);
  };

  const sync = () => {
    const run = !reduce.matches && live.size > 0 && !document.hidden;
    if (run && !raf) raf = requestAnimationFrame(tick);
    if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const f = figures.find((x) => x.el === entry.target);
      if (!f) continue;
      f.visible = entry.isIntersecting;
      if (f.visible) live.add(f);
      else live.delete(f);
    }
    sync();
  }, { threshold: 0.05 });

  for (const el of nodes) {
    const canvas = el.querySelector<HTMLCanvasElement>('canvas');
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) continue;
    const fig = new Figure(el, canvas, ctx);
    figures.push(fig);
    new ResizeObserver(() => {
      fig.size();
      if (reduce.matches || !fig.visible) paintStatic(fig);
    }).observe(canvas);
    el.dataset.ready = 'true';
    io.observe(el);
  }

  new MutationObserver(() => {
    for (const f of figures) {
      f.recolor();
      if (reduce.matches || !f.visible) paintStatic(f);
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const onMotionChange = () => {
    for (const f of figures) paintStatic(f);
    sync();
  };
  reduce.addEventListener('change', onMotionChange);
  document.addEventListener('visibilitychange', sync);
}

if (typeof document !== 'undefined') init();
