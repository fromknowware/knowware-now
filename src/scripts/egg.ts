// The way in to the easter egg. This stays tiny: the room itself is only fetched when someone finds it.
import { PIECES, HEADER, HINT } from '../lib/ascii.mjs';

const piece = PIECES[Math.floor(Math.random() * PIECES.length)];
console.log(`%c${HEADER}\n\n${piece.art}\n\n  ${HINT}`, 'font-family: ui-monospace, Menlo, monospace; line-height: 1.2');

const WORD = 'thirdbody';
const KONAMI = 'arrowup arrowup arrowdown arrowdown arrowleft arrowright arrowleft arrowright b a';
let typed = '';
let keys: string[] = [];
let busy = false;

async function enter() {
  if (busy) return;
  busy = true;
  typed = '';
  keys = [];
  try {
    const { openRoom } = await import('./egg-room');
    await openRoom();
  } finally {
    busy = false;
  }
}

document.addEventListener('keydown', (e) => {
  // Never listen while someone is filling in a form, or using a shortcut.
  if (busy || e.metaKey || e.ctrlKey || e.altKey) return;
  if ((e.target as Element).closest?.('input, textarea, select, [contenteditable]')) return;
  const key = e.key.toLowerCase();
  if (/^[a-z]$/.test(key)) typed = (typed + key).slice(-WORD.length);
  keys = [...keys, key].slice(-10);
  if (typed === WORD || keys.join(' ') === KONAMI) enter();
});

// Phones have no keyboard: five quick taps on "knowware.systems" in the footer.
let taps: number[] = [];
document.querySelector('[data-egg]')?.addEventListener('click', () => {
  const now = Date.now();
  taps = [...taps.filter((t) => now - t < 2500), now];
  if (taps.length === 5) { taps = []; enter(); }
});
