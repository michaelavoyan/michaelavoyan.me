// Dev-only QA: screenshots, overflow, console errors, link checks and axe-core.
// Usage: npm run build && (python3 -m http.server 3000 --directory dist &) && npm run qa
import puppeteer from 'puppeteer-core';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const axeSource = require('axe-core').source;

const BASE = 'http://localhost:3000';
const CHROME =
  process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--hide-scrollbars'],
});

const report = {overflow: [], nameOverflow: [], consoleErrors: [], axe: [], print: [], links: []};

// 1. Overflow + console errors at several widths.
for (const width of [320, 390, 768, 901, 1000, 1024, 1440]) {
  const page = await browser.newPage();
  await page.setViewport({width, height: 900, deviceScaleFactor: 1});
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(BASE + '/', {waitUntil: 'load'});
  await page.evaluate(() => document.fonts.ready);
  const m = await page.evaluate(() => {
    const doc = document.documentElement;
    const offenders = [];
    if (doc.scrollWidth > doc.clientWidth + 1) {
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.right > doc.clientWidth + 1 && r.width > 0) {
          offenders.push({
            tag: el.tagName.toLowerCase(),
            cls: String(el.className).slice(0, 50),
            right: Math.round(r.right),
          });
        }
      }
    }
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      offenders: offenders.slice(0, 6),
    };
  });
  if (m.scrollWidth > m.clientWidth + 1) report.overflow.push({width, ...m});
  const nameFit = await page.evaluate(() => {
    const el = document.querySelector('h1');
    if (!el) return null;
    return {scrollWidth: el.scrollWidth, clientWidth: el.clientWidth};
  });
  if (nameFit && nameFit.scrollWidth > nameFit.clientWidth + 1) {
    report.nameOverflow.push({width, ...nameFit});
  }
  if (errors.length) report.consoleErrors.push({width, errors});
  await page.close();
}

// 2. Screenshots.
for (const [label, width, height] of [
  ['desktop', 1440, 1000],
  ['mobile', 390, 844],
  ['mobile-sm', 320, 700],
  ['tablet', 820, 1100],
]) {
  const page = await browser.newPage();
  await page.setViewport({width, height, deviceScaleFactor: 1});
  await page.emulateMediaFeatures([{name: 'prefers-reduced-motion', value: 'reduce'}]);
  await page.goto(BASE + '/', {waitUntil: 'load'});
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: `/tmp/qa-${label}-viewport.png`});
  await page.screenshot({path: `/tmp/qa-${label}-full.png`, fullPage: true});
  await page.close();
}

// 3. axe-core (WCAG 2.0/2.1/2.2 A + AA).
for (const [label, width, height] of [
  ['desktop', 1440, 1000],
  ['mobile', 390, 844],
]) {
  const page = await browser.newPage();
  await page.setViewport({width, height});
  await page.goto(BASE + '/', {waitUntil: 'load'});
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 900)); // let the hero entrance finish before axe reads opacity
  await page.evaluate(axeSource);
  const res = await page.evaluate(
    async () =>
      await window.axe.run(document, {
        runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']},
      }),
  );
  for (const v of res.violations) {
    report.axe.push({
      label,
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.length,
      target: v.nodes[0]?.target?.join(' '),
    });
  }
  await page.close();
}

// 3b. Print media: chrome hidden, work band readable ink-on-white.
{
  const page = await browser.newPage();
  await page.setViewport({width: 1440, height: 1000});
  await page.goto(BASE + '/', {waitUntil: 'load'});
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMediaType('print');
  const result = await page.evaluate(() => {
    const style = (selector) => {
      const el = document.querySelector(selector);
      return el ? getComputedStyle(el) : null;
    };
    const ink = 'rgb(15, 30, 54)';
    const problems = [];
    if (style('header')?.display !== 'none') problems.push('header visible in print');
    if (style('footer')?.display !== 'none') problems.push('footer visible in print');
    if (style('.skip-link')?.display !== 'none') problems.push('skip link visible in print');
    if (style('#work h2')?.color !== ink) problems.push('work heading not ink in print');
    if (style('#work h2 + p')?.color !== ink) problems.push('work lead not ink in print');
    return problems;
  });
  report.print = result;
  await page.close();
}

// 4. Internal links and asset requests.
{
  const page = await browser.newPage();
  const bad = [];
  page.on('response', (r) => {
    const u = r.url();
    if (u.startsWith(BASE) && r.status() >= 400) bad.push({url: u, status: r.status()});
  });
  await page.setViewport({width: 1440, height: 1000});
  await page.goto(BASE + '/', {waitUntil: 'load'});
  await page.evaluate(() => document.fonts.ready);
  // force lazy images to load
  await page.evaluate(async () => {
    for (const img of document.querySelectorAll('img[loading="lazy"]')) img.loading = 'eager';
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise((r) => setTimeout(r, 500));
  });
  const hrefs = await page.evaluate(() =>
    [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
  );
  const internal = [
    ...new Set(
      hrefs.filter(
        (h) =>
          h.startsWith('#') ||
          (!h.startsWith('http') && !h.startsWith('mailto:') && !h.startsWith('tel:')),
      ),
    ),
  ];
  for (const href of internal) {
    if (href.startsWith('#')) {
      const ok = await page.evaluate((id) => !!document.querySelector(id), href);
      if (!ok) report.links.push({href, reason: 'missing anchor'});
    } else {
      const path = new URL(href, BASE + '/').pathname;
      const res = await page.evaluate(async (u) => (await fetch(u)).status, path);
      if (res !== 200) report.links.push({href, status: res});
    }
  }
  report.links.push(...bad.map((b) => ({href: b.url, status: b.status})));
  await page.close();
}

await browser.close();
console.log(JSON.stringify(report, null, 2));

const problemCount = Object.values(report).reduce((total, list) => total + list.length, 0);
if (problemCount > 0) process.exitCode = 1;
