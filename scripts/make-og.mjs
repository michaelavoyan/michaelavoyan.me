// Render scripts/og.html to public/assets/og-image.jpg (1200x630) with headless Chrome.
// Usage: node scripts/make-og.mjs   (needs scripts/generate-assets.py run first)
import {execFileSync} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const png = path.join(root, '.og-image.png');
const jpg = path.join(root, 'public', 'assets', 'og-image.jpg');

const browser = await puppeteer.launch({executablePath: chrome, headless: 'new'});
const page = await browser.newPage();
await page.setViewport({width: 1200, height: 630, deviceScaleFactor: 1});
await page.goto(pathToFileURL(path.join(here, 'og.html')).href, {waitUntil: 'networkidle0'});
await page.evaluate(() => document.fonts.ready);
await page.screenshot({path: png, type: 'png'});
await browser.close();

execFileSync('python3', [
  '-c',
  `from PIL import Image; Image.open(${JSON.stringify(png)}).convert('RGB').save(${JSON.stringify(jpg)}, quality=88, optimize=True, progressive=True)`,
]);
fs.unlinkSync(png);
console.log('wrote', path.relative(root, jpg), Math.round(fs.statSync(jpg).size / 1024) + ' KB');
