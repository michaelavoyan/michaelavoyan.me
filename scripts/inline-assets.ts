import {createHash} from 'node:crypto';

export const THEME_SCRIPT_TAG = '<script src="/theme.js"></script>';

function cspSourceHash(content: string): string {
  return `'sha256-${createHash('sha256').update(content, 'utf8').digest('base64')}'`;
}

/** CSP source hash for an inline script's exact text content. */
export function inlineScriptHash(script: string): string {
  return cspSourceHash(script);
}

/** CSP source hash for an inline stylesheet's exact text content. */
export function inlineStyleHash(css: string): string {
  return cspSourceHash(css);
}

/** Inline the pre-paint theme script so rendering does not wait for a separate request. */
export function inlineThemeScript(html: string, script: string): string {
  if (!html.includes(THEME_SCRIPT_TAG)) {
    throw new Error(`Expected ${THEME_SCRIPT_TAG} in the prerendered HTML`);
  }
  if (script.toLowerCase().includes('</script')) {
    throw new Error('Inline theme script must not contain </script>');
  }
  return html.replace(THEME_SCRIPT_TAG, () => `<script>${script}</script>`);
}

/** Root-relative href of the single Vite stylesheet in the built HTML. */
export function stylesheetHref(html: string): string {
  const match = /<link rel="stylesheet"[^>]*href="([^"]+)"/.exec(html);
  if (match?.[1] === undefined) {
    throw new Error('Expected a stylesheet link in the built HTML');
  }
  return match[1];
}

/** Inline the Vite stylesheet so first paint does not wait for a render-blocking request. */
export function inlineStylesheet(html: string, css: string): string {
  const match = /([ \t]*)<link rel="stylesheet"[^>]*>/.exec(html);
  if (match === null) {
    throw new Error('Expected a stylesheet link in the built HTML');
  }
  if (css.toLowerCase().includes('</style')) {
    throw new Error('Inline stylesheet must not contain </style>');
  }
  const indent = match[1] ?? '';
  return html.replace(match[0], () => `${indent}<style>${css}</style>`);
}

/** Add a CSP hash to one source directive in the Pages _headers file. */
export function withCspHash(
  headers: string,
  directive: 'script-src' | 'style-src',
  hash: string,
): string {
  const pattern = new RegExp(`(${directive}[ \\t]+[^;\\r\\n]*)`);
  const match = pattern.exec(headers);
  if (match === null) {
    throw new Error(`CSP is missing ${directive}`);
  }
  const tokens = match[1]?.split(/\s+/) ?? [];
  if (tokens.includes(hash)) return headers;
  return headers.replace(pattern, (value) => `${value} ${hash}`);
}
