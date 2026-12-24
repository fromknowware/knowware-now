import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import flatPages from '../integrations/flat-pages.mjs';
import { markdownHrefFor } from '../src/lib/markdown-pages.mjs';

test('the landing page address is /of/intelligence, with or without a trailing slash', () => {
  assert.equal(markdownHrefFor('/of/intelligence'), '/index.md');
  assert.equal(markdownHrefFor('/of/intelligence/'), '/index.md');
  assert.equal(markdownHrefFor('/'), null);
});

test('flat-pages serves a page as <path>.html and leaves no folder behind', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'flat-'));
  await mkdir(join(dir, 'of/intelligence'), { recursive: true });
  await writeFile(join(dir, 'of/intelligence/index.html'), '<main id="main">home</main>');
  const logger = { info() {} };
  await flatPages(['/of/intelligence']).hooks['astro:build:done']({ dir: pathToFileURL(dir + '/'), logger });
  assert.equal(await readFile(join(dir, 'of/intelligence.html'), 'utf8'), '<main id="main">home</main>');
  await assert.rejects(access(join(dir, 'of/intelligence')));
});
