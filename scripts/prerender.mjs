// Inject the prerendered React markup into dist/index.html, drop the SSR bundle,
// inline the stylesheet and the pre-paint theme script, and allow both in the CSP hash lists.
// Runs at the end of `npm run build`, after the client and SSR Vite builds.
import {readFile, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {
  inlineScriptHash,
  inlineStyleHash,
  inlineStylesheet,
  inlineThemeScript,
  stylesheetHref,
  withCspHash,
} from './inline-assets.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const ssrDir = path.join(root, '.ssr');
const htmlPath = path.join(distDir, 'index.html');
const headersPath = path.join(distDir, '_headers');
const themePath = path.join(root, 'public', 'theme.js');
const marker = '<div id="root"></div>';

const {render} = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
const markup = render();
const template = await readFile(htmlPath, 'utf8');
const themeScript = await readFile(themePath, 'utf8');

if (!template.includes(marker)) {
  throw new Error(`dist/index.html is missing the ${marker} placeholder`);
}

const cssHref = stylesheetHref(template);
const cssPath = path.join(distDir, cssHref.replace(/^\//, ''));
const css = await readFile(cssPath, 'utf8');

const html = inlineStylesheet(
  inlineThemeScript(
    template.replace(marker, () => `<div id="root">${markup}</div>`),
    themeScript,
  ),
  css,
);
await writeFile(htmlPath, html);
await rm(cssPath, {force: true});

let headers = await readFile(headersPath, 'utf8');
headers = withCspHash(headers, 'script-src', inlineScriptHash(themeScript));
headers = withCspHash(headers, 'style-src', inlineStyleHash(css));
await writeFile(headersPath, headers);
await rm(ssrDir, {recursive: true, force: true});
console.log(
  `Prerendered ${String(markup.length)} characters into dist/index.html; inlined ${cssHref} and theme.js`,
);
