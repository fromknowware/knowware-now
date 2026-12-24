import test from 'node:test';
import assert from 'node:assert/strict';
import { GLYPHS, HEADER, PIECES, WORDMARK, block, sectionFor, sourceComment } from '../src/lib/ascii.mjs';

const PATHS = ['/', '/of/intelligence', '/the-81', '/read/03', '/contribute', '/method', '/stories/x', '/agents', '/404', '/license'];

test('headers are plain ASCII and fit a narrow view', () => {
  for (const art of [WORDMARK, ...PIECES.map((p) => p.art)]) {
    assert.match(art, /^[\x20-\x7e\n]+$/);
    for (const line of art.split('\n')) assert.ok(line.length <= 64, line);
  }
});

test('no header can end the HTML comment early', () => {
  for (const path of PATHS) {
    const comment = sourceComment(path);
    assert.ok(comment.startsWith('<!--') && comment.endsWith('-->'));
    assert.ok(comment.includes(HEADER));
    assert.doesNotMatch(comment.slice(4, -3), /-->|<!--|--!>/);
  }
  for (const p of PIECES) assert.doesNotMatch(p.art, /-->|<!--|--!>/);
});

test('each section is named, with or without a trailing slash', () => {
  assert.equal(sectionFor('/of/intelligence'), 'KNOWWARE');
  assert.equal(sectionFor('/read/03'), 'MANUSCRIPT');
  assert.equal(sectionFor('/readers'), 'KNOWWARE');
  assert.equal(sourceComment('/method/'), sourceComment('/method'));
});

const SECTION_NAMES = ['KNOWWARE', 'THE 81', 'MANUSCRIPT', 'CONTRIBUTE', 'METHOD', 'STORIES', 'AGENTS', '404'];

test('every letter in the section names has a glyph', () => {
  for (const word of SECTION_NAMES) {
    for (const c of word) assert.ok(GLYPHS[c], `${word}: no glyph for "${c}"`);
  }
});

test('each glyph is five rows of one width', () => {
  for (const [name, rows] of Object.entries(GLYPHS)) {
    assert.equal(rows.length, 5, name);
    assert.equal(new Set(rows.map((r) => r.length)).size, 1, name);
  }
});

test('section names fit the same narrow view, long ones stacked in two rows', () => {
  for (const word of SECTION_NAMES) {
    const lines = block(word).split('\n');
    for (const line of lines) assert.ok(line.length <= 64 && /^[\x20-\x7e]*$/.test(line), `${word}: ${line}`);
    // Nothing may be cut off at the edge: every letter's ink is in the drawing.
    const ink = (text) => text.replace(/[ _.:|]/g, '').length;
    assert.ok(ink(block(word)) >= [...word].reduce((n, c) => n + ink(GLYPHS[c].join('')), 0), word);
  }
});
