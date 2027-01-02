/**
 * Pure helpers shared by the read-only production checks and their tests.
 * No network or DOM access here.
 */
import {createHash} from 'node:crypto';

export type ProductionOrigin = 'https://michaelavoyan.me' | 'https://michaelavoyan-me.pages.dev';

export const CANONICAL_ORIGIN: ProductionOrigin = 'https://michaelavoyan.me';
export const PAGES_ORIGIN: ProductionOrigin = 'https://michaelavoyan-me.pages.dev';
export const ALLOWED_ORIGINS: readonly ProductionOrigin[] = [CANONICAL_ORIGIN, PAGES_ORIGIN];

export interface CheckResult {
  name: string;
  ok: boolean;
  detail: string;
}

export class CheckLog {
  private readonly results: CheckResult[] = [];

  record(name: string, ok: boolean, detail: string): void {
    this.results.push({name, ok, detail});
  }

  get failed(): boolean {
    return this.results.some((result) => !result.ok);
  }

  get items(): readonly CheckResult[] {
    return this.results;
  }

  report(): void {
    for (const result of this.results) {
      console.log(`${result.ok ? 'ok' : 'FAIL'} ${result.name}: ${result.detail}`);
    }
  }
}

/** Resolve the origin to test. Empty means canonical; an unknown origin is rejected. */
export function resolveProductionOrigin(raw?: string): ProductionOrigin {
  const value = (raw ?? '').trim().replace(/\/+$/, '');
  if (value === '') return CANONICAL_ORIGIN;
  const match = ALLOWED_ORIGINS.find((origin) => origin === value);
  if (match === undefined) {
    throw new Error(
      `Unsupported production origin "${value}"; allowed: ${ALLOWED_ORIGINS.join(', ')}`,
    );
  }
  return match;
}

export function resolveChromePath(
  env: Readonly<Record<string, string | undefined>> = process.env,
): string {
  const configured = env.CHROME_PATH?.trim();
  return configured && configured !== ''
    ? configured
    : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
}

/** Root-relative asset paths referenced by the built HTML (href, src, srcset/imagesrcset). */
export function listLocalHtmlAssets(html: string): string[] {
  const paths = new Set<string>();
  const add = (value: string): void => {
    const path = value.trim().split(' ')[0];
    if (path === undefined) return;
    const clean = path.split('#')[0]?.split('?')[0] ?? '';
    if (
      clean.startsWith('/') &&
      !clean.startsWith('//') &&
      !clean.startsWith('/cdn-cgi/') &&
      clean !== '/'
    ) {
      paths.add(clean);
    }
  };
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (match[1] !== undefined) add(match[1]);
  }
  for (const match of html.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/g)) {
    if (match[1] === undefined) continue;
    for (const candidate of match[1].split(',')) add(candidate);
  }
  return [...paths].sort();
}

