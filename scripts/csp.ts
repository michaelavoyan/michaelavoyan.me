import {createHash} from 'node:crypto';

const JAVASCRIPT_MIME_TYPES = new Set([
  'application/ecmascript',
  'application/javascript',
  'application/x-ecmascript',
  'application/x-javascript',
  'text/ecmascript',
  'text/javascript',
  'text/javascript1.0',
  'text/javascript1.1',
  'text/javascript1.2',
  'text/javascript1.3',
  'text/javascript1.4',
  'text/javascript1.5',
  'text/jscript',
  'text/livescript',
  'text/x-ecmascript',
  'text/x-javascript',
]);

/** CSP source hash for exact inline script or style text content. */
export function cspSourceHash(content: string): string {
  return `'sha256-${createHash('sha256').update(content, 'utf8').digest('base64')}'`;
}

function parseAttributes(raw: string): Map<string, string> {
  const attributes = new Map<string, string>();
  const pattern = /([^\s"'=<>`/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (const match of raw.matchAll(pattern)) {
    const name = match[1]?.toLowerCase();
    if (name === undefined) continue;
    attributes.set(name, match[2] ?? match[3] ?? match[4] ?? '');
  }
  return attributes;
}

function isExecutableInlineScript(attributes: ReadonlyMap<string, string>): boolean {
  if (attributes.has('src')) return false;
  const rawType = attributes.get('type');
  if (rawType === undefined) return true;
  const type = rawType.trim().toLowerCase();
  if (type === '' || type === 'module') return true;
  const essence = type.split(';', 1)[0]?.trim() ?? '';
  return JAVASCRIPT_MIME_TYPES.has(essence);
}

/** Inline executable script blocks (including attributed and module scripts). */
export function inlineScriptBlocks(html: string): string[] {
  const scripts: string[] = [];
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    const attributes = parseAttributes(match[1] ?? '');
    const script = match[2];
    if (!isExecutableInlineScript(attributes)) continue;
    if (script === undefined || script.trim() === '') continue;
    scripts.push(script);
  }
  return scripts;
}

/** Inline style blocks, with or without attributes. */
export function inlineStyleBlocks(html: string): string[] {
  return [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)]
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
