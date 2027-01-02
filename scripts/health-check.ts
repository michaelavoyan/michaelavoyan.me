/**
 * Synthetic production health check for michaelavoyan.me.
 *
 * Read-only GET checks of the public site: prerendered HTML contract, core
 * static assets, resume PDF, robots/sitemap and the 404 response. Prints no
 * response bodies.
 *
 * Usage: node scripts/health-check.ts
 * Origin: https://michaelavoyan.me (HEALTH_URL may select the pages.dev host).
 */
import {missingCspHashes} from './csp.ts';
import {
  CANONICAL_ORIGIN,
  CheckLog,
  htmlProblems,
  resolveProductionOrigin,
} from './production-checks.ts';

const base = resolveProductionOrigin(process.env.HEALTH_URL);
const log = new CheckLog();
const USER_AGENT = 'michaelavoyan-me-health/1.0';

async function get(path: string, redirect: RequestRedirect = 'follow'): Promise<Response> {
  return fetch(`${base}${path}`, {
    method: 'GET',
    redirect,
    headers: {'user-agent': USER_AGENT, accept: '*/*'},
    signal: AbortSignal.timeout(15_000),
  });
}

async function check(name: string, run: () => Promise<string>): Promise<void> {
  try {
    log.record(name, true, await run());
  } catch (error) {
    log.record(name, false, error instanceof Error ? error.message : String(error));
  }
}

function expect(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

await check('root', async () => {
  const res = await get('/');
  expect(res.status === 200, `status ${String(res.status)}`);
  expect((res.headers.get('content-type') ?? '').includes('text/html'), 'not html');
  const html = await res.text();
  const problems = htmlProblems(html);
  expect(problems.length === 0, `html: ${problems.join(', ')}`);
  const absent = missingCspHashes(html, res.headers.get('content-security-policy') ?? '');
  expect(absent.length === 0, `CSP missing inline hashes: ${absent.join(', ')}`);
  return 'status=200 html=ok';
});

await check('assets', async () => {
  const expectations: readonly [string, RegExp][] = [
    ['/assets/og-image.jpg', /^image\/jpeg/],
    ['/assets/portrait-860.webp', /^image\/webp/],
    ['/assets/portrait-860.jpg', /^image\/jpeg/],
    ['/assets/logo-mark.png', /^image\/png/],
    ['/assets/fonts/bricolage-grotesque-latin.woff2', /^font\/woff2/],
    ['/assets/fonts/instrument-sans-latin.woff2', /^font\/woff2/],
    ['/favicon.ico', /^image\//],
    ['/apple-touch-icon.png', /^image\/png/],
  ];
  const failures: string[] = [];
  for (const [path, type] of expectations) {
    const res = await get(path);
    if (res.status !== 200) failures.push(`${path} status ${String(res.status)}`);
    const got = res.headers.get('content-type') ?? '';
    if (!type.test(got)) failures.push(`${path} content-type ${got || 'missing'}`);
  }
  expect(failures.length === 0, failures.join('; '));
  return `${String(expectations.length)} assets ok`;
});

await check('resume', async () => {
  const res = await get('/files/michael-avoyan-resume.pdf');
  expect(res.status === 200, `status ${String(res.status)}`);
  expect((res.headers.get('content-type') ?? '').startsWith('application/pdf'), 'not pdf');
  const size = (await res.arrayBuffer()).byteLength;
  expect(size > 10_000, `suspiciously small (${String(size)} bytes)`);
  return `status=200 bytes=${String(size)}`;
});

await check('robots+sitemap', async () => {
  const robots = await get('/robots.txt');
  const robotsBody = await robots.text();
  expect(robots.status === 200, `robots status ${String(robots.status)}`);
  expect(robotsBody.includes(`Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`), 'robots sitemap line');
  const sitemap = await get('/sitemap.xml');
  const sitemapBody = await sitemap.text();
  expect(sitemap.status === 200, `sitemap status ${String(sitemap.status)}`);
  expect(sitemapBody.includes(`<loc>${CANONICAL_ORIGIN}/</loc>`), 'sitemap loc');
  return 'robots + sitemap ok';
});

await check('404', async () => {
  const res = await get('/__health-missing-page__');
  expect(res.status === 404, `status ${String(res.status)}`);
  const body = await res.text();
  expect(body.includes('This page does not exist.'), '404 body');
  return 'status=404 body=ok';
});

log.report();
if (log.failed) process.exitCode = 1;
