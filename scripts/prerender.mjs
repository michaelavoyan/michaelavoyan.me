// Inject the prerendered React markup into dist/index.html, then drop the SSR bundle.
// Runs at the end of `npm run build`, after the client and SSR Vite builds.
import {readFile, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ssrDir = path.join(root, '.ssr');
const htmlPath = path.join(root, 'dist', 'index.html');
const marker = '<div id="root"></div>';

const {render} = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
const markup = render();
const template = await readFile(htmlPath, 'utf8');

if (!template.includes(marker)) {
  throw new Error(`dist/index.html is missing the ${marker} placeholder`);
}

await writeFile(
  htmlPath,
  template.replace(marker, () => `<div id="root">${markup}</div>`),
);
await rm(ssrDir, {recursive: true, force: true});
console.log(`Prerendered ${String(markup.length)} characters into dist/index.html`);
