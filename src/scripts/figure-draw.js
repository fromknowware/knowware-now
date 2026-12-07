// VENDORED by scripts/sync-figures.mjs from the manuscript repo (_meta/tools/figures/assemble.mjs @ figures/polished-renderer). Do not edit here;
// change it in the manuscript and re-run the sync. Pure: model in, SVG string out; no fonts, no measuring.
// Pure assembler: model -> SVG string. No fonts, no measuring, no dependencies, so the website can vendor this file as is.
// Themes:
//   mono   the book. Pure greys. Nothing relies on colour: category is shape and fill, polarity is the badge, loop type is the pill.
//   color  full colour on white (preview, colour PDF)
//   site   transparent; light by default, dark under prefers-color-scheme
//   dark   full colour on near-black (preview)
export const PAL = {
  light: { ink: '#14142B', sub: '#5A5F73', driver: '#1F4E9E', mediator: '#5B3FA0', outcome: '#C9540F', feedback: '#1B7A4B', latent: '#6B7080', pos: '#1B7A4B', neg: '#B3261E', conf: '#6B7080', loopR: '#1B7A4B', loopB: '#B3261E', bg: '#FFFFFF' },
  dark: { ink: '#ECECF2', sub: '#A7ABBB', driver: '#8DB4FF', mediator: '#BFA9FF', outcome: '#FF9D5C', feedback: '#62D494', latent: '#9AA0AE', pos: '#62D494', neg: '#FF8A80', conf: '#9AA0AE', loopR: '#62D494', loopB: '#FF8A80', bg: '#0E0E16' },
  mono: { ink: '#111111', sub: '#555555', driver: '#111111', mediator: '#111111', outcome: '#111111', feedback: '#111111', latent: '#555555', pos: '#111111', neg: '#111111', conf: '#666666', loopR: '#111111', loopB: '#111111', bg: '#FFFFFF' },
};
const CATS = ['driver', 'mediator', 'outcome', 'feedback', 'latent'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const vars = (p) => `--cf-ink:${p.ink};--cf-sub:${p.sub};` + CATS.map((c) => `--cf-${c}:${p[c]}`).join(';') + `;--cf-pos:${p.pos};--cf-neg:${p.neg};--cf-conf:${p.conf};--cf-loopR:${p.loopR};--cf-loopB:${p.loopB}`;

// Styles reference only custom properties, so one markup serves every theme.
export const CSS = `
.cf-n{fill:color-mix(in srgb,var(--c) 9%,transparent);stroke:var(--c);stroke-width:2}
.cf-n.cf-lat{fill:color-mix(in srgb,var(--c) 6%,transparent);stroke-width:1.6;stroke-dasharray:5 4}
.cf-in{display:none;fill:none;stroke:var(--c);stroke-width:1}
.cf-t{fill:var(--cf-ink)}.cf-tag{fill:var(--cf-sub)}
.cf-e{fill:none;stroke:var(--k);stroke-width:1.9;stroke-linecap:round}.cf-h{fill:var(--k)}
.cf-e.cf-conf{stroke-width:1.5;stroke-dasharray:3 4}
.cf-b{fill:var(--cf-bgs,#fff);stroke:var(--k);stroke-width:1.5}.cf-bs{fill:none;stroke:var(--k);stroke-width:1.8;stroke-linecap:round}
.cf-tick{fill:none;stroke:var(--k);stroke-width:1.6;stroke-linecap:round}
.cf-lp{fill:color-mix(in srgb,var(--k) 12%,transparent);stroke:var(--k);stroke-width:1.5}.cf-lt{fill:var(--k)}
`;
const K = { pos: 'var(--cf-pos)', neg: 'var(--cf-neg)', conf: 'var(--cf-conf)' };
export const isReinforcing = (l) => l.type === 'reinforcing' || /^R/.test(l.tag);

// Badge sign path at (x,y).
export const sign = (x, y, plus) => `M${x - 3.6} ${y}H${x + 3.6}` + (plus ? `M${x} ${y - 3.6}V${y + 3.6}` : '');

// The mono theme is written as plain presentation attributes (no <style>, no custom properties, no color-mix), so the book SVG
// opens correctly in layout and illustration programs that ignore modern CSS. The other themes are driven by CSS custom properties.
const MONO_ATTR = {
  edge: (c) => (c ? 'fill="none" stroke="#666" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="3 4"' : 'fill="none" stroke="#111" stroke-width="1.9" stroke-linecap="round"'),
  head: (c) => `fill="${c ? '#666' : '#111'}"`,
  tick: 'fill="none" stroke="#111" stroke-width="1.6" stroke-linecap="round"',
  badge: (neg) => `fill="${neg ? '#111' : '#fff'}" stroke="#111" stroke-width="1.5"`,
  sign: (neg) => `fill="none" stroke="${neg ? '#fff' : '#111'}" stroke-width="1.8" stroke-linecap="round"`,
  node: (cat) => `fill="${cat === 'outcome' ? '#141414' : cat === 'feedback' ? '#D6D6D6' : '#fff'}" stroke="#111" stroke-width="2"`,
  inner: 'fill="none" stroke="#111" stroke-width="1"',
  lat: 'fill="#fff" stroke="#555" stroke-width="1.6" stroke-dasharray="5 4"',
  text: (cat) => `fill="${cat === 'outcome' ? '#fff' : '#111'}"`,
  tag: 'fill="#555"',
  pill: (R) => `fill="${R ? '#fff' : '#111'}" stroke="#111" stroke-width="1.5"`,
  pillText: (R) => `fill="${R ? '#111' : '#fff'}"`,
  rule: 'fill="none" stroke="#666" stroke-opacity=".45" stroke-width="1"',
};
export const ma = (mono, k, ...a) => { if (!mono) return ''; const v = MONO_ATTR[k]; return ' ' + (typeof v === 'function' ? v(...a) : v); };

export function body(m, { live = false, mono = false } = {}) {
  let s = '';
  m.edges.forEach((e) => {
    const conf = e.kind === 'conf', cls = conf ? 'cf-e cf-conf' : 'cf-e', neg = e.kind === 'neg';
    s += `<g class="cf-edge" data-i="${e.i}" data-from="${esc(e.from)}" data-to="${esc(e.to)}"${mono ? '' : ` style="--k:${K[e.kind]}"`}>`;
    s += `<path class="${cls}" d="${e.segA}"${ma(mono, 'edge', conf)}/>`;
    if (e.segB) s += `<path class="${cls}" d="${e.segB}"${ma(mono, 'edge', conf)}/>`;
    s += `<path class="cf-h" d="${e.head}"${ma(mono, 'head', conf)}/>`;
    if (e.ticks) s += `<path class="cf-tick" d="${e.ticks}"${ma(mono, 'tick')}/>`;
    if (e.badge) { const [x, y] = e.badge; s += `<circle class="cf-b${neg ? ' cf-bneg' : ''}" cx="${x}" cy="${y}" r="8.5"${ma(mono, 'badge', neg)}/><path class="cf-bs" d="${sign(x, y, e.kind === 'pos')}"${ma(mono, 'sign', neg)}/>`; }
    if (live) s += `<path class="cf-pulse" d="${e.pulse}" fill="none"/>`;
    s += `</g>`;
  });
  m.nodes.forEach((n) => {
    s += `<g class="cf-node" data-id="${esc(n.id)}" data-cat="${n.category}"${mono ? '' : ` style="--c:var(--cf-${n.category})"`}>`;
    if (n.latent) s += `<ellipse class="cf-n cf-lat" cx="${n.x}" cy="${n.y}" rx="${n.rx}" ry="${n.ry}"${ma(mono, 'lat')}/><path class="cf-t" d="${n.text}"${ma(mono, 'text', n.category)}/><path class="cf-tag" d="${n.tag}"${ma(mono, 'tag')}/>`;
    else s += `<circle class="cf-n" cx="${n.x}" cy="${n.y}" r="${n.r}"${ma(mono, 'node', n.category)}/>${n.category === 'mediator' ? `<circle class="cf-in" cx="${n.x}" cy="${n.y}" r="${n.r - 5}"${ma(mono, 'inner')}/>` : ''}<path class="cf-t" d="${n.text}"${ma(mono, 'text', n.category)}/>`;
    s += `</g>`;
  });
  m.loops.forEach((l) => {
    const R = isReinforcing(l), w = 15 + l.tag.length * 5;
    s += `<g class="cf-loop ${R ? 'cf-R' : 'cf-B'}"${mono ? '' : ` style="--k:${R ? 'var(--cf-loopR)' : 'var(--cf-loopB)'}"`}><rect class="cf-lp" x="${l.x - w / 2}" y="${l.y - 10}" width="${w}" height="20" rx="10"${ma(mono, 'pill', R)}/><path class="cf-lt" d="${l.text}"${ma(mono, 'pillText', R)}/></g>`;
  });
  return s;
}

// opts.key: { h, markup } from buildKey() — a strip of the symbols this figure uses, drawn under it.
export function svg(m, { theme = 'mono', title = '', desc = '', key = null } = {}) {
  const mono = theme === 'mono';
  let style = CSS, root = '', cls = 'cf', bg = '';
  if (mono) bg = '#fff';
  else if (theme === 'color') { root = ` style="${vars(PAL.light)};--cf-bgs:#fff"`; bg = '#fff'; }
  else if (theme === 'dark') { root = ` style="${vars(PAL.dark)};--cf-bgs:${PAL.dark.bg}"`; bg = PAL.dark.bg; }
  else style += `svg.cf{${vars(PAL.light)};--cf-bgs:#fff}@media (prefers-color-scheme:dark){svg.cf{${vars(PAL.dark)};--cf-bgs:${PAL.dark.bg}}}`;
  const H = m.h + (key ? key.h : 0);
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="0 0 ${m.w} ${H}" width="${m.w}" height="${H}" role="img" aria-label="${esc(title)}"${root}>` +
    (title ? `<title>${esc(title)}</title>` : '') + (desc ? `<desc>${esc(desc)}</desc>` : '') +
    (mono ? '' : `<style>${style.replace(/\s*\n\s*/g, '')}</style>`) +
    (bg ? `<rect width="${m.w}" height="${H}" fill="${bg}"/>` : '') + body(m, { mono }) +
    (key ? `<g transform="translate(0 ${m.h})">${key.markup}</g>` : '') + `</svg>`;
}
