/**
 * The built site on this computer, talking to a server that is not the live one:
 *
 *   DRY_RUN_SERVER=https://<the test server> pnpm dry-run
 *
 * then open http://localhost:4460. DRY_RUN_SERVER is the only setting.
 *
 * It builds the site into node_modules/.dry-run, never dist/, with its own address
 * as the API, and passes the waiting list's calls on to that server. (A browser
 * here cannot call it directly: the server answers pages on getmine.ai alone.) A
 * normal build reads none of this.
 *
 * A server that is not live sends emails that open its own pages. To walk the
 * site's instead, keep the link's fragment (#token=…) and open it after
 * http://localhost:4460/join/confirm, /join/accept or /join/leave; or run that
 * server with JOIN_PAGES_URL=http://localhost:4460/join.
 */
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = 4460;
const here = `http://localhost:${PORT}`;
const root = fileURLToPath(new URL('../', import.meta.url));
const out = resolve(root, 'node_modules/.dry-run');

let server;
try {
  server = new URL(process.env.DRY_RUN_SERVER ?? '');
} catch {
  console.error('Set DRY_RUN_SERVER to the server to use, for example DRY_RUN_SERVER=http://localhost:8090');
  process.exit(1);
}
if (server.hostname === 'api.getmine.ai') {
  console.error('DRY_RUN_SERVER is the live server. A dry run uses another one.');
  process.exit(1);
}

const build = spawnSync('pnpm', ['exec', 'astro', 'build', '--outDir', out], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, PUBLIC_REQUEST_SUBMITTED_ENDPOINT: here, PUBLIC_SITE_METRICS_ENDPOINT: '' },
});
if (build.status !== 0) process.exit(build.status ?? 1);

/** The calls the waiting list makes, and nothing else. */
const CALLS = /^\/(?:api\/v1\/onboarding\/(?:availability|join|join\/offer|offer|offer\/accept|withdraw)|onboarding\/verify(?:\/resend)?)$/;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.woff2': 'font/woff2', '.mp4': 'video/mp4',
};

async function passOn(request, response, path) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const answer = await fetch(new URL(path, server), {
    method: request.method,
    ...(request.method === 'POST' && { body: Buffer.concat(chunks), headers: { 'Content-Type': 'application/json' } }),
  });
  response.writeHead(answer.status, {
    'Content-Type': answer.headers.get('content-type') ?? 'application/json',
    'Cache-Control': answer.headers.get('cache-control') ?? 'no-store',
  });
  response.end(Buffer.from(await answer.arrayBuffer()));
}

/** A page at its address with or without a trailing slash, as GitHub Pages serves them. */
async function serve(response, path) {
  const name = path === '/' ? '/index' : path.replace(/\/$/, '');
  for (const file of [name, `${name}.html`]) {
    const full = resolve(out, `.${file}`);
    if (!full.startsWith(out + sep)) break;
    const body = await readFile(full).catch(() => undefined);
    if (!body) continue;
    response.writeHead(200, { 'Content-Type': TYPES[extname(full)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(body);
    return;
  }
  response.writeHead(404, { 'Content-Type': TYPES['.html'] });
  response.end(await readFile(resolve(out, '404.html')));
}

createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url ?? '/', here).pathname);
    await (CALLS.test(path) ? passOn(request, response, path) : serve(response, path));
  } catch {
    response.writeHead(502).end();
  }
}).listen(PORT, 'localhost', () => console.log(`The site is at ${here}, using ${server.origin}. Ctrl-C stops it.`));
