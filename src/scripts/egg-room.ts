// The easter egg: a dark terminal that types out the ASCII headers one by one and ends with
// two bodies circling until a third appears between them.
import { WORDMARK, PIECES, MOTTO } from '../lib/ascii.mjs';

const W = 45;
const H = 15;

/** One frame of the finale. `turn` counts revolutions from zero. */
function orbit(turn: number) {
  const grid = Array.from({ length: H }, () => Array(W).fill(' '));
  const put = (x: number, y: number, s: string) => [...s].forEach((c, i) => {
    const col = Math.round(x) + i;
    const row = Math.round(y);
    if (row >= 0 && row < H && col >= 0 && col < W) grid[row][col] = c;
  });
  const cx = (W - 1) / 2;
  const cy = (H - 1) / 2;
  const at = (a: number) => [cx + Math.cos(a) * 17, cy + Math.sin(a) * 5.5];
  const angle = turn * Math.PI * 2;
  for (const [offset, mark] of [[0, '(HW)'], [Math.PI, '(SW)']] as const) {
    for (let k = 9; k > 0; k--) { const [x, y] = at(angle + offset - k * 0.16); put(x, y, '.'); }
    const [x, y] = at(angle + offset);
    put(x - 1.5, y, mark);
  }
  // The third body gathers in the middle once the other two have been round each other.
  if (turn > 1.6) put(cx - 1, cy, ' @ ');
  else if (turn > 1.1) put(cx, cy, '*');
  else if (turn > 0.7) put(cx, cy, '.');
  if (turn > 2.2) put(cx - 5, cy + 2, 'THIRD BODY');
  return grid.map((r) => r.join('').replace(/\s+$/, '')).join('\n');
}

const FINALE_WORDS = `C(A, B, Context) => Emergence\n\n${MOTTO}`;

export function openRoom() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const before = document.activeElement as HTMLElement | null;
  const frames = [
    { title: 'Knowware: Systems of Intelligence', art: WORDMARK },
    ...PIECES,
    { title: 'Hardware and software circle each other until a third body appears', art: '' },
  ];

  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, css: string, text = '') => {
    const node = document.createElement(tag);
    node.style.cssText = css;
    node.textContent = text;
    return node;
  };
  const mono = "font-family:'JetBrains Mono',ui-monospace,Menlo,monospace";
  const dialog = el('dialog', `position:fixed;inset:0;width:100%;height:100%;max-width:100%;max-height:100%;margin:0;border:0;padding:16px;background:#111110;color:#EDEEE4;${mono}`);
  const stage = el('div', 'height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;overflow:hidden;cursor:pointer');
  const pre = el('pre', `margin:0;${mono};font-size:clamp(7px,2.3vw,16px);line-height:1.2;white-space:pre;text-align:left`);
  const caption = el('p', 'margin:0;text-align:center;font-size:13px;line-height:1.7;white-space:pre-wrap;color:#b9bab1;max-width:60ch');
  const bar = el('div', 'position:absolute;top:12px;right:12px;display:flex;gap:8px');
  const button = `min-height:44px;padding:0 14px;background:none;color:#EDEEE4;border:1px solid #66675f;cursor:pointer;${mono};font-size:12px`;
  const next = el('button', button, 'next');
  const close = el('button', button, 'close [esc]');
  pre.setAttribute('role', 'img');
  caption.setAttribute('aria-live', 'polite');
  dialog.setAttribute('aria-label', 'Easter egg: the third body');
  bar.append(next, close);
  stage.append(pre, caption);
  dialog.append(bar, stage);
  document.body.append(dialog);

  let timer = 0;
  let index = 0;

  function show(i: number) {
    clearTimeout(timer);
    index = i % frames.length;
    const frame = frames[index];
    const last = index === frames.length - 1;
    pre.setAttribute('aria-label', frame.title);
    caption.textContent = last ? FINALE_WORDS : '';
    next.textContent = last ? 'again' : 'next';
    if (last) {
      let turn = reduced ? 2.375 : 0;
      const spin = () => {
        pre.textContent = orbit(turn);
        if (!reduced) { turn += 0.0125; timer = window.setTimeout(spin, 50); }
      };
      spin();
      return;
    }
    const lines = frame.art.split('\n');
    const widest = Math.max(...lines.map((l) => l.length));
    let shown = reduced ? lines.length : 0;
    const type = () => {
      // Lines not yet typed are held open as blanks, so the picture doesn't jump about.
      pre.textContent = lines.map((l, n) => (n < shown ? l : '').padEnd(widest)).join('\n');
      if (shown++ < lines.length) timer = window.setTimeout(type, 55);
      else if (!reduced) timer = window.setTimeout(() => show(index + 1), 1800);
    };
    type();
  }

  return new Promise<void>((resolve) => {
    stage.addEventListener('click', () => show(index + 1));
    next.addEventListener('click', () => show(index + 1));
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') show(index + 1);
      // Keep Escape to the dialog, so it doesn't also act on the page behind.
      if (e.key === 'Escape') e.stopPropagation();
    });
    dialog.addEventListener('close', () => {
      clearTimeout(timer);
      dialog.remove();
      before?.focus?.();
      resolve();
    });
    dialog.showModal();
    next.focus();
    show(0);
  });
}
