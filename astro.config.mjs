// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The press pages stay out of the sitemap until src/data/press.ts publishes
// them (the routes themselves render the not-found page until then).
const pressPublished = /export const pressPublished = true;/.test(
  readFileSync(new URL('./src/data/press.ts', import.meta.url), 'utf8'),
);

// Static marketing site for getmine.ai.
// `site` powers absolute canonical URLs; output is static by default and the
// build emits a plain dist/ that GitHub Pages serves (CNAME ships via public/).
export default defineConfig({
  site: 'https://getmine.ai',
  // 'file' keeps every published address exactly as it is (Brevo lands on
  // /welcome.html — an external contract). The one trailing-slash gap this
  // leaves, /beta/ (and /pkb/) 404ing, is closed by a targeted alias the build
  // writes (scripts/alias-beta-dir.mjs), not by changing every route's shape.
  build: { format: 'file' },
  integrations: [
    sitemap({
      serialize: item => ({ ...item, url: item.url.replace(/\/website$/, '/website/') }),
      // /pkb is reached only through PKB's link (src/pages/pkb.astro).
      filter: (page) =>
        !/\/(?:invite|meet-mina)(?:\.html)?\/?$/.test(page) &&
        !page.endsWith('/download') &&
        !page.endsWith('/pkb') &&
        // Reached through the site's own buttons and emailed links while the list is open.
        !/\/(?:join|help)(?:\/|$)/.test(page) &&
        (pressPublished || !/\/press(\/|$)/.test(page)),
    }),
  ],
  // Default dev/preview port (matches the sibling getmine app).
  server: { port: 3000 },
});