/** Problems in the prerendered HTML contract (empty array = healthy). */
export function htmlProblems(html: string): string[] {
  const problems: string[] = [];
  const title = '<title>Michael Avoyan — Software Engineering Leader</title>';
  if (!html.includes(title)) problems.push('title');
  if (!html.includes('<link rel="canonical" href="https://michaelavoyan.me/"'))
    problems.push('canonical');
  if (!/<meta\s+name="description"\s+content="[^"]{40,}"/.test(html)) {
    problems.push('description');
  }
  if (!/<meta\s+name="robots"\s+content="index, follow/.test(html)) {
    problems.push('robots meta');
  }
  if (!html.includes('property="og:title"')) problems.push('og title');
  if (
    !html.includes('property="og:image" content="https://michaelavoyan.me/assets/og-image.jpg"')
  ) {
    problems.push('og image');
  }
  if (!html.includes('name="twitter:card"')) problems.push('twitter card');
  const h1Count = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1Count !== 1) problems.push(`h1 count ${String(h1Count)}`);
  for (const id of ['experience', 'expertise', 'work', 'writing', 'about', 'contact']) {
    if (!html.includes(`id="${id}"`)) problems.push(`section ${id}`);
  }
  if (!/class="skip-link"[^>]*href="#main"|href="#main"[^>]*class="skip-link"/.test(html)) {
    problems.push('skip link');
  }
  const ldScripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((match) => match[1])
    .filter((value): value is string => value !== undefined);
  if (ldScripts.length === 0) {
    problems.push('JSON-LD script');
  } else {
    const types = new Set<string>();
    let parsed = true;
    const collectTypes = (value: unknown): void => {
      if (Array.isArray(value)) {
        for (const item of value) collectTypes(item);
        return;
      }
      if (typeof value !== 'object' || value === null) return;
      const node = value as {'@type'?: unknown; '@graph'?: unknown};
      const type = node['@type'];
      if (typeof type === 'string') types.add(type);
      if (Array.isArray(type)) {
        for (const item of type) if (typeof item === 'string') types.add(item);
      }
      if (node['@graph'] !== undefined) collectTypes(node['@graph']);
    };
    for (const script of ldScripts) {
      try {
        collectTypes(JSON.parse(script));
      } catch {
        parsed = false;
      }
    }
    if (!parsed) problems.push('JSON-LD JSON');
    for (const type of ['Person', 'Organization', 'ProfilePage', 'WebSite']) {
      if (!types.has(type)) problems.push(`JSON-LD ${type}`);
    }
  }
  const rootMarker = '<div id="root">';
  const rootStart = html.indexOf(rootMarker);
  const afterRoot = rootStart >= 0 ? html.slice(rootStart + rootMarker.length) : '';
  if (!afterRoot.includes('hero-title') || !afterRoot.includes('Michael Avoyan')) {
    problems.push('prerendered root');
  }
  return problems;
}

function cspSourceHash(content: string): string {
  return `'sha256-${createHash('sha256').update(content, 'utf8').digest('base64')}'`;
}

/** Inline executable script blocks (no attributes) from the HTML. */
export function inlineScriptBlocks(html: string): string[] {
  return [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map((match) => match[1])
    .filter((script): script is string => script !== undefined && script.trim() !== '');
}

/** Inline style blocks from the HTML. */
export function inlineStyleBlocks(html: string): string[] {
  return [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)]
    .map((match) => match[1])
    .filter((css): css is string => css !== undefined && css.trim() !== '');
}

/** CSP source hashes required by inline executable script blocks. */
export function inlineScriptCspHashes(html: string): string[] {
  return [...new Set(inlineScriptBlocks(html).map(cspSourceHash))];
}

/** CSP source hashes required by inline style blocks. */
export function inlineStyleCspHashes(html: string): string[] {
  return [...new Set(inlineStyleBlocks(html).map(cspSourceHash))];
}

function cspDirectiveTokens(csp: string, directive: string): string[] {
  const match = new RegExp(`(?:^|;)\\s*${directive}\\s+([^;]*)`).exec(csp);
  return match?.[1]?.trim().split(/\s+/) ?? [];
}

/** Inline script and style hashes that the CSP header does not allow in their directive. */
export function missingCspHashes(html: string, csp: string): string[] {
  const missing: string[] = [];
  const scriptTokens = cspDirectiveTokens(csp, 'script-src');
  for (const hash of inlineScriptCspHashes(html)) {
    if (!scriptTokens.includes(hash)) missing.push(hash);
  }
  const styleTokens = cspDirectiveTokens(csp, 'style-src');
  for (const hash of inlineStyleCspHashes(html)) {
    if (!styleTokens.includes(hash)) missing.push(hash);
  }
  return missing;
}

export type CssAssetKind = 'font' | 'image' | 'other';

/** Classify a root-relative CSS url() by extension, ignoring queries and fragments. */
export function cssAssetKind(path: string): CssAssetKind {
  const clean = path.split(/[?#]/, 1)[0] ?? '';
  if (/\.(woff2?|ttf|otf)$/i.test(clean)) return 'font';
  if (/\.(png|jpe?g|webp|avif|gif|svg)$/i.test(clean)) return 'image';
  return 'other';
}
