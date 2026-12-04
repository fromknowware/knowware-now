// Interactive causal figures. Progressive enhancement: the chapter ships a static <img> beside a
// <script class="kw-fig-graph"> holding the graph; this upgrades it to an inline SVG drawn from the same graph data the
// book's figures are made from (layout and visual rules follow _meta/diagram-conventions.md in the manuscript repo).
//   - autoplays when scrolled into view, builds the diagram one causal step at a time, runs each loop, holds, repeats
//   - Pause stops it; Back / Next step through; Show all reveals everything; loop buttons run one loop
//   - tap, hover or tab to a node or link for what it means
//   - transparent: colours come from the site theme (light, warm, dark) through --cf-* custom properties in kw.css
//   - reduced motion: no autoplay, full diagram, manual stepping
// Pure functions are exported for tests; browser code only runs when `document` exists.

export const W = 1280, H = 950;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function layout(g) {
  const vis = g.nodes.filter((n) => !n.is_latent), lat = g.nodes.filter((n) => n.is_latent);
  const cx = W / 2, cy = (H - 24) / 2, r = Math.min(W, H) * 0.27, rl = Math.min(W, H) * 0.42, P = {};
  vis.forEach((n, i) => { const a = (2 * Math.PI * i) / Math.max(vis.length, 1) - Math.PI / 2; P[n.id] = [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  lat.forEach((n, i) => { const a = (2 * Math.PI * i) / Math.max(lat.length, 1) + Math.PI / 5; P[n.id] = [cx + rl * Math.cos(a), cy + rl * Math.sin(a)]; });
  return P;
}
export function wrapLabel(label) {
  const out = []; let cur = '';
  label.split(' ').forEach((w) => { const t = cur ? cur + ' ' + w : w; if (t.length > 10 && cur) { out.push(cur); cur = w; } else cur = t; });
  if (cur) out.push(cur);
  return out;
}
function edgeGeom(P, e) {
  const f = P[e.from], t = P[e.to], dx = t[0] - f[0], dy = t[1] - f[1], d = Math.hypot(dx, dy) || 1;
  const nr = e.is_confounding ? 24 : 34, curl = e.is_confounding ? 40 : 18;
  const mx = (f[0] + t[0]) / 2, my = (f[1] + t[1]) / 2;
  return { sx: f[0] + (dx / d) * nr, sy: f[1] + (dy / d) * nr, qx: mx - (dy / d) * curl, qy: my + (dx / d) * curl, ex: t[0] - (dx / d) * (nr + 4), ey: t[1] - (dy / d) * (nr + 4) };
}
// Closed path through a loop's nodes, in edge order.
export function cycle(ids, edges) {
  const adj = {};
  edges.forEach((e) => { if (!e.is_confounding) (adj[e.from] = adj[e.from] || []).push(e); });
  let res = null;
  (function dfs(cur, used, path) {
    if (res) return;
    if (used.size === ids.length) { const c = (adj[cur] || []).find((e) => e.to === ids[0]); if (c) res = path.concat([c]); return; }
    (adj[cur] || []).forEach((e) => { if (ids.includes(e.to) && !used.has(e.to)) dfs(e.to, new Set([...used, e.to]), path.concat([e])); });
  })(ids[0], new Set([ids[0]]), []);
  return res || [];
}
// The animation script, derived from the data alone: causal layers first, then closing links, loops, the missing layer.
export function buildSteps(g) {
  const byId = Object.fromEntries(g.nodes.map((n) => [n.id, n]));
  const vis = g.nodes.filter((n) => !n.is_latent), solid = g.edges.filter((e) => !e.is_confounding);
  const indeg = Object.fromEntries(vis.map((n) => [n.id, 0])); solid.forEach((e) => { indeg[e.to] = (indeg[e.to] || 0) + 1; });
  const layer = {}; let front = vis.filter((n) => !indeg[n.id]).map((n) => n.id); if (!front.length) front = [vis[0].id];
  front.forEach((id) => { layer[id] = 0; });
  for (let q = 0; q < front.length; q++) solid.filter((e) => e.from === front[q]).forEach((e) => { if (layer[e.to] === undefined) { layer[e.to] = layer[front[q]] + 1; front.push(e.to); } });
  vis.forEach((n) => { if (layer[n.id] === undefined) layer[n.id] = 9; });
  const maxL = Math.max(...Object.values(layer)), steps = [];
  for (let L = 0; L <= maxL; L++) {
    const ids = vis.filter((n) => layer[n.id] === L).map((n) => n.id); if (!ids.length) continue;
    steps.push({ nodes: ids, edges: solid.filter((e) => layer[e.to] === L && layer[e.from] <= L).map((e) => [e.from, e.to]),
      text: L === 0 ? ids.map((i) => `<strong>${esc(byId[i].label)}</strong>: ${esc(byId[i].description)}`).join('<br>') : solid.filter((e) => layer[e.to] === L).map((e) => `${esc(e.description)}.`).join(' ') });
  }
  solid.filter((e) => layer[e.from] > layer[e.to]).forEach((e) => steps.push({ nodes: [], edges: [[e.from, e.to]], text: `${esc(e.description)}. That link closes the loop.` }));
  (g.loops || []).forEach((l) => steps.push({ loop: l, nodes: [], edges: [], text: `<strong>${esc(l.label)}</strong>: ${l.type === 'reinforcing' ? 'each trip around feeds itself' : 'each trip around pushes back'}.` }));
  g.nodes.filter((n) => n.is_latent).forEach((n) => steps.push({ nodes: [n.id], edges: g.edges.filter((e) => e.is_confounding).map((e) => [e.from, e.to]), text: `<strong>What is missing: ${esc(n.label)}.</strong> ${esc(n.description)}.` }));
  return steps;
}
export const stepMs = (st, g) => (st.loop ? cycle(st.loop.nodes, g.edges).length * 2 * 900 + 900 : Math.min(5500, 1800 + st.text.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length * 190));

// Inline SVG: colours are var(--cf-*), set per theme in kw.css, so the drawing is transparent on any page background.
export function svgMarkup(g, uid = 'cf') {
  const P = layout(g), xs = Object.values(P).map((p) => p[0]), ys = Object.values(P).map((p) => p[1]), pad = 62;
  const x0 = Math.min(...xs) - pad - 20, x1 = Math.max(...xs) + pad + 20, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
  let s = `<svg class="kw-cf-svg" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" role="group" aria-label="${esc(g.title)}. ${esc(g.summary)}"><defs>` +
    [['p', 'pos'], ['n', 'neg'], ['c', 'conf']].map(([k, v]) => `<marker id="${uid}${k}" markerWidth="7" markerHeight="5" refX="6" refY="2.5" orient="auto"><polygon points="0 0,7 2.5,0 5" style="fill:var(--cf-${v})"/></marker>`).join('') + '</defs>';
  g.edges.forEach((e, i) => {
    const q = edgeGeom(P, e), v = e.is_confounding ? 'conf' : e.polarity === 'positive' ? 'pos' : 'neg', mk = e.is_confounding ? 'c' : e.polarity === 'positive' ? 'p' : 'n';
    s += `<g class="e" data-i="${i}" data-from="${e.from}" data-to="${e.to}"><path class="line${e.is_confounding ? '' : ' solid'}" d="M${q.sx},${q.sy} Q${q.qx},${q.qy} ${q.ex},${q.ey}" fill="none" style="stroke:var(--cf-${v})" stroke-width="${e.is_confounding ? 1.2 : 1.9}" stroke-opacity="${e.is_confounding ? 0.65 : 0.92}"${e.is_confounding ? ' stroke-dasharray="4 3"' : ''} marker-end="url(#${uid}${mk})"/>`;
    if (e.has_delay && !e.is_confounding) { const ang = (Math.atan2(q.ey - q.sy, q.ex - q.sx) * 180) / Math.PI; s += `<g transform="translate(${(q.sx + q.qx * 2 + q.ex) / 4},${(q.sy + q.qy * 2 + q.ey) / 4}) rotate(${ang})"><line x1="-3" y1="-5" x2="-3" y2="5" style="stroke:var(--cf-${v})" stroke-width="1.6"/><line x1="3" y1="-5" x2="3" y2="5" style="stroke:var(--cf-${v})" stroke-width="1.6"/></g>`; }
    if (!e.is_confounding) s += `<rect class="bd" x="${q.qx - 7}" y="${q.qy - 7}" width="14" height="14"/><text class="mono" x="${q.qx}" y="${q.qy + 1}" text-anchor="middle" dominant-baseline="middle" style="fill:var(--cf-${v});font-size:12px;font-weight:700">${e.polarity === 'positive' ? '+' : '−'}</text>`;
    s += '</g>';
  });
  g.nodes.forEach((n) => {
    const p = P[n.id], cv = `var(--cf-${n.category})`, label = `${n.label}, ${n.is_latent ? 'missing layer' : n.category}. ${n.description}`;
    s += `<g class="n${n.is_latent ? ' lat' : ''}" data-id="${n.id}" transform="translate(${p[0]},${p[1]})" tabindex="0" role="button" aria-label="${esc(label)}"><g class="inner">`;
    if (n.is_latent) {
      const w = n.label.split(' '), m = Math.ceil(w.length / 2), two = n.label.length > 16;
      s += `<ellipse class="body" rx="46" ry="26" fill="none" style="stroke:var(--cf-latent)" stroke-width="1.3" stroke-dasharray="5 3"/>` +
        (two ? [w.slice(0, m).join(' '), w.slice(m).join(' ')].map((t, i) => `<text x="0" y="${-9 + i * 10}" text-anchor="middle" dominant-baseline="middle" style="font-size:9.5px;font-weight:600;fill:var(--cf-latent)">${esc(t.toUpperCase())}</text>`).join('')
          : `<text x="0" y="-3" text-anchor="middle" dominant-baseline="middle" style="font-size:10px;font-weight:600;fill:var(--cf-latent)">${esc(n.label.toUpperCase())}</text>`) +
        '<text class="mono" x="0" y="14" text-anchor="middle" style="font-size:8px;fill:var(--cf-latent)">latent</text>';
    } else {
      const ls = wrapLabel(n.label), lh = 11, yy = -((ls.length - 1) * lh) / 2;
      s += `<circle r="40" fill="none" style="stroke:${cv}" stroke-width=".6" stroke-opacity=".3" stroke-dasharray="3 3"/><circle class="body" r="33" style="stroke:${cv};fill:${cv}" fill-opacity=".1" stroke-width="1.7"/><rect x="16" y="-30" width="14" height="3" style="fill:${cv}"/>` +
        ls.map((t, i) => `<text x="0" y="${yy + i * lh}" text-anchor="middle" dominant-baseline="middle" style="font-size:10px;font-weight:700;letter-spacing:.05em">${esc(t.toUpperCase())}</text>`).join('');
      if (n.category === 'outcome' && g.identifiability) { const ok = g.identifiability !== 'not_identifiable'; s += `<circle cx="26" cy="-26" r="8" style="fill:var(--cf-${ok ? 'pos' : 'neg'})"/><text x="26" y="-25" text-anchor="middle" dominant-baseline="middle" style="font-size:8px;font-weight:700;fill:var(--paper)">${ok ? '✓' : '✗'}</text>`; }
    }
    s += '</g></g>';
  });
  return s + '<circle class="dot" r="9" opacity="0" style="pointer-events:none;fill:var(--cf-pos)"/></svg>';
}

// ---------------------------------------------------------------- browser
function upgrade(fig) {
  const plate = fig.querySelector('.kw-fig-plate'), img = plate && plate.querySelector('img'), tag = fig.querySelector('script.kw-fig-graph');
  if (!plate || !img || !tag) return;
  try { mount(fig, plate, img, JSON.parse(tag.textContent)); } catch { /* keep the static image */ }
}
function mount(fig, plate, img, g) {
  if (!g || !Array.isArray(g.nodes) || !g.nodes.length || fig.dataset.live) return;
  fig.dataset.live = '1';
  const byId = Object.fromEntries(g.nodes.map((n) => [n.id, n])), uid = 'cf' + Math.random().toString(36).slice(2, 7), full = plate.getAttribute('href');
  const host = document.createElement('div'); host.className = 'kw-cf';
  host.innerHTML = `<div class="kw-cf-plate">${svgMarkup(g, uid)}</div><div class="kw-cf-prog" aria-hidden="true"><i></i></div><div class="kw-cf-ctrl" role="toolbar" aria-label="Figure controls"></div><div class="kw-cf-info"></div>`;
  plate.replaceWith(host); fig.classList.add('kw-fig--live');
  const svg = host.querySelector('svg'), ctrl = host.querySelector('.kw-cf-ctrl'), info = host.querySelector('.kw-cf-info'), bar = host.querySelector('.kw-cf-prog i');
  const nodes = [...svg.querySelectorAll('.n')], edges = [...svg.querySelectorAll('.e')], dot = svg.querySelector('.dot');
  edges.forEach((e) => e.style.setProperty('--len', Math.ceil(e.querySelector('path.line').getTotalLength() + 2)));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INTRO = 'Tap or tab to a node for what it means. Press a loop button to watch it run.';
  const nodeEl = (id) => nodes.find((n) => n.dataset.id === id), edgeEl = (f, t) => edges.find((x) => x.dataset.from === f && x.dataset.to === t);
  const steps = buildSteps(g), loopOrder = (l) => cycle(l.nodes, g.edges);
  let idx = -1, playing = false, userPaused = false, inView = false, hold = 0, mode = 'steps', timer = 0, anim = 0, pinned = null, token = 0;
  const setInfo = (h) => { info.innerHTML = h; };
  const caption = () => (idx >= 0 ? steps[idx].text : INTRO);
  const stopPulse = () => { token++; cancelAnimationFrame(anim); dot.setAttribute('opacity', 0); };
  function pulse(order, col, reps) {
    if (reduce) { order.forEach((o) => edgeEl(o.from, o.to).classList.add('hl')); return; }
    const my = ++token, els = order.map((o) => edgeEl(o.from, o.to)); let k = 0, t0 = null, rep = 0;
    dot.style.fill = col; dot.setAttribute('opacity', 0.9);
    const step = (ts) => {
      if (my !== token) return; if (t0 === null) t0 = ts;
      const path = els[k].querySelector('path.line'), f = Math.min(1, (ts - t0) / 900), pt = path.getPointAtLength(path.getTotalLength() * f);
      dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
      if (f >= 1) { k++; t0 = null; if (k >= els.length) { k = 0; rep++; if (rep >= reps) { dot.setAttribute('opacity', 0); return; } } }
      anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  function paint(k, animate) {
    stopPulse();
    const seenN = new Set(), seenE = new Set(), newN = new Set(), newE = new Set();
    for (let i = 0; i <= k; i++) { steps[i].nodes.forEach((x) => { seenN.add(x); if (i === k) newN.add(x); }); steps[i].edges.forEach((e) => { seenE.add(e[0] + '>' + e[1]); if (i === k) newE.add(e[0] + '>' + e[1]); }); }
    nodes.forEach((n) => { n.classList.remove('dim', 'pop'); const on = seenN.has(n.dataset.id); n.classList.toggle('hid', !on); if (animate && on && newN.has(n.dataset.id)) { void n.getBoundingClientRect(); n.classList.add('pop'); } });
    edges.forEach((e) => { const key = e.dataset.from + '>' + e.dataset.to, on = seenE.has(key); e.classList.remove('dim', 'hl', 'draw'); e.classList.toggle('hid', !on); if (animate && on && newE.has(key)) { void e.getBoundingClientRect(); e.classList.add('draw'); } });
    const cur = steps[k]; if (!reduce) cur.edges.forEach(([f, t]) => edgeEl(f, t).classList.add('hl'));
    if (cur.loop) { const order = loopOrder(cur.loop); edges.forEach((e) => e.classList.toggle('hl', order.some((o) => o.from === e.dataset.from && o.to === e.dataset.to))); pulse(order, cur.loop.type === 'reinforcing' ? 'var(--cf-pos)' : 'var(--cf-loopB)', 2); }
  }
  function paintAll() { stopPulse(); nodes.forEach((n) => n.classList.remove('hid', 'dim', 'pop')); edges.forEach((e) => e.classList.remove('hid', 'dim', 'hl', 'draw')); }
  const bPlay = btn('Pause'), bBack = btn('Back'), bNext = btn('Next'), bAll = btn('Show all'), sc = document.createElement('span'), sp = document.createElement('span');
  sc.className = 'kw-cf-step'; sp.className = 'kw-cf-sp';
  function btn(t, c = 'kw-cf-btn') { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.textContent = t; return b; }
  ctrl.append(bPlay, bBack, bNext, bAll);
  const loopBtns = [];
  const resetLoopBtns = () => loopBtns.forEach((x) => x.setAttribute('aria-pressed', 'false'));
  function sync() {
    bPlay.textContent = playing ? 'Pause' : 'Play';
    bPlay.setAttribute('aria-label', playing ? 'Pause the animation' : 'Play the animation');
    sc.textContent = mode === 'all' ? 'All' : `Step ${idx + 1} / ${steps.length}`;
    bBack.disabled = mode === 'steps' && idx <= 0; bNext.disabled = mode === 'steps' && idx >= steps.length - 1;
    info.setAttribute('aria-live', playing ? 'off' : 'polite');
  }
  function show(k, animate = true) { mode = 'steps'; idx = Math.max(0, Math.min(steps.length - 1, k)); paint(idx, animate && !reduce); if (!pinned) setInfo(caption()); sync(); }
  function barTo(ms) { bar.style.transition = 'none'; bar.style.width = '0%'; void bar.offsetWidth; if (ms) { bar.style.transition = `width ${ms}ms linear`; bar.style.width = '100%'; } }
  function schedule() {
    clearTimeout(timer); if (!playing || hold > 0 || !inView) return;
    const d = stepMs(steps[idx], g); barTo(d);
    timer = setTimeout(() => { if (idx >= steps.length - 1) { barTo(0); timer = setTimeout(() => { show(0); schedule(); }, 3800); return; } show(idx + 1); schedule(); }, d);
  }
  function play() { userPaused = false; playing = true; resetLoopBtns(); if (mode === 'all' || idx >= steps.length - 1 || idx < 0) show(0); schedule(); sync(); }
  function pause(user = true) { if (user) userPaused = true; playing = false; clearTimeout(timer); barTo(0); sync(); }
  function clearDim() { nodes.forEach((n) => n.classList.remove('dim')); edges.forEach((e) => { e.classList.remove('dim'); const live = mode === 'steps' && steps[idx] && !reduce && steps[idx].edges.some((x) => x[0] === e.dataset.from && x[1] === e.dataset.to); if (!live) e.classList.remove('hl'); }); }
  function focusNode(id) {
    const inc = edges.filter((el) => el.dataset.from === id || el.dataset.to === id), ids = new Set([id]); inc.forEach((e) => { ids.add(e.dataset.from); ids.add(e.dataset.to); });
    nodes.forEach((n) => n.classList.toggle('dim', !ids.has(n.dataset.id))); edges.forEach((e) => { const on = inc.includes(e); e.classList.toggle('dim', !on); e.classList.toggle('hl', on); });
    const n = byId[id], ins = g.edges.filter((e) => e.to === id), outs = g.edges.filter((e) => e.from === id);
    const verb = (e, up) => (e.is_confounding ? 'missing layer' : e.polarity === 'positive' ? (up ? 'raises it' : 'raises') : (up ? 'lowers it' : 'lowers'));
    const lst = (a, k) => (a.length ? `<br><span class="kw-cf-step">${k === 'IN' ? 'Affected by' : 'Affects'}</span> ` + a.map((e) => `${esc(byId[k === 'IN' ? e.from : e.to].label)} (${verb(e, k === 'IN')})`).join('; ') : '');
    setInfo(`<strong>${esc(n.label)}</strong> <span class="kw-cf-step">${n.is_latent ? 'Missing layer' : n.category}</span><br>${esc(n.description)}${lst(ins, 'IN')}${lst(outs, 'OUT')}`);
  }
  function leave() { if (pinned) return; clearDim(); setInfo(mode === 'all' ? INTRO : caption()); }
  const holdOn = () => { hold++; clearTimeout(timer); barTo(0); };
  const holdOff = () => { hold = Math.max(0, hold - 1); if (playing) schedule(); };
  nodes.forEach((n) => {
    const id = n.dataset.id, visible = () => !n.classList.contains('hid');
    n.addEventListener('mouseenter', () => { if (!visible()) return; holdOn(); if (!pinned) focusNode(id); });
    n.addEventListener('mouseleave', () => { leave(); holdOff(); });
    n.addEventListener('focus', () => { holdOn(); if (!pinned) focusNode(id); });
    n.addEventListener('blur', () => { leave(); holdOff(); });
    n.addEventListener('click', () => { if (!visible()) return; if (playing) pause(); pinned = pinned === id ? null : id; if (pinned) { stopPulse(); focusNode(id); } else { clearDim(); setInfo(mode === 'all' ? INTRO : caption()); } });
    n.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); n.dispatchEvent(new MouseEvent('click')); } if (ev.key === 'Escape') { pinned = null; clearDim(); setInfo(mode === 'all' ? INTRO : caption()); } });
  });
  edges.forEach((el) => {
    const e = g.edges[+el.dataset.i];
    el.addEventListener('mouseenter', () => { if (pinned || el.classList.contains('hid')) return; holdOn(); setInfo(`<strong>${esc(byId[e.from].label)} → ${esc(byId[e.to].label)}</strong> <span class="kw-cf-step">${e.is_confounding ? 'Missing layer' : e.polarity === 'positive' ? 'Raises' : 'Lowers'}${e.has_delay ? ' · with delay' : ''}</span><br>${esc(e.description)}`); });
    el.addEventListener('mouseleave', () => { if (pinned) return; setInfo(mode === 'all' ? INTRO : caption()); holdOff(); });
  });
  (g.loops || []).forEach((l) => {
    const R = l.type === 'reinforcing', b = btn(l.label.replace(' — ', ' · '), 'kw-cf-btn ' + (R ? 'kw-cf-R' : 'kw-cf-B')); b.setAttribute('aria-pressed', 'false'); loopBtns.push(b); ctrl.appendChild(b);
    b.addEventListener('click', () => {
      const was = b.getAttribute('aria-pressed') === 'true'; resetLoopBtns(); pause(); pinned = null; paintAll(); mode = 'all';
      if (was) { setInfo(INTRO); sync(); return; }
      b.setAttribute('aria-pressed', 'true'); const order = loopOrder(l);
      nodes.forEach((n) => n.classList.toggle('dim', !l.nodes.includes(n.dataset.id)));
      edges.forEach((e) => { const inl = order.some((o) => o.from === e.dataset.from && o.to === e.dataset.to); e.classList.toggle('dim', !inl); e.classList.toggle('hl', inl); });
      setInfo(`<strong>${esc(l.label)}</strong> <span class="kw-cf-step">${R ? 'Reinforcing' : 'Balancing'} loop · ${l.minus_count} negative link${l.minus_count === 1 ? '' : 's'}</span><br>${R ? 'Each trip around the loop pushes the same way, so it feeds itself.' : 'Each trip around the loop pushes back against the change, so it settles toward a target.'}<br>` + order.map((o) => `${esc(byId[o.from].label)} ${o.polarity === 'positive' ? 'raises' : 'lowers'} ${esc(byId[o.to].label)}`).join(' → ') + '.');
      pulse(order, R ? 'var(--cf-pos)' : 'var(--cf-loopB)', 3); sync();
    });
  });
  const open = document.createElement('a'); open.className = 'kw-cf-btn kw-cf-link'; open.href = full; open.target = '_blank'; open.rel = 'noopener'; open.textContent = 'Static image'; open.setAttribute('aria-label', `Figure ${fig.id.replace('fig-', '').replace('-', '.')}, open the static image in a new tab`);
  ctrl.append(sp, sc, open);
  bPlay.addEventListener('click', () => { pinned = null; clearDim(); playing ? pause() : play(); });
  const manual = () => { pause(); pinned = null; resetLoopBtns(); };
  bBack.addEventListener('click', () => { manual(); show(mode === 'all' ? steps.length - 1 : idx - 1, false); });
  bNext.addEventListener('click', () => { manual(); show(mode === 'all' ? 0 : idx + 1, true); });
  bAll.addEventListener('click', () => { manual(); paintAll(); mode = 'all'; setInfo(INTRO); sync(); });
  if (reduce) { paintAll(); mode = 'all'; setInfo(INTRO); sync(); }
  else {
    show(0, false);
    new IntersectionObserver((es) => {
      inView = es[0].isIntersecting && es[0].intersectionRatio >= 0.35;
      if (inView && !userPaused && !playing) { playing = true; sync(); schedule(); }
      else if (!inView && playing && !userPaused) { playing = false; clearTimeout(timer); stopPulse(); sync(); }
    }, { threshold: [0, 0.35, 0.6] }).observe(host);
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) clearTimeout(timer); else if (!document.hidden && playing) schedule(); });
  }
  sync();
}
if (typeof document !== 'undefined') {
  const go = () => document.querySelectorAll('figure.kw-fig').forEach(upgrade);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
}
