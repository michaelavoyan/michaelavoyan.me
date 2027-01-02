/**
 * Read-only production smoke check for the live michaelavoyan.me site.
 *
 * Verifies routes, redirects, security headers, metadata, JSON-LD, robots,
 * sitemap, static assets, the resume PDF, the 404 page and (unless
 * --no-browser) the hydrated page in Chrome. It only issues same-origin GET
 * requests: it never submits forms or mutates anything.
 *
 * Origin: https://michaelavoyan.me (PRODUCTION_URL may select
 * https://michaelavoyan-me.pages.dev only when the custom domain is not resolvable).
 * Usage: node scripts/production-smoke.ts [--no-browser]
 */
import puppeteer from 'puppeteer-core';
import {inlineStyleBlocks, missingCspHashes} from './csp.ts';
import {
  CANONICAL_ORIGIN,
  CheckLog,
  cssAssetKind,
  htmlProblems,
  listLocalHtmlAssets,
  resolveChromePath,
  resolveProductionOrigin,
} from './production-checks.ts';

const base = resolveProductionOrigin(process.env.PRODUCTION_URL);
const noBrowser = process.argv.includes('--no-browser');
const log = new CheckLog();
const USER_AGENT = 'michaelavoyan-me-production-smoke/1.0';

async function get(path: string, redirect: RequestRedirect = 'manual'): Promise<Response> {
  return fetch(path.startsWith('http') ? path : `${base}${path}`, {
    method: 'GET',
    redirect,
    headers: {'user-agent': USER_AGENT, accept: 'text/html,application/xhtml+xml,*/*;q=0.8'},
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

const REQUIRED_HEADERS: readonly [string, RegExp][] = [
  ['content-security-policy', /default-src 'self'/],
  ['strict-transport-security', /max-age=\d+/],
  ['x-content-type-options', /^nosniff$/i],
  ['x-frame-options', /^(DENY|SAMEORIGIN)$/i],
  ['referrer-policy', /^strict-origin-when-cross-origin$/i],
  ['permissions-policy', /camera=\(\)/],
];

let rootHtml = '';

await check('root', async () => {
  const res = await get('/');
  rootHtml = await res.text();
  expect(res.status === 200, `status ${String(res.status)}`);
  expect((res.headers.get('content-type') ?? '').includes('text/html'), 'not html');
  const headerFailures = REQUIRED_HEADERS.filter(([name, pattern]) => {
    const value = res.headers.get(name) ?? '';
    return !pattern.test(value);
  }).map(([name]) => name);
  expect(headerFailures.length === 0, `missing headers: ${headerFailures.join(', ')}`);
  const problems = htmlProblems(rootHtml);
  expect(problems.length === 0, `html: ${problems.join(', ')}`);
  const absent = missingCspHashes(rootHtml, res.headers.get('content-security-policy') ?? '');
  expect(absent.length === 0, `CSP missing inline hashes: ${absent.join(', ')}`);
  expect(!/x-powered-by/i.test([...res.headers.keys()].join(',')), 'x-powered-by present');
  return 'status=200 html=ok headers=ok';
});

if (base === CANONICAL_ORIGIN) {
  await check('http->https', async () => {
    const res = await get('http://michaelavoyan.me/');
    expect([301, 308].includes(res.status), `status ${String(res.status)}`);
    const location = res.headers.get('location') ?? '';
    expect(location.startsWith('https://michaelavoyan.me/'), `location ${location || 'missing'}`);
    return `status=${String(res.status)} location=${location}`;
  });

  await check('www->apex', async () => {
    const probe = '/__www_probe__?x=1&y=2';
    const expected = `https://michaelavoyan.me${probe}`;
    const res = await get(`https://www.michaelavoyan.me${probe}`);
    expect([301, 308].includes(res.status), `status ${String(res.status)}`);
    const location = res.headers.get('location') ?? '';
    expect(location === expected, `location ${location || 'missing'} (expected ${expected})`);
    return `status=${String(res.status)} location=${location}`;
  });
} else {
  log.record('redirects', true, 'skipped (testing pages.dev origin)');
}

await check('html assets', async () => {
  const failures: string[] = [];
  const assets = listLocalHtmlAssets(rootHtml);
  expect(assets.length >= 8, `only ${String(assets.length)} local assets found`);
  for (const path of assets) {
    const res = await get(path);
    if (res.status !== 200) failures.push(`${path} status ${String(res.status)}`);
    const type = res.headers.get('content-type') ?? '';
    if (path.endsWith('.css') && !type.includes('text/css')) {
      failures.push(`${path} content-type ${type || 'missing'}`);
    }
    if (path.endsWith('.js') && !type.includes('javascript')) {
      failures.push(`${path} content-type ${type || 'missing'}`);
    }
    await res.arrayBuffer();
  }
  expect(failures.length === 0, failures.join('; '));
  return `${String(assets.length)} assets ok`;
});

await check('css assets', async () => {
  const cssSources = inlineStyleBlocks(rootHtml);
  const cssPaths = listLocalHtmlAssets(rootHtml).filter((path) => path.endsWith('.css'));
  expect(cssSources.length + cssPaths.length >= 1, 'no stylesheet found');
  for (const cssPath of cssPaths) {
    cssSources.push(await (await get(cssPath)).text());
  }
  const failures: string[] = [];
  let count = 0;
  let fonts = 0;
  for (const css of cssSources) {
    for (const match of css.matchAll(/url\((['"]?)(\/[^'")]+)\1\)/g)) {
      const asset = match[2];
      if (asset === undefined) continue;
      count += 1;
      const res = await get(asset);
      if (res.status !== 200) failures.push(`${asset} status ${String(res.status)}`);
      const type = res.headers.get('content-type') ?? '';
      const kind = cssAssetKind(asset);
      if (kind === 'font') {
        fonts += 1;
        if (!type.startsWith('font/')) failures.push(`${asset} content-type ${type || 'missing'}`);
      } else if (kind === 'image') {
        if (!type.startsWith('image/')) failures.push(`${asset} content-type ${type || 'missing'}`);
      }
    }
  }
  expect(fonts >= 2, `only ${String(fonts)} css font assets found`);
  expect(failures.length === 0, failures.join('; '));
  return `${String(count)} css assets ok (${String(fonts)} fonts)`;
});

await check('resume', async () => {
  const pdf = await get('/files/michael-avoyan-resume.pdf');
  expect(pdf.status === 200, `pdf status ${String(pdf.status)}`);
  expect((pdf.headers.get('content-type') ?? '').startsWith('application/pdf'), 'pdf type');
  return 'resume 200 application/pdf';
});

await check('404 page', async () => {
  const missing = await get('/__production-missing-page__');
  expect(missing.status === 404, `missing status ${String(missing.status)}`);
  const csp = missing.headers.get('content-security-policy') ?? '';
  expect(csp.includes("default-src 'self'"), '404 missing CSP header');
  const body = await missing.text();
  expect(body.includes('This page does not exist.'), 'missing body');
  expect(!body.includes('<style'), '404 uses inline style blocked by CSP');
  expect(body.includes('href="/404.css"'), '404 missing external stylesheet');
  const css = await get('/404.css');
  expect(css.status === 200, `404.css status ${String(css.status)}`);
  expect((css.headers.get('content-type') ?? '').includes('text/css'), '404.css type');
  return 'status=404 csp=ok css=ok';
});

await check('robots+sitemap', async () => {
  const robots = await get('/robots.txt');
  const robotsBody = await robots.text();
  expect(robots.status === 200, `robots status ${String(robots.status)}`);
  expect(robotsBody.includes(`Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`), 'robots sitemap');
  const sitemap = await get('/sitemap.xml');
  const sitemapBody = await sitemap.text();
  expect(sitemap.status === 200, `sitemap status ${String(sitemap.status)}`);
  expect(sitemapBody.includes(`<loc>${CANONICAL_ORIGIN}/</loc>`), 'sitemap loc');
  expect(!sitemapBody.includes('github.io'), 'sitemap has stale github.io url');
  return 'robots + sitemap ok';
});

if (noBrowser) {
  log.record('browser', true, 'skipped (--no-browser)');
} else {
  await check('browser', async () => {
    const browser = await puppeteer.launch({
      executablePath: resolveChromePath(),
      headless: true,
    });
    try {
      const page = await browser.newPage();
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(String(error)));
      await page.setViewport({width: 390, height: 844, deviceScaleFactor: 1});
      const response = await page.goto(base + '/', {waitUntil: 'networkidle0'});
      await page.evaluate(() => document.fonts.ready);
      const status = response?.status() ?? 0;
      expect(status === 200, `browser status ${String(status)}`);
      const state = await page.evaluate(() => ({
        title: document.title,
        h1: (document.querySelector('h1')?.textContent ?? '').trim(),
        sections: ['experience', 'expertise', 'work', 'writing', 'about', 'contact'].filter(
          (id) => document.getElementById(id) !== null,
        ).length,
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        navSections: document.querySelectorAll('nav a[href^="#"]').length,
      }));
      expect(state.title === 'Michael Avoyan — Software Engineering Leader', 'title');
      expect(state.h1 === 'Michael Avoyan', `h1 "${state.h1}"`);
      expect(state.sections === 6, `sections ${String(state.sections)}`);
      expect(state.navSections === 5, `nav links ${String(state.navSections)}`);
      expect(!state.overflow, 'horizontal overflow at 390px');
      expect(errors.length === 0, `console: ${errors.slice(0, 3).join(' | ')}`);
      return 'rendered ok, 6 sections, no console errors, no mobile overflow';
    } finally {
      await browser.close();
    }
  });
}

log.report();
if (log.failed) process.exitCode = 1;
