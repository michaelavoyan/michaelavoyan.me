// @vitest-environment node
import {readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {
  CANONICAL_ORIGIN,
  CheckLog,
  cssAssetKind,
  headersForPath,
  htmlProblems,
  listLocalHtmlAssets,
  PAGES_ORIGIN,
  resolveChromePath,
  resolveProductionOrigin,
} from '../scripts/production-checks.ts';

const HEALTHY_HTML = `<!doctype html><html><head>
<title>Michael Avoyan — Hands-On Engineering Manager</title>
<link rel="canonical" href="https://michaelavoyan.me/" />
<meta property="og:image" content="https://michaelavoyan.me/assets/og-image.jpg" />
<script type="application/ld+json">{"@type": "Person"}</script>
</head><body>
<a class="skip-link" href="#main">Skip to content</a>
<div id="root"><main id="main"><h1 id="hero-title">Michael Avoyan</h1>
<section id="experience"></section><section id="expertise"></section><section id="work"></section>
<section id="writing"></section><section id="about"></section><section id="contact"></section></main></div>
<script type="module" src="/assets/index-abc.js"></script>
</body></html>`;

describe('htmlProblems', () => {
  it('accepts a healthy prerendered document', () => {
    expect(htmlProblems(HEALTHY_HTML)).toEqual([]);
  });

  it('reports each missing contract item', () => {
    expect(htmlProblems(HEALTHY_HTML.replace(/<title>[^<]+<\/title>/, ''))).toContain('title');
    expect(
      htmlProblems(HEALTHY_HTML.replace('https://michaelavoyan.me/"', 'https://example.com/"')),
    ).toContain('canonical');
    expect(htmlProblems(HEALTHY_HTML.replace('og-image.jpg', 'other.jpg'))).toContain('og image');
    expect(
      htmlProblems(
        HEALTHY_HTML.replace('<h1 id="hero-title">', '<h1>one</h1><h1 id="hero-title">'),
      ),
    ).toContain('h1 count 2');
    expect(htmlProblems(HEALTHY_HTML.replace('id="contact"', 'id="elsewhere"'))).toContain(
      'section contact',
    );
    expect(htmlProblems(HEALTHY_HTML.replace('class="skip-link"', 'class="skip"'))).toContain(
      'skip link',
    );
    expect(htmlProblems(HEALTHY_HTML.replace('"@type": "Person"', '"@type": "Thing"'))).toContain(
      'JSON-LD Person',
    );
    expect(
      htmlProblems(HEALTHY_HTML.replace(/<div id="root">[\s\S]*?<\/div>/, '<div id="root"></div>')),
    ).toContain('prerendered root');
  });
});

describe('resolveProductionOrigin', () => {
  it('defaults to the canonical origin', () => {
    expect(resolveProductionOrigin()).toBe(CANONICAL_ORIGIN);
    expect(resolveProductionOrigin('  ')).toBe(CANONICAL_ORIGIN);
  });

  it('accepts allowed origins with a trailing slash', () => {
    expect(resolveProductionOrigin('https://michaelavoyan.me/')).toBe(CANONICAL_ORIGIN);
    expect(resolveProductionOrigin('https://michaelavoyan-me.pages.dev/')).toBe(PAGES_ORIGIN);
  });

  it('rejects any other origin', () => {
    expect(() => resolveProductionOrigin('https://evil.example')).toThrow(/Unsupported/);
    expect(() => resolveProductionOrigin('http://michaelavoyan.me')).toThrow(/Unsupported/);
  });
});

describe('listLocalHtmlAssets', () => {
  it('collects deduplicated root-relative href, src and srcset paths', () => {
    const html = `
      <link rel="stylesheet" href="/assets/site.css">
      <link rel="preload" href="/assets/font.woff2">
      <img src="/assets/portrait.jpg" srcset="/assets/portrait-520.webp 520w, /assets/portrait-860.webp 860w">
      <a href="https://example.com">external</a><a href="/files/cv.pdf#page=1">cv</a><a href="#main">skip</a>
      <script src="/assets/app.js"></script>`;
    expect(listLocalHtmlAssets(html)).toEqual([
      '/assets/app.js',
      '/assets/font.woff2',
      '/assets/portrait-520.webp',
      '/assets/portrait-860.webp',
      '/assets/portrait.jpg',
      '/assets/site.css',
      '/files/cv.pdf',
    ]);
  });
});

describe('htmlProblems edge cases', () => {
  it('accepts reordered skip-link attributes and spaced JSON-LD', () => {
    const html = HEALTHY_HTML.replace(
      'class="skip-link" href="#main"',
      'href="#main" class="skip-link"',
    ).replace('"@type": "Person"', '"@type":"Person"');
    expect(htmlProblems(html)).toEqual([]);
  });
});

describe('listLocalHtmlAssets with srcset variants', () => {
  it('reads imagesrcset candidates and ignores data:, anchors and protocol-relative urls', () => {
    const html = `
      <link rel="preload" imagesrcset="/assets/portrait-520.webp 520w, /assets/portrait-860.webp 860w">
      <img src="//cdn.example/x.png" srcset="data:image/png;base64,AAAA 1x, /assets/extra.webp 2x">
      <a href="/cdn-cgi/l/email-protection#abc">email</a><script src="/cdn-cgi/scripts/email-decode.min.js"></script>
      <a href="#contact">contact</a><a href="mailto:x@example.com">mail</a>`;
    expect(listLocalHtmlAssets(html)).toEqual([
      '/assets/extra.webp',
      '/assets/portrait-520.webp',
      '/assets/portrait-860.webp',
    ]);
  });
});

describe('CheckLog', () => {
  it('tracks failures and reports each check', () => {
    const log = new CheckLog();
    expect(log.failed).toBe(false);
    log.record('ok-check', true, 'detail');
    expect(log.failed).toBe(false);
    log.record('bad-check', false, 'failure');
    expect(log.failed).toBe(true);
    expect(log.items).toEqual([
      {name: 'ok-check', ok: true, detail: 'detail'},
      {name: 'bad-check', ok: false, detail: 'failure'},
    ]);
  });
});

describe('resolveChromePath', () => {
  it('uses CHROME_PATH when set and the macOS default otherwise', () => {
    expect(resolveChromePath({CHROME_PATH: '/custom/chrome'})).toBe('/custom/chrome');
    expect(resolveChromePath({})).toBe(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    );
  });
});

describe('cssAssetKind', () => {
  it('classifies fonts, images and other css assets, ignoring query and hash', () => {
    expect(cssAssetKind('/assets/fonts/instrument-sans-latin.woff2')).toBe('font');
    expect(cssAssetKind('/assets/fonts/font.woff?v=2')).toBe('font');
    expect(cssAssetKind('/assets/logo-white.png')).toBe('image');
    expect(cssAssetKind('/assets/og-image.jpg#crop')).toBe('image');
    expect(cssAssetKind('/assets/sprite.svg')).toBe('image');
    expect(cssAssetKind('/cdn-cgi/scripts/email-decode.min.js')).toBe('other');
    expect(cssAssetKind('/assets/no-extension')).toBe('other');
  });
});

describe('headersForPath', () => {
  const headersFile = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');

  it('gives /files/* a revalidating cache policy and keeps the site security headers', () => {
    const pdf = headersForPath(headersFile, '/files/michael-avoyan-resume.pdf');
    expect(pdf['cache-control']).toBe('public, max-age=0, must-revalidate');
    expect(pdf['x-content-type-options']).toBe('nosniff');
    expect(pdf['content-security-policy']).toContain("default-src 'self'");
  });

  it('leaves other paths on the default cache policy with the global headers', () => {
    const asset = headersForPath(headersFile, '/assets/index-abc.js');
    expect(asset['cache-control']).toBeUndefined();
    expect(asset['x-frame-options']).toBe('DENY');
    const home = headersForPath(headersFile, '/');
    expect(home['cache-control']).toBeUndefined();
    expect(home['strict-transport-security']).toContain('max-age=');
  });

  it('handles exact patterns, blank lines and missing files', () => {
    const text = '/exact\n  X-Test: one\n\n/other/*\n  X-Test: two\n';
    expect(headersForPath(text, '/exact')).toEqual({'x-test': 'one'});
    expect(headersForPath(text, '/other/a')).toEqual({'x-test': 'two'});
    expect(headersForPath(text, '/missing')).toEqual({});
  });
});
