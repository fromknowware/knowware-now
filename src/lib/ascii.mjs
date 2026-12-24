// ASCII headers for knowware.systems. Plain ASCII only, so they look the same in view-source,
// in the dev tools console and in any terminal. Used at build time (the comment at the top of
// every page) and in the browser (console greeting, easter egg).
//
// One rule: nothing here may contain "-->", which would end the HTML comment. Use "==>" for arrows.

// Five-row "oldskool" letters: thin lines from _ / \ and |, after the Amiga-era text artists.
const glyph = ({ raw: [drawing] }) => {
  const rows = drawing.split('\n').slice(1, -1);
  const width = Math.max(...rows.map((r) => r.trimEnd().length));
  return rows.map((r) => r.trimEnd().padEnd(width));
};

export const GLYPHS = {
  A: glyph`
    ____
   /    \
  /  /\  \
 /   __   \
/___/  \___\
`,
  B: glyph`
 ______
|   _  \
|  |_) /
|   _  \
|______/
`,
  C: glyph`
  ______
 /  ____|
|  |
|  |____
 \______|
`,
  D: glyph`
 ______
|   _  \
|  | \  |
|  |_/  |
|______/
`,
  E: glyph`
 _______
|   ____|
|   __|
|   |___
|_______|
`,
  F: glyph`
 _______
|   ____|
|   __|
|   |
|___|
`,
  G: glyph`
  ______
 /  ____|
|  |  __
|  |__| |
 \______|
`,
  H: glyph`
 __    __
|  |  |  |
|  |__|  |
|   __   |
|__|  |__|
`,
  I: glyph`
 ___
|   |
|   |
|   |
|___|
`,
  K: glyph`
 ___  ___
|   |/  /
|      <
|   |\  \
|___| \__\
`,
  L: glyph`
 ___
|   |
|   |
|   |___
|_______|
`,
  M: glyph`
 __     __
|  \   /  |
|   \_/   |
|  |\_/|  |
|__|   |__|
`,
  N: glyph`
 __    ___
|  \  |   |
|   \ |   |
|    \|   |
|___|\____|
`,
  O: glyph`
  ______
 /  __  \
|  /  \  |
|  \__/  |
 \______/
`,
  P: glyph`
 ______
|   _  \
|  |_)  )
|   ___/
|___|
`,
  R: glyph`
 ______
|   __ \
|  |__) )
|      <
|___|\__\
`,
  S: glyph`
  ______
 /   ___|
 \___  \
 ___)   |
|______/
`,
  T: glyph`
 _______
|__   __|
  |   |
  |   |
  |___|
`,
  U: glyph`
 ___   ___
|   | |   |
|   | |   |
|   \_/   |
 \_______/
`,
  V: glyph`
____    ____
\   \  /   /
 \   \/   /
  \      /
   \____/
`,
  W: glyph`
 ___      ___
|   |    |   |
|   | /\ |   |
|   |/  \|   |
|_____/\_____|
`,
  Y: glyph`
___   ___
\  \ /  /
 \  V  /
  |   |
  |___|
`,
  0: glyph`
  ______
 /  __  \
|  /  \  |
|  \__/  |
 \______/
`,
  1: glyph`
  __
 /  |
/_  |
 |  |
 |__|
`,
  4: glyph`
    ___
   /   |
  / /| |
 /___  _|
     |_|
`,
  8: glyph`
  _____
 /  _  \
 >  _  <
|  (_)  |
 \_____/
`,
  ' ': Array(5).fill('   '),
};

const WIDTH = 64;
// Names too long for one line are stacked, the second row stepping to the right.
const STACKED = {
  KNOWWARE: ['KNOW', 'WARE'], MANUSCRIPT: ['MANU', 'SCRIPT'], CONTRIBUTE: ['CONTR', 'IBUTE'], STORIES: ['STOR', 'IES'],
};

const letters = (word) => {
  const found = [...word].map((c) => GLYPHS[c]).filter(Boolean);
  return [0, 1, 2, 3, 4].map((row) => found.map((g) => g[row]).join(' '));
};

// Writes characters down or along a grid without ever leaving it.
const put = (grid, row, col, ch) => { if (col >= 0 && col < WIDTH) grid[row][col] = ch; };

