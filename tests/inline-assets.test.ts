// @vitest-environment node
import {readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {
  THEME_SCRIPT_TAG,
  inlineScriptHash,
  inlineStyleHash,
  inlineStylesheet,
  inlineThemeScript,
  stylesheetHref,
  withCspHash,
} from '../scripts/inline-assets.ts';

const themeScript = readFileSync('public/theme.js', 'utf8');
const headers = readFileSync('public/_headers', 'utf8');
const builtHtml = `<head>${THEME_SCRIPT_TAG}
    <link rel="stylesheet" crossorigin href="/assets/index-abc.css">
  </head>`;

describe('inlineThemeScript', () => {
  it('replaces the external theme tag with the exact script text', () => {
    const html = `<head>${THEME_SCRIPT_TAG}</head>`;
    const result = inlineThemeScript(html, themeScript);
    expect(result).toBe(`<head><script>${themeScript}</script></head>`);
    expect(result).not.toContain(THEME_SCRIPT_TAG);
  });

  it('fails when the theme tag is missing or the script would close its element', () => {
    expect(() => inlineThemeScript('<head></head>', themeScript)).toThrow(/Expected/);
    expect(() => inlineThemeScript(`<head>${THEME_SCRIPT_TAG}</head>`, 'x</script>')).toThrow(
      /must not contain/,
    );
  });
});

describe('inlineStylesheet', () => {
  it('finds the Vite stylesheet and replaces its link at the same indentation', () => {
    expect(stylesheetHref(builtHtml)).toBe('/assets/index-abc.css');
    const result = inlineStylesheet(builtHtml, 'body{margin:0}');
    expect(result).toContain('    <style>body{margin:0}</style>');
    expect(result).not.toContain('rel="stylesheet"');
  });

  it('fails when the stylesheet link is missing or the CSS would close its element', () => {
    expect(() => stylesheetHref('<head></head>')).toThrow(/Expected a stylesheet/);
    expect(() => inlineStylesheet('<head></head>', '')).toThrow(/Expected a stylesheet/);
    expect(() => inlineStylesheet(builtHtml, 'x</style>')).toThrow(/must not contain/);
  });
});

describe('inline hashes', () => {
  it('computes base64 sha256 CSP sources for script and style text', () => {
    expect(inlineScriptHash('abc')).toBe("'sha256-ungWv48Bz+pBQUDeXa4iI7ADYaOWF3qctBD/YfIAFa0='");
    expect(inlineStyleHash('abc')).toBe(inlineScriptHash('abc'));
  });
});

describe('withCspHash', () => {
  it('adds each hash to its own directive and is idempotent', () => {
    const scriptHash = inlineScriptHash(themeScript);
    const styleHash = inlineStyleHash('body{margin:0}');
    const script = withCspHash(headers, 'script-src', scriptHash);
    expect(script).toContain(
      `script-src 'self' https://static.cloudflareinsights.com ${scriptHash};`,
    );
    expect(script).toContain("style-src 'self';");
    const both = withCspHash(script, 'style-src', styleHash);
    expect(both).toContain(`style-src 'self' ${styleHash};`);
    expect(withCspHash(both, 'script-src', scriptHash)).toBe(both);
  });

  it('fails when the CSP directive is absent', () => {
    expect(() =>
      withCspHash("Content-Security-Policy: default-src 'self'", 'script-src', "'sha256-x'"),
    ).toThrow(/CSP is missing script-src/);
  });
});
