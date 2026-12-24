// Physics, drawing and pointer input for the disturbable stripe fields. Every field passed in
// receives the same disturbance, so two of them can be compared fairly.
//
// The blue line is the world: what the pattern is for. Pushing the stripes is noise. A field with
// feedback removes noise; only one that also follows the line notices when the world itself moves.

type Bar = { y: number; h: number; thick: boolean; seen: boolean; u: Float32Array; v: Float32Array };
type Path = { x0: number; y0: number; x1: number; y1: number; start: number; x: number; y: number };

export interface FieldSpec {
  stage: HTMLElement;          // positioned wrapper of the field and its canvas
  feedback: boolean;
  onError?: (px: number) => void;
  label?: string;              // written on the blue line
}

const STEP = 8;        // px between samples along a stripe
const LIMIT = 44;      // px, the most a stripe can be pushed
const STIFFNESS = 70;  // pull back toward rest
const DAMPING = 2 * Math.sqrt(STIFFNESS); // critical: returns without overshoot
const HELD = 30;       // damping while nothing is correcting

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

class Unit {
  width = 0;
  height = 0;
  feedback: boolean;
  follow = true; // false: corrects toward the written shape and never reads the line
  private w = new Float32Array(0);  // where the world is now, per column
  private wt = new Float32Array(0); // where it is heading
  private phase = Math.random() * Math.PI * 2;
  private cols = 0;
  private sigY = 0;
  private reach = 100; // px radius a finger reaches
  private bars: Bar[] = [];
  private hitAt = new Float64Array(0); // when each column was last disturbed, in seconds
  private shown = -1;
  private ink = '';
  private paper = '';
  private signal = '';
  private field: HTMLElement;
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(private spec: FieldSpec) {
    this.field = spec.stage.querySelector<HTMLElement>('.kw-field')!;
    this.canvas = spec.stage.querySelector<HTMLCanvasElement>('canvas')!;
    this.ctx = this.canvas.getContext('2d')!;
    this.feedback = spec.feedback;
    this.colors();
    this.build();
  }

  colors() {
    const s = getComputedStyle(this.spec.stage);
    this.ink = s.getPropertyValue('--ink').trim();
    this.paper = s.getPropertyValue('--paper').trim();
    this.signal = s.getPropertyValue('--signal').trim() || '#2F55E0';
  }

  // Same geometry as the two CSS gradients on .kw-field: thin rules every 12px, a heavy bar every 120px.
  build() {
    const rect = this.spec.stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width;
    this.height = this.field.offsetHeight;
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.cols = Math.ceil(this.width / STEP) + 1;
    this.reach = clamp(this.width * 0.35, 60, 100);
    this.sigY = this.height * (parseFloat(getComputedStyle(this.field).getPropertyValue('--sig-top')) / 100 || 0.41);
    this.hitAt = new Float64Array(this.cols);
    this.w = new Float32Array(this.cols);
    this.wt = new Float32Array(this.cols);
    this.bars = [];
    // one period beyond each edge, so the pattern can ride a moving world without leaving a gap
    const make = (y: number, h: number, thick: boolean) => {
      const seen = y >= 0 && y < this.height;
      this.bars.push({ y, h, thick, seen, u: new Float32Array(this.cols), v: new Float32Array(this.cols) });
    };
    for (let p = -120; p < this.height + 120; p += 120) {
      for (const o of [0, 12, 24, 36, 48, 60, 108]) make(p + o, 3, false);
      make(p + 72, 36, true);
    }
  }

