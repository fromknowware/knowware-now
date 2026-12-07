// The interactive figures draw from the graph and geometry model in src/content/figures.json (written by scripts/sync-figures.mjs).
// Every one must render, name only real nodes in its links and loops, match its model, and produce an animation script.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { svgMarkup, buildSteps, cycle, stepMs } from '../src/scripts/causal-figure.js';
import { svg as staticSvg } from '../src/scripts/figure-draw.js';

const root = new URL('..', import.meta.url).pathname;
const figures = JSON.parse(readFileSync(join(root, 'src/content/figures.json'), 'utf8'));
const withData = Object.values(figures).flat().filter((f) => f.graph);

test('interactive figures carry their graph in figures.json, never in public/', () => {
  assert.ok(withData.length >= 50, `only ${withData.length} interactive figures`);
  for (const dir of readdirSync(join(root, 'public/figures'))) for (const f of readdirSync(join(root, 'public/figures', dir))) assert.ok(!f.endsWith('.json'), `public/figures/${dir}/${f} would leak figure text past the reader gate`);
});

for (const f of withData) {
  const g = { ...f.graph, model: f.model, summary: f.caption };
  test(`figure ${f.label} (${g.title}) renders and animates`, () => {
    const ids = new Set(g.nodes.map((n) => n.id));
    for (const e of g.edges) assert.ok(ids.has(e.from) && ids.has(e.to), `edge ${e.from}->${e.to} names a missing node`);
    for (const l of g.loops) { for (const id of l.nodes) assert.ok(ids.has(id)); assert.ok(cycle(l.nodes, g.edges).length >= 2, `loop "${l.label}" is not a closed path`); }
    const m = g.model;
    assert.ok(m && m.w >= 520 && m.h > 100, 'figure has no geometry model');
    assert.deepEqual(m.nodes.map((n) => n.id).sort(), g.nodes.map((n) => n.id).sort(), 'model nodes differ from the graph');
    assert.equal(m.edges.length, g.edges.length, 'model links differ from the graph');
    m.edges.forEach((e, i) => assert.ok(e.from === g.edges[i].from && e.to === g.edges[i].to && e.i === i, `model link ${i} differs from the graph`));
    assert.equal(m.loops.length, g.loops.length);
    const svg = svgMarkup(g);
    assert.ok(!/NaN|undefined/.test(svg), 'NaN or undefined in the drawing');
    assert.equal((svg.match(/class="cf-node"/g) || []).length, g.nodes.length);
    assert.equal((svg.match(/class="cf-edge"/g) || []).length, g.edges.length);
    assert.equal((svg.match(/class="cf-pulse"/g) || []).length, g.edges.length);
    for (const n of m.nodes) assert.ok(n.x > 0 && n.x < m.w && n.y > 0 && n.y < m.h, `node ${n.id} is outside the drawing`);
    const st = staticSvg(m, { theme: 'color', title: g.title });
    assert.ok(!/NaN|undefined/.test(st) && st.startsWith('<svg'), 'static svg is broken');
    const steps = buildSteps(g);
    assert.ok(steps.length >= 2 && steps.length <= 12, `${steps.length} steps`);
    const shown = new Set(steps.flatMap((s) => s.nodes)); for (const n of g.nodes) assert.ok(shown.has(n.id), `node ${n.id} never appears in the animation`);
    for (const s of steps) assert.ok(stepMs(s, g) >= 1800 && stepMs(s, g) <= 40000);
  });
}

test('the static theme variants stay free of colour dependence where they must', () => {
  const f = withData[0], m = f.model;
  const mono = staticSvg(m, { theme: 'mono', title: 't' });
  assert.ok(!/var\(--|color-mix|<style/.test(mono), 'the book (mono) svg must be plain presentation attributes');
  const site = staticSvg(m, { theme: 'site', title: 't' });
  assert.ok(/prefers-color-scheme:dark/.test(site) && !/<rect width/.test(site), 'the site svg must be transparent and follow the colour scheme');
});
