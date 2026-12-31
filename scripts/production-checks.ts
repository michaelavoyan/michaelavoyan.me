/**
 * Pure helpers shared by the read-only production checks and their tests.
 * No network or DOM access here.
 */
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
  const title = '<title>Michael Avoyan — Hands-On Engineering Manager</title>';
  if (!html.includes(title)) problems.push('title');
  if (!html.includes('<link rel="canonical" href="https://michaelavoyan.me/"'))
    problems.push('canonical');
  if (
    !html.includes('property="og:image" content="https://michaelavoyan.me/assets/og-image.jpg"')
  ) {
    problems.push('og image');
  }
  const h1Count = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1Count !== 1) problems.push(`h1 count ${String(h1Count)}`);
  for (const id of ['experience', 'expertise', 'work', 'writing', 'about', 'contact']) {
    if (!html.includes(`id="${id}"`)) problems.push(`section ${id}`);
  }
  if (!/class="skip-link"[^>]*href="#main"|href="#main"[^>]*class="skip-link"/.test(html)) {
    problems.push('skip link');
  }
  if (!/"@type"\s*:\s*"Person"/.test(html)) problems.push('JSON-LD Person');
  const rootMarker = '<div id="root">';
  const rootStart = html.indexOf(rootMarker);
  const afterRoot = rootStart >= 0 ? html.slice(rootStart + rootMarker.length) : '';
  if (!afterRoot.includes('hero-title') || !afterRoot.includes('Michael Avoyan')) {
    problems.push('prerendered root');
  }
  return problems;
}

export type CssAssetKind = 'font' | 'image' | 'other';

/** Classify a root-relative CSS url() by extension, ignoring queries and fragments. */
export function cssAssetKind(path: string): CssAssetKind {
  const clean = path.split(/[?#]/, 1)[0] ?? '';
  if (/\.(woff2?|ttf|otf)$/i.test(clean)) return 'font';
  if (/\.(png|jpe?g|webp|avif|gif|svg)$/i.test(clean)) return 'image';
  return 'other';
}

function matchesHeaderPattern(pattern: string, path: string): boolean {
  if (pattern === path) return true;
  if (pattern.endsWith('/*')) return path.startsWith(pattern.slice(0, -1));
  return false;
}

/** Parse a Cloudflare Pages `_headers` file and merge the headers matching `path`. */
export function headersForPath(text: string, path: string): Record<string, string> {
  const merged: Record<string, string> = {};
  let pattern: string | null = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (line.trim() === '') {
      pattern = null;
      continue;
    }
    if (!/^\s/.test(line)) {
      pattern = line.trim();
      continue;
    }
    const colon = line.indexOf(':');
    if (pattern === null || colon === -1 || !matchesHeaderPattern(pattern, path)) continue;
    merged[line.slice(0, colon).trim().toLowerCase()] = line.slice(colon + 1).trim();
  }
  return merged;
}