  push(x: number, y: number, strength: number, drift = 0) {
    const now = performance.now() / 1000;
    const { reach, cols } = this;
    const from = Math.max(0, Math.floor((x - reach) / STEP));
    const to = Math.min(cols - 1, Math.ceil((x + reach) / STEP));
    for (const b of this.bars) {
      const { u, v } = b;
      for (let j = from; j <= to; j++) {
        // measured from the stripe's resting place: measuring from where it is now would let
        // neighbouring samples run to opposite sides and tear the stripe
        const rest = this.follow ? this.w[j] : 0;
        const dy = b.y + b.h / 2 + rest - y;
        const d = Math.hypot(j * STEP - x, dy);
        if (d >= reach) continue;
        const w = (1 - d / reach) ** 2;
        // away from the finger, fading to nothing at its centre so stripes never tear
        let move = (dy / (Math.abs(dy) + 22)) * w * strength + drift * w * 0.5;
        const off = u[j] - rest;
        if (move * off > 0) move *= Math.max(0, 1 - (off / LIMIT) ** 2); // soft limit
        u[j] = rest + clamp(off + move, -LIMIT, LIMIT);
        v[j] = 0;
        this.hitAt[j] = now;
      }
      // one light smoothing pass keeps each stripe a curve, not a staircase
      for (let j = Math.max(1, from - 2), prev = u[j - 1]; j <= Math.min(cols - 2, to + 2); j++) {
        const here = u[j];
        u[j] = 0.25 * prev + 0.5 * here + 0.25 * u[j + 1];
        prev = here;
      }
    }
  }

  step(dt: number, now: number) {
    let moving = false;
    const { cols, feedback, follow, w, wt } = this;
    const ease = Math.min(1, dt * 7);
    for (let j = 0; j < cols; j++) {
      const gap = wt[j] - w[j];
      if (Math.abs(gap) > 0.2) { w[j] += gap * ease; moving = true; }
      else w[j] = wt[j];
    }
    const rest = (j: number) => (follow ? w[j] : 0);
    for (const b of this.bars) {
      const { u, v } = b;
      // the correction starts at the signal line and travels outward
      const delay = 0.12 + (Math.abs(b.y + b.h / 2 - this.sigY) / this.height) * 0.35;
      for (let j = 0; j < cols; j++) {
        let g = feedback ? clamp((now - this.hitAt[j] - delay) / 0.15, 0, 1) : 0;
        g = g * g * (3 - 2 * g);
        const off = u[j] - rest(j);
        const left = j > 0 ? u[j - 1] - rest(j - 1) : off;
        const right = j < cols - 1 ? u[j + 1] - rest(j + 1) : off;
        const a = -STIFFNESS * g * off - (HELD + (DAMPING - HELD) * g) * v[j] + 300 * g * (left + right - 2 * off);
        v[j] += a * dt;
        u[j] += v[j] * dt;
        if (Math.abs(v[j]) > 0.4 || (feedback && Math.abs(u[j] - rest(j)) > 0.15)) moving = true;
        else if (feedback) { u[j] = rest(j); v[j] = 0; }
      }
    }
    return moving;
  }

  draw(intro: number) {
    const { ctx, width, height, cols, bars } = this;
    ctx.clearRect(0, 0, width, height);
    const band = (b: Bar, top: number, thickness: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let j = 0; j < cols; j++) ctx.lineTo(j * STEP, b.y + top + b.u[j]);
      for (let j = cols - 1; j >= 0; j--) ctx.lineTo(j * STEP, b.y + top + thickness + b.u[j]);
      ctx.fill();
    };
    for (const b of bars) {
      if (b.thick) { band(b, 0, b.h, this.paper); band(b, 4, 28, this.ink); }
      else band(b, 0, b.h, this.ink);
    }

    // The signal line is the world. It swells where the stripes disagree with it, and is dashed
    // when nothing is reading it.
    const seen = bars.filter((b) => b.seen);
    const w = this.w;
    let worst = 0;
    const half = new Float32Array(cols);
    for (let j = 0; j < cols; j++) {
      let sum = 0;
      for (const b of seen) {
        const m = Math.abs(b.u[j] - w[j]);
        sum += m;
        if (m > worst) worst = m;
      }
      half[j] = 2 + Math.min(14, (sum / seen.length) * 0.9) / 2;
    }
    const mid = this.sigY + 2;
    const end = Math.min(cols - 1, Math.ceil((width * intro) / STEP));
    ctx.fillStyle = this.signal;
    ctx.save();
    if (!this.feedback || !this.follow) {
      ctx.beginPath();
      for (let x = 0; x < width; x += 16) ctx.rect(x, 0, 10, height);
      ctx.clip();
    }
    ctx.beginPath();
    for (let j = 0; j <= end; j++) ctx.lineTo(j * STEP, mid + w[j] - half[j]);
    for (let j = end; j >= 0; j--) ctx.lineTo(j * STEP, mid + w[j] + half[j]);
    ctx.fill();
    ctx.restore();

