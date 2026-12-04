// The interactive figures draw from public/figures/<chapter>/<slug>.json (written by scripts/sync-figures.mjs).
// Every one must render, name only real nodes in its links and loops, and produce an animation script.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { svgMarkup, buildSteps, cycle, layout, wrapLabel, stepMs } from '../src/scripts/causal-figure.js';

const root = new URL('..', import.meta.url).pathname;
const figures = JSON.parse(readFileSync(join(root, 'src/content/figures.json'), 'utf8'));
const withData = Object.values(figures).flat().filter((f) => f.graph);

test('interactive figures carry their graph in figures.json, never in public/', () => {
  assert.ok(withData.length >= 50, `only ${withData.length} interactive figures`);
  for (const dir of readdirSync(join(root, 'public/figures'))) for (const f of readdirSync(join(root, 'public/figures', dir))) assert.ok(!f.endsWith('.json'), `public/figures/${dir}/${f} would leak figure text past the reader gate`);
});

for (const f of withData) {
  const g = { ...f.graph, summary: f.caption };
  test(`figure ${f.label} (${g.title}) renders and animates`, () => {
    const ids = new Set(g.nodes.map((n) => n.id));
    for (const e of g.edges) assert.ok(ids.has(e.from) && ids.has(e.to), `edge ${e.from}->${e.to} names a missing node`);
    for (const l of g.loops) { for (const id of l.nodes) assert.ok(ids.has(id)); assert.ok(cycle(l.nodes, g.edges).length >= 2, `loop "${l.label}" is not a closed path`); }
    const svg = svgMarkup(g, 't');
    assert.ok(!/NaN|undefined/.test(svg), 'NaN or undefined in the drawing');
    assert.equal((svg.match(/class="n[ "]/g) || []).length, g.nodes.length);
    assert.equal((svg.match(/class="e"/g) || []).length, g.edges.length);
    const steps = buildSteps(g);
    assert.ok(steps.length >= 2 && steps.length <= 12, `${steps.length} steps`);
    const shown = new Set(steps.flatMap((s) => s.nodes)); for (const n of g.nodes) assert.ok(shown.has(n.id), `node ${n.id} never appears in the animation`);
    for (const s of steps) assert.ok(stepMs(s, g) >= 1800 && stepMs(s, g) <= 40000);
  });
}

test('layout and label wrapping follow the book renderer', () => {
  const g = { nodes: [{ id: 'a', is_latent: false }, { id: 'b', is_latent: false }, { id: 'c', is_latent: true }] };
  const P = layout(g); assert.deepEqual(P.a.map(Math.round), [640, 207]); assert.equal(Object.keys(P).length, 3);
  assert.deepEqual(wrapLabel('Constitutional Framework'), ['Constitutional', 'Framework']);
  assert.deepEqual(wrapLabel('Ai Capability'), ['Ai', 'Capability']); assert.deepEqual(wrapLabel('Hardware'), ['Hardware']);
});
