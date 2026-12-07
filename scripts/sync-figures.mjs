// Pulls the book's causal-diagram figures out of the manuscript repo and works out where each belongs in
// the current chapter text.   node scripts/sync-figures.mjs
//
// Why this exists: the manuscript repo ships SVG figures and a PLACEMENT.md per chapter. Since the 2026-10-19
// audit (manuscript PR "Audit the 58 chapter diagrams against the rewritten text") each PLACEMENT row carries a
// quoted anchor taken from the end of the paragraph the figure follows, so each figure is resolved against
// today's text, most reliable method first:
//   1. override      a hand-picked paragraph start (OVERRIDES below), only if an anchor ever stops resolving
//   2. anchor tail   the last 7 words of the quoted anchor appear in one paragraph
//   3. anchor words  >= 85% of the anchor's content words appear in one paragraph
//   4. original      the paragraph that sat at the stated line in the original text, matched forward by similarity
// A row the audit marked HELD (class c: its subject was cut from the rewritten chapter) is skipped, not forced
// in; the author decides whether it is redrawn or removed. MANUSCRIPT_REF=<branch> reads another ref.
//
// Drawing: the manuscript repo ships each figure's precomputed geometry (diagrams/model/<slug>.json: positions, link paths, outlined
// type; made by _meta/tools/render-figures.mjs) and the pure assembler that turns it into SVG. This script vendors the assembler as
// src/scripts/figure-draw.js and draws every static figure from the model, so the site, the interactive player and the book can
// never disagree about layout.
//
// Output (commit all): public/figures/<chapter>/<slug>.svg (colour on white: the no-JS fallback and the "static image" link),
// src/scripts/figure-draw.js, and src/content/figures.json. figures.json also carries each figure's graph (nodes, links, loops)
// and its slimmed model for the interactive version (src/scripts/causal-figure.js), which the loader embeds in the gated chapter
// HTML. Figures listed in HAND_EDITED stay static.
// The loader (src/loaders/manuscript.ts) inserts each figure after the paragraph that starts with `after`.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'https://raw.githubusercontent.com/fromknowware/systems-intelligence';
const REF = process.env.MANUSCRIPT_REF || 'main';
const ORIGINAL_TEXT_REF = '4fdfeb68'; // the commit the placement files were written against
const CHAPTERS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', 'X'];
const idOf = (c) => (c === 'X' ? 'x' : c);

// Paragraph starts (first words) for a figure whose anchor no longer resolves. Empty since the 2026-10-19 audit.
const OVERRIDES = {};

// Figures whose committed SVG was edited by hand (3.5 AlphaGo, simplified 2026-11-09, commit 5341fe7). Sync leaves their
// SVG alone and does not give them an interactive version, which would redraw the full graph over the author's design.
const HAND_EDITED = new Set(['03/04-alphago-three-networks']);

const STOP = new Set('the a an of to and in that is it for as with on by or be are this their its not from at which can we you they what how more than into when if but has have was were will would about also'.split(' '));
const words = (s) => (s.replace(/[*_`]/g, '').toLowerCase().replace(/’/g, "'").match(/[a-z0-9]+/g) ?? []);
// Same normalisation as the loader: markdown marks and curly quotes off, whitespace collapsed.
const stripMd = (s) => s.replace(/[*_`]/g, '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ').trim();

const get = async (url, binary = false) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return binary ? Buffer.from(await res.arrayBuffer()) : res.text();
};
const paragraphs = (text) => text.replace(/\r\n/g, '\n').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

