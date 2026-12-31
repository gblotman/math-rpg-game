/* Writes ../../comics/<name>-<1..4>.webp. Needs Chrome or Chromium and playwright-core, like ../intro/render.mjs. From this folder: node render.mjs */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)('playwright-core'), OUT = '../../comics', SIZE = 900;
mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), p = await b.newPage(); await p.setContent('<canvas></canvas>');
for (const f of ['../intro/film.js', 'comics.js']) await p.addScriptTag({ content: readFileSync(f, 'utf8') });
const all = await p.evaluate(size => { const c = document.querySelector('canvas'), x = c.getContext('2d'), r = []; c.width = c.height = size; for (const n in COMICS) COMICS[n].forEach((_, i) => { panel(x, n, i, size); r.push([`${n}-${i + 1}`, c.toDataURL('image/webp', .86).split(',')[1]]); }); return r; }, SIZE);
for (const [n, d] of all) writeFileSync(`${OUT}/${n}.webp`, Buffer.from(d, 'base64')); console.log(all.length, 'pictures'); await b.close();
