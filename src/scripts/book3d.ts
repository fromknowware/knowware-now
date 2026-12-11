// Wires each [data-book3d] figure. The cover image is the poster and the fallback; three.js is fetched only
// when the figure nears the viewport, and never on Save-Data or without WebGL.
import type { BookHandle, View } from './book3d-scene';

function webglOk() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

function mount(fig: HTMLElement) {
  const stage = fig.querySelector<HTMLElement>('[data-stage]');
  const ctrl = fig.querySelector<HTMLElement>('[data-ctrl]');
  if (!stage || !ctrl) return;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saveData || !webglOk()) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let book: BookHandle | null = null;
  let started = false;

  const btn = (act: string) => ctrl.querySelector<HTMLButtonElement>(`[data-act="${act}"]`)!;

  async function start() {
    if (started) return;
    started = true;
    fig.dataset.state = 'loading';
    try {
      const { createBook } = await import('./book3d-scene');
      book = await createBook(stage!, {
        wrapUrl: fig.dataset.wrap || '/assets/00-slatted-interviews.png?v=2',
        reducedMotion: reduce.matches,
        onReady: () => { fig.dataset.state = 'live'; },
        onChange: (s) => {
          btn('open').setAttribute('aria-pressed', String(s.open));
          btn('open').textContent = s.open ? 'Close' : 'Open';
          btn('fan').setAttribute('aria-pressed', String(s.fan));
          for (const v of ['front', 'spine', 'back'] as View[]) {
            btn(v).setAttribute('aria-pressed', String(!s.open && s.view === v));
          }
          const live = fig.querySelector('[data-live]');
          if (live) live.textContent = s.fan ? 'Pages fanned.' : s.open ? 'Book open at the contents.' : `Showing the ${s.view}.`;
        },
      });
      book.setPaused(root.classList.contains('kw-motion-paused'));
      new MutationObserver(() => book?.setPaused(root.classList.contains('kw-motion-paused')))
        .observe(root, { attributes: true, attributeFilter: ['class'] });
      ctrl.hidden = false;
      wire();
    } catch (e) {
      fig.dataset.state = 'poster';
      console.warn('[book3d] staying on the cover image:', e);
    }
  }

  let isOpen = false;
  function wire() {
    const b = book!;
    ctrl!.addEventListener('click', (e) => {
      const act = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-act]')?.dataset.act;
      if (!act) return;
      if (act === 'open') { isOpen = !isOpen; b.set({ open: isOpen }); }
      else if (act === 'fan') { const on = btn('fan').getAttribute('aria-pressed') !== 'true'; isOpen = on || isOpen; b.set(on ? { fan: true } : { fan: false }); }
      else { isOpen = false; b.set({ view: act as View }); }
    });

    // Drag to turn; a tap without movement opens or closes.
    let down: { x: number; y: number; moved: boolean; id: number } | null = null;
    stage!.addEventListener('pointerdown', (e) => {
      down = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
      stage!.setPointerCapture(e.pointerId);
    });
    stage!.addEventListener('pointermove', (e) => {
      if (!down || e.pointerId !== down.id) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!down.moved && Math.hypot(dx, dy) < 6) return;
      down.moved = true;
      b.nudge(dx * 0.012, dy * 0.006);
      down.x = e.clientX; down.y = e.clientY;
    });
    const up = (e: PointerEvent) => {
      if (!down || e.pointerId !== down.id) return;
      if (!down.moved && e.type === 'pointerup') { isOpen = !isOpen; b.set({ open: isOpen }); }
      down = null;
    };
    stage!.addEventListener('pointerup', up);
    stage!.addEventListener('pointercancel', up);

    // Keyboard: arrows turn, Enter or Space opens.
    stage!.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'ArrowLeft') b.nudge(-0.25, 0);
      else if (k === 'ArrowRight') b.nudge(0.25, 0);
      else if (k === 'ArrowUp') b.nudge(0, -0.12);
      else if (k === 'ArrowDown') b.nudge(0, 0.12);
      else if (k === 'Enter' || k === ' ') { isOpen = !isOpen; b.set({ open: isOpen }); }
      else return;
      e.preventDefault();
    });

    new IntersectionObserver(([en]) => b.setVisible(en.isIntersecting)).observe(fig);
  }

  const io = new IntersectionObserver((entries) => {
    if (entries.some((en) => en.isIntersecting)) { io.disconnect(); start(); }
  }, { rootMargin: '200px 0px' });
  io.observe(fig);
}

document.querySelectorAll<HTMLElement>('[data-book3d]').forEach(mount);
