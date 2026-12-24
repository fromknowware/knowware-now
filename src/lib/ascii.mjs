// ASCII headers for knowware.systems. Plain ASCII only, so they look the same in view-source,
// in the dev tools console and in any terminal. Used at build time (the comment at the top of
// every page) and in the browser (console greeting, easter egg).
//
// One rule: nothing here may contain "-->", which would end the HTML comment. Use "==>" for arrows.

// Five-row block letters. Each glyph is its rows joined by "/".
const GLYPHS = {
  A: ' ### /#   #/#####/#   #/#   #', B: '#### /#   #/#### /#   #/#### ', C: ' ####/#    /#    /#    / ####',
  D: '#### /#   #/#   #/#   #/#### ', E: '#####/#    /#### /#    /#####', F: '#####/#    /#### /#    /#    ',
  G: ' ####/#    /#  ##/#   #/ ####', H: '#   #/#   #/#####/#   #/#   #', I: '###/ # / # / # /###',
  K: '#   #/#  # /###  /#  # /#   #', L: '#    /#    /#    /#    /#####', M: '#   #/## ##/# # #/#   #/#   #',
  N: '#   #/##  #/# # #/#  ##/#   #', O: ' ### /#   #/#   #/#   #/ ### ', P: '#### /#   #/#### /#    /#    ',
  R: '#### /#   #/#### /#  # /#   #', S: ' ####/#    / ### /    #/#### ', T: '#####/  #  /  #  /  #  /  #  ',
  U: '#   #/#   #/#   #/#   #/ ### ', V: '#   #/#   #/#   #/ # # /  #  ', W: '#   #/#   #/# # #/## ##/#   #',
  Y: '#   #/ # # /  #  /  #  /  #  ',
  0: ' ### /#  ##/# # #/##  #/ ### ', 1: ' # /## / # / # /###', 4: '#  # /#  # /#####/   # /   # ',
  8: ' ### /#   #/ ### /#   #/ ### ', ' ': '  /  /  /  /  ',
};

/** A word in block letters. Characters with no glyph are left out. */
export function block(word) {
  const letters = [...word.toUpperCase()].map((c) => GLYPHS[c]).filter(Boolean).map((g) => g.split('/'));
  return [0, 1, 2, 3, 4].map((row) => letters.map((l) => l[row]).join(' ').trimEnd()).join('\n');
}

const art = (strings) => strings.raw[0].replace(/^\n+|\n+$/g, '');

export const HEADER = '.:: SYSTEMS OF INTELLIGENCE ::.';

export const WORDMARK = `${block('KNOWWARE')}\n\n        ${HEADER}`;

export const PIECES = [
  { id: 'element', title: 'Knowware as an element in the periodic table', art: art`
          +------------------+
          | 81            09 |
          |                  |
          |        Kw        |
          |                  |
          |     Knowware     |
          |   81 voices      |
          +------------------+` },
  { id: 'third-body', title: 'Hardware and software joined by a third body', art: art`
      .---------.                 .---------.
     /           \               /           \
    |  HARDWARE   |             |  SOFTWARE   |
     \           /               \           /
      '---------'                 '---------'
             \                       /
              \     .---------.     /
               '===/           \==='
                  |    THIRD    |
                  |    BODY     |
                   \           /
                    '---------'` },
  { id: 'loop', title: 'A feedback loop: sense, compare, act, world', art: art`
     +---------+       +---------+       +---------+
     |  SENSE  | ====> | COMPARE | ====> |   ACT   |
     +---------+       +---------+       +---------+
          ^                                   |
          |            +---------+            |
          +----------- |  WORLD  | <----------+
                       +---------+` },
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
      |______________________|/` },
  { id: 'emergence', title: 'C of A, B and context gives emergence', art: art`
        A  o-----.
                  \
                   >=====>   E M E R G E N C E
                  /
        B  o-----'

        C(A, B, Context) => Emergence` },
  { id: 'letter', title: 'Write us a letter', art: art`
      .--------------------------------.
      | \                            / |
      |    \                      /    |
      |       '.______________.'       |
      |     hello@knowware.systems     |
      '--------------------------------'
        An email is also a letter.` },
  { id: 'stamp', title: 'Edition stamp', art: art`
      +========================================+
      |  FIELD GUIDE  .  EDITION 01  .  MMXXVI |
      |  MACHINE-COORDINATED.                  |
      |  HUMAN-OPERATED.                       |
      +========================================+` },
];

export const MOTTO = 'This book is not about Knowware. This book IS Knowware.';
export const HINT = 'psst: type  thirdbody';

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
  return `<!--\n\n  ${HEADER}\n\n${block(sectionFor(clean))}\n\n${piece.art}\n\n  ${MOTTO}\n  ${HINT}\n\n-->`;
}
