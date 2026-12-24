// Serves chosen pages at a URL with no trailing slash.
//
// Astro's "directory" format writes <path>/index.html, and Cloudflare Pages answers /<path> for that
// with a redirect to /<path>/. For the landing page the address bar should read
// https://knowware.systems/of/intelligence, so after every other integration has read the page this
// moves it to <path>.html: Pages serves that file at /<path> and sends /<path>/ and /<path>.html back
// to /<path>. It must stay the LAST integration in astro.config.mjs.
import { mkdir, rename, rm, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export default function flatPages(paths) {
  return {
    name: 'knowware-flat-pages',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        for (const p of paths) {
          const from = join(root, p, 'index.html');
          const to = join(root, `${p}.html`);
          await mkdir(dirname(to), { recursive: true });
          await rename(from, to);
          // Drop the now-empty folder so /<path>/ is not served as a directory.
          const left = (await readdir(join(root, p))).filter((n) => !n.startsWith('._'));
          if (left.length === 0) await rm(join(root, p), { recursive: true, force: true });
          logger.info(`${p}/index.html -> ${p}.html`);
        }
      },
    },
  };
}