/** A name in oldskool letters, with its ground line and rails. Characters with no glyph are left out. */
export function block(name) {
  const upper = name.toUpperCase();
  const [first, second] = STACKED[upper] ?? [upper];
  const top = letters(first);
  const bottom = second ? letters(second) : null;
  const indent = Math.max(0, Math.min(2, WIDTH - top[0].length));
  const end = indent + top[0].length;
  const inkEnd = indent + top[4].trimEnd().length;
  const offset = bottom ? Math.max(0, Math.min(13, WIDTH - 1 - bottom[0].length)) : 0;
  const rail = bottom ? offset + bottom[0].length : end + 1;
  const grid = Array.from({ length: bottom ? 10 : 5 }, () => Array(WIDTH).fill(' '));
  const write = (row, col, text) => [...text].forEach((ch, i) => { if (ch !== ' ') put(grid, row, col + i, ch); });

  top.forEach((line, row) => write(row, indent, line));
  for (let col = 0; col < indent; col++) put(grid, 4, col, '_');
  for (let col = inkEnd; col <= Math.min(rail + 3, WIDTH - 1); col++) put(grid, 4, col, '_');
  if (rail > end) [...'.:|||'].forEach((ch, row) => put(grid, row, rail, ch));

  if (bottom) {
    bottom.forEach((line, row) => write(row + 5, offset, line));
    for (let col = 0; col < offset; col++) put(grid, 9, col, '_');
    put(grid, 9, offset + bottom[4].trimEnd().length, '_');
    // The first letter's stem runs on down and locks the two rows together.
    if (offset > indent) [...'|||:.'].forEach((ch, i) => put(grid, i + 5, indent, ch));
  }
  return grid.map((row) => row.join('').trimEnd()).join('\n');
}

const art = (strings) => strings.raw[0].replace(/^\n+|\n+$/g, '');
const centre = (text) => ' '.repeat(Math.max(0, Math.floor((WIDTH - text.length) / 2))) + text;

export const HEADER = '.:: SYSTEMS OF INTELLIGENCE ::.';
const BANNER = centre(`-- ${HEADER} --`);

export const WORDMARK = `${block('KNOWWARE')}\n\n${BANNER}`;

export const PIECES = [
  { id: 'element', title: 'Knowware as an element in the periodic table', art: art`
           ______________________________
          /                              \
         |  81                        09  |
         |     ___  ___  ___      ___     |
         |    |   |/  / |   |    |   |    |
         |    |      <  |   | /\ |   |    |
         |    |   |\  \ |   |/  \|   |    |
         |    |___| \__\|_____/\_____|    |
         |                                |
         |            Knowware            |
         |           81 voices            |
  ________\______________________________/________` },
  { id: 'third-body', title: 'Hardware and software joined by a third body', art: art`
    ______________                      ______________
   /              \                    /              \
  /    HARDWARE    \                  /    SOFTWARE    \
  \                /                  \                /
   \______________/__                __\______________/
                     \__    ____    __/
                        \__/    \__/
                        /  THIRD   \
                        \   BODY   /
                         \________/` },
  { id: 'loop', title: 'A feedback loop: sense, compare, act, world', art: art`
      _________           _________           _________
     /         \         /         \         /         \
    |   SENSE   | ====> |  COMPARE  | ====> |    ACT    |
     \_________/         \_________/         \_________/
          ^                                       |
          |               _________               |
          |              /         \              |
          '------------ |   WORLD   | <-----------'
                         \_________/` },
  { id: 'book', title: 'The book', art: art`
               _______________________
              /                      /|
             /______________________/ |
             |                      | |
             |  KNOWWARE            | |
             |  Systems of          | |
             |  Intelligence        | |
             |                      | |
             |       Khayyam Wakil  | /
  ___________|______________________|/____________` },
  { id: 'emergence', title: 'C of A, B and context gives emergence', art: art`
      ___
     / A \______
     \___/      \______
                       \______
                              >=====>   E M E R G E N C E
      ___               ______/
     / B \       ______/
     \___/______/

        C(A, B, Context) => Emergence` },
  { id: 'letter', title: 'Write us a letter', art: art`
       ________________________________
      |\                              /|
      |  \                          /  |
      |    \______________________/    |
      |                                |
      |     hello@knowware.systems     |
  ____|________________________________|____
        An email is also a letter.` },
  { id: 'stamp', title: 'Edition stamp', art: art`
      ________________________________________
     /                                        \
    |  FIELD GUIDE  .  EDITION 01  .  MMXXVI   |
    |  MACHINE-COORDINATED.                    |
    |  HUMAN-OPERATED.                         |
  ___\________________________________________/___` },
];

export const MOTTO = 'This book is not about Knowware. This book IS Knowware.';
export const HINT = 'psst: type  knowware';

const SECTIONS = [
  ['/the-81', 'THE 81'], ['/read', 'MANUSCRIPT'], ['/contribute', 'CONTRIBUTE'], ['/method', 'METHOD'],
  ['/stories', 'STORIES'], ['/agents', 'AGENTS'], ['/404', '404'],
];

/** The block-letter name for a page. */
export function sectionFor(path) {
  const hit = SECTIONS.find(([href]) => path === href || path.startsWith(`${href}/`));
  return hit ? hit[1] : 'KNOWWARE';
}

// The same page always gets the same picture; neighbouring pages usually differ.
const hash = (s) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

/** The HTML comment at the top of a page's source. */
export function sourceComment(path) {
  const clean = path.replace(/\/+$/, '') || '/';
  const piece = PIECES[hash(clean) % PIECES.length];
  return `<!--\n\n${block(sectionFor(clean))}\n\n${BANNER}\n\n${piece.art}\n\n  ${MOTTO}\n  ${HINT}\n\n-->`;
}
