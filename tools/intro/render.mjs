/* Turns a film into video files. Needs ffmpeg, python3 with numpy, Chrome or Chromium, and playwright-core (not part of the game's own packages).
   From this folder: node render.mjs film.js sound.json ../../video/intro */
import { execFileSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { readFileSync, rmSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)('playwright-core'), [film, sound, to, only] = process.argv.slice(2), FPS = 30, tmp = process.env.TMPDIR || '/tmp';
mkdirSync(to.replace(/[^/]*$/, ''), { recursive: true }); const wav = `${tmp}/film.wav`; execFileSync('python3', ['sound.py', sound, wav], { stdio: 'inherit' });
const code = readFileSync(film, 'utf8'), extra = film === 'film.js' ? '' : readFileSync('film.js', 'utf8'), font = f => `url(data:font/woff2;base64,${readFileSync(`../../fonts/${f}-normal.woff2`).toString('base64')})`;
const html = `<meta charset="utf-8"><style>@font-face{font-family:Rubik;font-weight:900;src:${font('rubik-hebrew-900')};unicode-range:U+0590-05FF}@font-face{font-family:Rubik;font-weight:900;src:${font('rubik-latin-700')};unicode-range:U+0000-00FF,U+2200-22FF}</style><canvas></canvas>`;
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
/* four pages draw a quarter each, and ffmpeg joins the quarters */
async function video(name, w, h) {
  const N = 4, parts = await Promise.all([...Array(N).keys()].map(async i => {
    const p = await browser.newPage(), out = `${tmp}/film-${name}-${i}.mkv`; await p.setContent(html); if (extra) await p.addScriptTag({ content: extra }); await p.addScriptTag({ content: code });
    const total = Math.round(await p.evaluate(() => window.END) * FPS), a = Math.round(total * i / N), b = Math.round(total * (i + 1) / N);
    await p.evaluate(([w, h]) => { const c = document.querySelector('canvas'); c.width = w; c.height = h; window.ctx = c.getContext('2d'); return Promise.all([document.fonts.load('900 20px Rubik', 'אב'), document.fonts.load('900 20px Rubik', '12')]); }, [w, h]);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '8', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = a; f < b; f++) { const s = await p.evaluate(([f, w, h, fps]) => { draw(ctx, w, h, f / fps); return ctx.canvas.toDataURL('image/jpeg', .96).slice(23); }, [f, w, h, FPS]); if (!ff.stdin.write(Buffer.from(s, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await p.close(); return out;
  }));
  const file = `${to}-${name}.mp4`; execFileSync('ffmpeg', ['-y', '-v', 'error', ...parts.flatMap(p => ['-i', p]), '-i', wav, '-filter_complex', `${parts.map((_, i) => `[${i}:v]`).join('')}concat=n=${N}:v=1[v]`, '-map', '[v]', '-map', `${N}:a`, '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', process.env.CRF || '27', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', '-shortest', file], { stdio: 'inherit' });
  parts.forEach(p => rmSync(p)); console.log(file);
}
for (const [n, w, h] of [['wide', 1280, 720], ['tall', 720, 1280]]) if (!only || only === n) await video(n, w, h); await browser.close();
