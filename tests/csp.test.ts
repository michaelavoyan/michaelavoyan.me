// @vitest-environment node
import {describe, expect, it} from 'vitest';
import {
  cspSourceHash,
  inlineScriptBlocks,
  inlineScriptCspHashes,
  inlineStyleBlocks,
  inlineStyleCspHashes,
  missingCspHashes,
} from '../scripts/csp.ts';

const ABC_HASH = "'sha256-ungWv48Bz+pBQUDeXa4iI7ADYaOWF3qctBD/YfIAFa0='";
const DEF_HASH = "'sha256-y4N5rCCYqhZQKeOTilHaC87PwAj9Z5X0AReGR/lsWzQ='";

describe('cspSourceHash', () => {
  it('computes the base64 sha256 CSP source for exact text', () => {
    expect(cspSourceHash('abc')).toBe(ABC_HASH);
    expect(cspSourceHash('def')).toBe(DEF_HASH);
  });
});

describe('inlineScriptBlocks', () => {
  it('collects executable inline scripts, including attributed and module scripts', () => {
    const html = [
      '<script>abc</script>',
      '<script type="module">def</script>',
      "<script type='text/javascript'>abc</script>",
      '<script type="application/javascript; charset=utf-8">def</script>',
      '<script type="">abc</script>',
      '<script src="/theme.js">ignored</script>',
      '<script type="application/ld+json">{"@type":"Thing"}</script>',
      '<script type="importmap">{"imports":{}}</script>',
      '<script></script>',
    ].join('');
    expect(inlineScriptBlocks(html)).toEqual(['abc', 'def', 'abc', 'def', 'abc']);
  });
});

describe('inlineStyleBlocks', () => {
  it('collects style blocks with or without attributes', () => {
    const html = '<style>abc</style><style media="all">def</style><style></style>';
    expect(inlineStyleBlocks(html)).toEqual(['abc', 'def']);
  });
});

describe('missingCspHashes', () => {
  it('requires each inline hash in its own CSP directive', () => {
    const html = '<script>abc</script><style>def</style>';
    expect(inlineScriptCspHashes(html)).toEqual([ABC_HASH]);
    expect(inlineStyleCspHashes(html)).toEqual([DEF_HASH]);
    expect(missingCspHashes(html, "script-src 'self'; style-src 'self'")).toEqual([
      ABC_HASH,
      DEF_HASH,
    ]);
    expect(missingCspHashes(html, `script-src 'self' ${ABC_HASH}; style-src 'self'`)).toEqual([
      DEF_HASH,
    ]);
    expect(missingCspHashes(html, `script-src 'self'; style-src 'self' ${DEF_HASH}`)).toEqual([
      ABC_HASH,
    ]);
    expect(
      missingCspHashes(html, `script-src 'self' ${ABC_HASH}; style-src 'self' ${DEF_HASH}`),
    ).toEqual([]);
  });

  it('reports attributed inline scripts and styles missing from the CSP', () => {
    const html = '<script type="module">abc</script><style media="print">def</style>';
    expect(missingCspHashes(html, "script-src 'self'; style-src 'self'")).toEqual([
      ABC_HASH,
      DEF_HASH,
    ]);
  });

  it('ignores data scripts and external scripts', () => {
    const html =
      '<script type="application/ld+json">{"a":1}</script><script src="/theme.js"></script>';
    expect(missingCspHashes(html, "script-src 'self'; style-src 'self'")).toEqual([]);
  });
});