    if (this.spec.label && intro === 1) this.tag(this.spec.label.toUpperCase(), mid, w);

    const value = Math.round(worst);
    if (value !== this.shown) {
      this.shown = value;
      this.spec.onError?.(value);
    }
  }

  // the name of the blue line, riding on it
  private tag(text: string, mid: number, w: Float32Array) {
    const { ctx } = this;
    ctx.font = '600 12px "JetBrains Mono", ui-monospace, monospace';
    ctx.textBaseline = 'middle';
    const x = clamp(this.width * 0.03, 16, 48);
    const box = ctx.measureText(text).width + 16;
    const y = mid + w[Math.min(this.cols - 1, Math.round((x + box / 2) / STEP))];
    ctx.fillStyle = this.signal;
    ctx.fillRect(x, y - 11, box, 22);
    ctx.fillStyle = '#fff';
    ctx.fillText(text, x + 8, y + 1);
  }

  // is anything visibly away from the written shape?
  bent() {
    return this.bars.some((b) => b.seen && b.u.some((u) => Math.abs(u) > 6));
  }

  moved() {
    return this.wt.some((w) => Math.abs(w) > 1);
  }

  flatten() {
    this.w.fill(0);
    this.wt.fill(0);
    for (const b of this.bars) { b.u.fill(0); b.v.fill(0); }
  }

  // jump straight to the corrected picture (reduced motion)
  settle() {
    for (const b of this.bars) {
      for (let j = 0; j < this.cols; j++) b.u[j] = this.follow ? this.w[j] : 0;
      b.v.fill(0);
    }
  }

  // a new shape for the line to take
  moveWorld(phase: number, size: number, waves: number, at: number) {
    for (let j = 0; j < this.cols; j++) {
      this.wt[j] = size * Math.sin((Math.PI * 2 * waves * j * STEP) / this.width + phase);
    }
    if (at) this.w.set(this.wt);
    this.sense();
  }

  nextPhase() {
    return (this.phase += Math.PI * (0.6 + Math.random() * 0.8));
  }

  // sense first, then correct
  sense() {
    this.hitAt.fill(performance.now() / 1000);
  }
}