function parseRows(md) {
  return [...md.matchAll(/^\| \*\*([\dA-Z]+\.\d+)\*\* \| `([^`]+)` \| \*\*(\d+)\*\* \| (.*?) \| (.*) \|\s*$/gm)].map((m) => ({
    label: m[1], file: m[2], slug: m[2].replace(/\.png$/, ''), line: Number(m[3]), anchor: m[4], held: /HELD \(class c\)/.test(m[5]),
    why: m[5].replace(/^\*\*HELD \(class c\)\.\*\*\s*/, '').split(/(?<=\.)\s/)[0],
  }));
}

function resolve(row, paras, originalLines) {
  const pw = paras.map(words);
  const quoted = [...row.anchor.matchAll(/"([^"]*)"/g)].map((m) => m[1]);
  const anchorText = quoted.at(-1) ?? row.anchor;
  const aw = words(anchorText);
  // 1
  if (OVERRIDES[row.label]) {
    const want = stripMd(OVERRIDES[row.label]);
    const i = paras.findIndex((p) => stripMd(p).startsWith(want));
    return i >= 0 ? { i, how: 'override' } : null;
  }
  // 2
  const n = Math.min(aw.length, 7);
  if (n >= 4) {
    const tail = aw.slice(-n).join(' ');
    const i = pw.findIndex((p) => p.join(' ').includes(tail));
    if (i >= 0) return { i, how: 'anchor tail' };
  }
  // 3
  const content = aw.filter((w) => !STOP.has(w));
  if (content.length >= 4) {
    let best = [0, -1];
    pw.forEach((p, i) => {
      const set = new Set(p);
      const s = content.filter((w) => set.has(w)).length / content.length;
      if (s > best[0]) best = [s, i];
    });
    if (best[0] >= 0.85) return { i: best[1], how: `anchor words ${best[0].toFixed(2)}` };
  }
  // 4: the paragraph at the stated line in the original text, matched forward
  let k = Math.min(row.line - 1, originalLines.length - 1);
  while (k > 0 && !originalLines[k].trim()) k--;
  let s = k, e = k;
  while (s > 0 && originalLines[s - 1].trim()) s--;
  while (e + 1 < originalLines.length && originalLines[e + 1].trim()) e++;
  const ow = new Set(words(originalLines.slice(s, e + 1).join(' ')));
  let best = [0, -1];
  pw.forEach((p, i) => {
    const set = new Set(p);
    const j = [...set].filter((w) => ow.has(w)).length / new Set([...set, ...ow]).size;
    if (j > best[0]) best = [j, i];
  });
  return best[0] >= 0.5 ? { i: best[1], how: `original text ${best[0].toFixed(2)}` } : null;
}

function describe(g) {
  const byId = new Map(g.nodes.map((n) => [n.id, n.label]));
  const latent = g.nodes.filter((n) => n.is_latent).map((n) => n.label);
  const links = g.edges.filter((e) => !e.is_confounding).map((e) => `${byId.get(e.from)} ${e.polarity === 'negative' ? 'reduces' : 'raises'} ${byId.get(e.to)}`);
  const loops = (g.loops ?? []).map((l) => l.label);
  const parts = [`Causal diagram. ${g.summary}`, `Nodes: ${g.nodes.filter((n) => !n.is_latent).map((n) => n.label).join(', ')}.`];
  if (latent.length) parts.push(`Missing from the system: ${latent.join(', ')}.`);
  if (links.length) parts.push(`Links: ${links.join('; ')}.`);
  if (loops.length) parts.push(`Loops: ${loops.join('; ')}.`);
  return parts.join(' ');
}

// Outlined type is ~97% of a model's bytes. For the player, rewrite each outline as relative commands at 0.1-unit precision
// (a tenth of a pixel in the 520-wide column), tracking the rounded position so error never accumulates, and drop zero-length
// segments. The static files keep the full-precision outlines.
const compact = (d) => {
  const q = (v) => Math.round(v * 10);
  const num = (t) => { const a = String(t / 10).replace(/^(-?)0\./, '$1.'); return a; };
  let cx = 0, cy = 0, out = '';
  const emit = (cmd, nums) => { out += cmd + nums.reduce((acc, t, i) => acc + (i && t >= 0 ? ' ' : '') + num(t), ''); };
  for (const [, cmd, args] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const v = (args.match(/-?[\d.]+/g) || []).map(Number);
    if (cmd === 'Z') { out += 'z'; continue; }
    const abs = v.map((x, i) => q(x)), rel = abs.map((x, i) => x - (i % 2 ? cy : cx));
    if (cmd === 'M') { emit('m', rel); cx = abs[0]; cy = abs[1]; continue; }
    const pts = []; for (let i = 0; i < abs.length; i += 2) pts.push([abs[i], abs[i + 1]]);
    if (cmd === 'L' && pts[0][0] === cx && pts[0][1] === cy) continue;
    // later points are relative to the segment start, as SVG requires
    const r = []; pts.forEach(([x, y]) => r.push(x - cx, y - cy));
    emit(cmd.toLowerCase(), r); cx = pts.at(-1)[0]; cy = pts.at(-1)[1];
  }
  return out;
};
// The geometry the interactive player needs, without the strings it already has from the graph (labels, descriptions).
const slim = (m) => ({
  w: m.w, h: m.h,
  nodes: m.nodes.map(({ id, category, latent, x, y, r, rx, ry, text, tag }) => ({ id, category, latent, x, y, ...(latent ? { rx, ry, tag: compact(tag) } : { r }), text: compact(text) })),
  edges: m.edges.map(({ i, from, to, kind, delay, segA, segB, head, badge, ticks, pulse }) => ({ i, from, to, kind, delay, segA, ...(segB ? { segB } : {}), head, ...(badge ? { badge } : {}), ...(ticks ? { ticks } : {}), pulse })),
  loops: m.loops.map(({ type, nodes, x, y, tag, text }) => ({ type, nodes, x, y, tag, text: compact(text) })),
});
const attr = (svg, k) => Number(svg.match(new RegExp(`<svg[^>]*\\s${k}="([\\d.]+)"`))?.[1]);

// Vendor the assembler first, then draw with exactly that copy.
const ASSEMBLER = join(ROOT, 'src/scripts/figure-draw.js');
await writeFile(ASSEMBLER, `// VENDORED by scripts/sync-figures.mjs from the manuscript repo (_meta/tools/figures/assemble.mjs @ ${REF}). Do not edit here;\n// change it in the manuscript and re-run the sync. Pure: model in, SVG string out; no fonts, no measuring.\n` + await get(`${REPO}/${REF}/_meta/tools/figures/assemble.mjs`));
const draw = await import(`${pathToFileURL(ASSEMBLER).href}?v=${Date.now()}`);

const figures = {};
const report = [];
const staged = [];

for (const c of CHAPTERS) {
  const dirBase = `${REPO}/${REF}/chapters/ch${c}`;
  const rows = parseRows(await get(`${dirBase}/PLACEMENT.md`));
  const current = paragraphs(await get(`${dirBase}/text/chapter-${c}.md`));
  const originalLines = (await get(`${REPO}/${ORIGINAL_TEXT_REF}/chapters/ch${c}/text/chapter-${c}.md`)).replace(/\r\n/g, '\n').split('\n');
  for (const row of rows) {
    if (row.held) { report.push(`skip   ${row.label}  ${row.why}`); continue; }
    const hit = resolve(row, current, originalLines);
    if (!hit) { report.push(`UNPLACED ${row.label}  ${row.anchor.slice(0, 90)}`); continue; }
    const short = row.slug.replace(/^ch\d+-/, '');
    const hand = HAND_EDITED.has(`${idOf(c)}/${short}`);
    let graph, model = null;
    const fetchBoth = async (name) => { graph = JSON.parse(await get(`${dirBase}/diagrams/graph/${name}.json`)); if (!hand) model = JSON.parse(await get(`${dirBase}/diagrams/model/${name}.json`)); };
    try { await fetchBoth(row.slug); } catch { await fetchBoth(short); }
    staged.push({ c, row, hit, graph, model, hand, para: current[hit.i] });
    report.push(`place  ${row.label}  #${hit.i}  ${hit.how}  ${stripMd(current[hit.i]).slice(0, 60)}`);
  }
}

for (const s of staged) s.id = idOf(s.c);

// Number figures in reading order within each chapter (the source labels disagree with the text order in places).
for (const c of CHAPTERS) {
  const id = idOf(c);
  const list = staged.filter((s) => s.id === id).sort((a, b) => a.hit.i - b.hit.i || a.row.line - b.row.line);
  figures[id] = [];
  await mkdir(join(ROOT, 'public/figures', id), { recursive: true });
  for (const [n, s] of list.entries()) {
    const label = `${c === 'X' ? 'X' : Number(c)}.${n + 1}`;
    const slug = s.row.slug.replace(/^ch\d+-/, '');
    const hand = s.hand;
    const file = join(ROOT, 'public/figures', id, `${slug}.svg`);
    if (!hand) await writeFile(file, draw.svg(s.model, { theme: 'color', title: s.graph.title }) + '\n');
    const dims = hand ? { width: attr(await readFile(file, 'utf8'), 'width'), height: attr(await readFile(file, 'utf8'), 'height') } : { width: s.model.w, height: s.model.h };
    const g = s.graph;
    figures[id].push({
      label,
      src: `/figures/${id}/${slug}.svg`,
      // The graph the interactive version draws from. It lives in figures.json (and so in the gated chapter HTML), not in public/,
      // so figure descriptions and summaries stay behind the reader gate like the chapter text they paraphrase.
      ...(hand ? {} : { graph: {
        title: g.title, identifiability: g.identifiability,
        nodes: g.nodes.map(({ id, label, description, category, is_latent }) => ({ id, label, description, category, is_latent: !!is_latent })),
        edges: g.edges.map(({ from, to, polarity, description, has_delay, is_confounding }) => ({ from, to, polarity, description, has_delay: !!has_delay, is_confounding: !!is_confounding })),
        loops: (g.loops ?? []).map(({ type, label, nodes, minus_count }) => ({ type, label, nodes, minus_count })),
      }, model: slim(s.model) }),
      ...dims,
      title: s.graph.title,
      caption: s.graph.summary,
      alt: describe(s.graph),
      after: stripMd(s.para).slice(0, 80),
    });
  }
}

await writeFile(join(ROOT, 'src/content/figures.json'), JSON.stringify(figures, null, 2) + '\n');
console.log(report.join('\n'));
console.log(`\n${Object.values(figures).flat().length} figures placed`);
