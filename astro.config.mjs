import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import securityHeaders from './integrations/security-headers.mjs';
import readerGate from './integrations/reader-gate.mjs';
import agentMarkdown from './integrations/agent-markdown.mjs';
import socialCards from './integrations/social-cards.mjs';
import flatPages from './integrations/flat-pages.mjs';

export default defineConfig({
  site: 'https://knowware.systems',
  output: 'static',
  compressHTML: true,
  integrations: [
    sitemap({
      filter: (page) => !/\/read\/(\d{2}|x)\/full\/?$/.test(page),
      // The landing page is served without a trailing slash (integrations/flat-pages.mjs).
      serialize: (item) => ({ ...item, url: item.url.replace(/\/of\/intelligence\/$/, '/of/intelligence') }),
    }),
    agentMarkdown(),
    securityHeaders(),
    readerGate(),
    socialCards(),
    // Last: it moves a page that the integrations above still read.
    flatPages(['/of/intelligence']),
  ],
  build: {
    format: 'directory',
  },
  redirects: {
    // The home address is /of/intelligence. A real 302 comes from public/_redirects on Cloudflare Pages;
    // this is the static fallback (a meta-refresh page) elsewhere. Kept temporary (302) so it is easy to undo.
    '/': '/of/intelligence',
    '/read.html': '/read',
    '/order.html': '/order',
    '/rules.html': '/rules',
    '/colophon.html': '/colophon',
    '/contribute.html': '/contribute',
    // Browsers and feed readers get a real 301 from public/_redirects on
    // Cloudflare Pages; this is the static fallback elsewhere.
    '/feed': '/feed.xml',
  },
});
