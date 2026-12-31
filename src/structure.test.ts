import {readdirSync, readFileSync, statSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';

const srcDir = path.dirname(fileURLToPath(import.meta.url));

type Layer = 'features' | 'components' | 'shared' | 'styles';

const ALLOWED_RELATIVE: Record<Layer, readonly string[]> = {
  features: ['shared', 'components', 'styles'],
  components: ['shared', 'components', 'styles'],
  shared: [],
  styles: [],
};

const ALLOWED_PACKAGES: Record<Layer, readonly RegExp[]> = {
  features: [/^react(-dom)?(\/|$)/],
  components: [/^react(-dom)?(\/|$)/],
  shared: [],
  styles: [],
};

const TEST_ONLY_PACKAGES: readonly RegExp[] = [/^@testing-library\//, /^vitest(\/|$)/];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    return statSync(full).isDirectory() ? sourceFiles(full) : [full];
  });
}

/** Every static, side-effect and dynamic import specifier in a module. */
function importSpecifiers(code: string): string[] {
  const pattern =
    /\bfrom\s+['"]([^'"]+)['"]|^\s*import\s+['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/gm;
  return [...code.matchAll(pattern)]
    .map((match) => match[1] ?? match[2] ?? match[3])
    .filter((spec): spec is string => spec !== undefined);
}

function layerOf(relPath: string): {layer: Layer; owner: string} | null {
  const segments = relPath.split('/');
  const layer = segments[0];
  if (layer === 'features') {
    const owner = segments[1];
    return owner === undefined ? null : {layer, owner};
  }
  if (layer === 'components' || layer === 'shared' || layer === 'styles') {
    return {layer, owner: layer};
  }
  return null;
}

/**
 * Returns a violation description, or null when the import respects the layer rules.
 * `fromFile` is an absolute path under src/.
 */
export function evaluateImport(
  fromFile: string,
  specifier: string,
  srcRoot: string = srcDir,
): string | null {
  const relFrom = path.relative(srcRoot, fromFile).split(path.sep).join('/');
  const source = layerOf(relFrom);
  if (source === null) return null;

  if (!specifier.startsWith('.')) {
    const isTestFile = /\.test\.tsx?$/.test(relFrom);
    const allowedPatterns = isTestFile
      ? [...ALLOWED_PACKAGES[source.layer], ...TEST_ONLY_PACKAGES]
      : ALLOWED_PACKAGES[source.layer];
    const allowed = allowedPatterns.some((pattern) => pattern.test(specifier));
    return allowed ? null : `${relFrom} (${source.layer}) may not import package "${specifier}"`;
  }

  const resolved = path.resolve(path.dirname(fromFile), specifier);
  const relTo = path.relative(srcRoot, resolved).split(path.sep).join('/');
  if (relTo.startsWith('..')) {
    return `${relFrom} imports outside src/: "${specifier}"`;
  }
  const target = layerOf(relTo);

  if (source.layer === 'shared') {
    return target?.layer === 'shared'
      ? null
      : `${relFrom} (shared) may import only shared files: "${specifier}"`;
  }

  if (source.layer === 'features') {
    if (target?.layer === 'features') {
      return target.owner === source.owner
        ? null
        : `${relFrom} imports another feature: "${specifier}"`;
    }
    if (target !== null && ALLOWED_RELATIVE.features.includes(target.layer)) return null;
    return `${relFrom} (feature) may import only its own files, shared, components or styles: "${specifier}"`;
  }

  // components
  if (target !== null && ALLOWED_RELATIVE.components.includes(target.layer)) return null;
  return `${relFrom} (component) may import only components, shared or styles: "${specifier}"`;
}

describe('module boundaries', () => {
  it('enforces feature, component and shared import rules across src/', () => {
    const violations: string[] = [];
    for (const layer of ['features', 'components', 'shared'] as const) {
      for (const file of sourceFiles(path.join(srcDir, layer))) {
        if (!/\.(ts|tsx)$/.test(file) || file.endsWith('.d.ts')) continue;
        for (const specifier of importSpecifiers(readFileSync(file, 'utf8'))) {
          const violation = evaluateImport(file, specifier);
          if (violation !== null) violations.push(violation);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('guard self-check: catches side-effect, dynamic, traversal and cross-feature imports', () => {
    const root = '/repo/src';
    const hero = '/repo/src/features/hero/Hero.tsx';
    const footer = '/repo/src/features/site/SiteFooter.tsx';
    const button = '/repo/src/components/ButtonLink.tsx';
    const shared = '/repo/src/shared/site.ts';

    expect(evaluateImport(hero, './Hero.module.css', root)).toBeNull();
    expect(evaluateImport(hero, '../../shared/site', root)).toBeNull();
    expect(evaluateImport(hero, '../../components/cx', root)).toBeNull();
    expect(evaluateImport(hero, 'react', root)).toBeNull();
    expect(evaluateImport(hero, 'vitest', root)).toContain('package');
    expect(evaluateImport(hero, '@testing-library/react', root)).toContain('package');
    expect(evaluateImport(hero.replace('Hero.tsx', 'Hero.test.tsx'), 'vitest', root)).toBeNull();
    expect(
      evaluateImport(hero.replace('Hero.tsx', 'Hero.test.tsx'), '@testing-library/react', root),
    ).toBeNull();

    expect(evaluateImport(hero, '../../features/site/SiteFooter', root)).toContain(
      'another feature',
    );
    expect(evaluateImport(hero, '../../shared/../features/site/SiteFooter', root)).toContain(
      'another feature',
    );
    expect(evaluateImport(hero, '../../App', root)).toContain('may import only');
    expect(evaluateImport(hero, '/abs/path', root)).toContain('package');
    expect(evaluateImport(footer, '../hero/Hero', root)).toContain('another feature');

    expect(evaluateImport(button, '../../features/hero/Hero', root)).toContain('component');
    expect(evaluateImport(button, '../App', root)).toContain('component');
    expect(evaluateImport(button, '../shared/site', root)).toBeNull();

    expect(evaluateImport(shared, './other', root)).toBeNull();
    expect(evaluateImport(shared, '../components/cx', root)).toContain('shared');
    expect(evaluateImport(shared, 'react', root)).toContain('shared');
  });

  it('parses side-effect, re-export and dynamic import specifiers', () => {
    const code = [
      "import {useState} from 'react';",
      "import '../../features/hero/Hero';",
      "export {cx} from './cx';",
      "const lazy = import('./other');",
    ].join('\n');
    expect(importSpecifiers(code)).toEqual([
      'react',
      '../../features/hero/Hero',
      './cx',
      './other',
    ]);
  });
});
