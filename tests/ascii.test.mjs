import test from 'node:test';
import assert from 'node:assert/strict';
import { HEADER, PIECES, WORDMARK, block, sectionFor, sourceComment } from '../src/lib/ascii.mjs';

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

test('every letter in the section names has a glyph', () => {
  for (const word of ['KNOWWARE', 'THE 81', 'MANUSCRIPT', 'CONTRIBUTE', 'METHOD', 'STORIES', 'AGENTS', '404']) {
    const widths = [...word].map((c) => block(c).length);
    assert.ok(widths.every((n) => n > 0), word);
  }
});