export function createFields(specs: FieldSpec[], { intro = false } = {}) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const born = performance.now();
  const units = specs.map((spec) => new Unit(spec));
  let frame = 0;
  let last = 0;
  let drag: { x: number; y: number; moved: boolean; id: number } | null = null;
  let hover: { x: number; y: number } | null = null;
  let path: Path | null = null; // the "Disturb" button's ghost finger
  let snapTimer = 0;

  const introAt = (ms: number) => {
    if (!intro || reduced.matches) return 1;
    const t = clamp((ms - born - 350) / 900, 0, 1);
    return 1 - (1 - t) ** 3;
  };

  const push = (x: number, y: number, strength: number) => units.forEach((f) => f.push(x, y, strength));

  // Fill in the points between two pointer positions so a fast drag leaves no gaps.
  function stroke(x0: number, y0: number, x1: number, y1: number, strength: number) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / STEP));
    for (let i = 1; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const y = y0 + ((y1 - y0) * i) / n;
      units.forEach((f) => f.push(x, y, strength, (y1 - y0) / n));
    }
  }

  function tick(ms: number) {
    frame = 0;
    const dt = Math.min((ms - last) / 1000, 1 / 30);
    last = ms;
    if (path) {
      const k = clamp((ms - path.start) / 450, 0, 1);
      const x = path.x0 + (path.x1 - path.x0) * k;
      const y = path.y0 + (path.y1 - path.y0) * k + Math.sin(k * Math.PI * 3) * 36;
      stroke(path.x, path.y, x, y, 7);
      path.x = x; path.y = y;
      if (k === 1) path = null;
    }
    const at = introAt(ms);
    let moving = false;
    for (const f of units) {
      if (!reduced.matches) {
        for (let i = 0; i < 2; i++) moving = f.step(dt / 2, ms / 1000) || moving;
      }
      f.draw(at);
    }
    if (moving || path || at < 1) wake(); // otherwise sleep: nothing on screen is changing
  }

  function wake() {
    if (frame) return;
    if (!last || performance.now() - last > 100) last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  // Reduced motion: two still pictures (bent, then corrected), no travel between them.
  function release() {
    if (!reduced.matches) return;
    window.clearTimeout(snapTimer);
    snapTimer = window.setTimeout(() => {
      if (drag) return;
      units.forEach((f) => f.feedback && f.settle());
      wake();
    }, 700);
  }

  for (const { canvas } of units) {
    const at = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const p = at(e);
      drag = { ...p, moved: false, id: e.pointerId };
      window.clearTimeout(snapTimer);
      canvas.setPointerCapture(e.pointerId);
      // a finger may only be starting a scroll, so touch waits for movement or a clean lift
      if (e.pointerType !== 'touch') { push(p.x, p.y, 22); wake(); }
    });

    canvas.addEventListener('pointermove', (e) => {
      const p = at(e);
      if (drag && drag.id === e.pointerId) {
        stroke(drag.x, drag.y, p.x, p.y, 8);
        drag.x = p.x; drag.y = p.y; drag.moved = true;
        wake();
      } else if (e.pointerType === 'mouse' && !reduced.matches && units.every((f) => f.feedback)) {
        // hovering only nudges a field that will put itself right
        if (hover) { stroke(hover.x, hover.y, p.x, p.y, 1.5); wake(); }
        hover = p;
      }
    });

    canvas.addEventListener('pointerup', (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      if (e.pointerType === 'touch' && !drag.moved) push(drag.x, drag.y, 26);
      drag = null;
      wake();
      release();
    });
    canvas.addEventListener('pointercancel', () => { drag = null; release(); });
    canvas.addEventListener('pointerleave', () => { hover = null; });
  }

  // Repaint when the theme changes; the colours come from the page's own variables.
  const repaint = () => { units.forEach((f) => f.colors()); wake(); };
  new MutationObserver(repaint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-contrast'] });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', repaint);

  specs.forEach(({ stage }, i) => {
    let builtFor = Math.round(units[i].width);
    new ResizeObserver(() => {
      const w = Math.round(stage.getBoundingClientRect().width);
      if (w === builtFor || !w) return;
      builtFor = w;
      units[i].build();
      units[i].draw(introAt(performance.now()));
      wake();
    }).observe(stage);
  });

  units.forEach((f) => f.draw(introAt(performance.now())));
  wake();
  // redraw once the label's typeface has arrived
  document.fonts?.ready.then(wake);

  return {
    disturb() {
      const { width, height } = units[0];
      const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
      const to = {
        x0: rand(0.05, 0.3) * width, y0: rand(0.2, 0.8) * height,
        x1: rand(0.7, 0.95) * width, y1: rand(0.2, 0.8) * height,
      };
      if (reduced.matches) {
        stroke(to.x0, to.y0, to.x1, to.y1, 7);
        release();
      } else {
        path = { ...to, start: performance.now(), x: to.x0, y: to.y0 };
      }
      wake();
    },
    setLayer(feedback: boolean, follow: boolean) {
      for (const f of units) {
        f.feedback = feedback;
        f.follow = follow;
        if (feedback) {
          f.sense();
          if (reduced.matches) f.settle();
        }
      }
      wake();
    },
    changeWorld() {
      const phase = units[0].nextPhase();
      const size = 24 + Math.random() * 10;
      const waves = 0.8 + Math.random() * 0.7;
      units.forEach((f) => f.moveWorld(phase, size, waves, reduced.matches ? 1 : 0));
      release();
      wake();
    },
    bent: () => units[0].bent(),
    moved: () => units[0].moved(),
    reset() {
      path = null;
      units.forEach((f) => f.flatten());
      wake();
    },
  };
}
