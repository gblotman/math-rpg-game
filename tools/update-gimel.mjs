/* Copies the latest gimel-math-t2 into gimel-math-t2/, adds the way back to this game,
   and writes the file list for the offline cache. Never edit gimel-math-t2/ by hand: it is replaced on every run.
   Another source: node tools/update-gimel.mjs path/to/a/local/copy */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE = 'https://codeload.github.com/gblotman/gimel-math-t2/tar.gz/refs/heads/main';
const OUT = fileURLToPath(new URL('../gimel-math-t2/', import.meta.url));
/* sw.js stays out: this game's own sw.js does the offline work, and a second copy would clash with the one of the original site */
const SKIP = /^(\.|README|sw\.js$|node_modules|package|tests?$)/;
const BIG = 10e6; // files over this are not kept for offline use in the browser

const tmp = mkdtempSync(join(tmpdir(), 'gimel-'));
try {
  let from = process.argv[2];
  if (!from) {
    const r = await fetch(SOURCE).catch(e => { throw Error(`no connection to GitHub (${e.cause?.code || e.message})`); });
    if (!r.ok) throw Error(`GitHub answered ${r.status}`);
    writeFileSync(join(tmp, 'gimel.tgz'), Buffer.from(await r.arrayBuffer()));
    execFileSync('tar', ['-xzf', 'gimel.tgz'], { cwd: tmp });
    from = join(tmp, readdirSync(tmp).find(n => n !== 'gimel.tgz'));
  }
  const page = readFileSync(join(from, 'index.html'), 'utf8'), end = page.lastIndexOf('</body>');
  if (end < 0) throw Error('index.html has no </body>, so the way back could not be added');

  rmSync(OUT, { recursive: true, force: true });
  cpSync(from, OUT, { recursive: true, filter: p => { const r = relative(from, p); return !r || (!SKIP.test(r) && !statSync(p).isSymbolicLink()); } });
  writeFileSync(join(OUT, 'index.html'), page.slice(0, end) + '<script src="../js/back.js"></script>\n' + page.slice(end));

  const files = readdirSync(OUT, { recursive: true }).filter(f => statSync(join(OUT, f)).isFile()).map(f => f.split(sep).join('/')).sort();
  const hash = createHash('sha256'), core = [], media = [];
  for (const f of files) {
    const b = readFileSync(join(OUT, f)); hash.update(f).update(b);
    if (b.length < BIG) (/^(music|video)\//.test(f) ? media : core).push('gimel-math-t2/' + f);
  }
  const version = hash.digest('hex').slice(0, 12);
  writeFileSync(join(OUT, 'files.js'), `/* made by tools/update-gimel.mjs */\nself.GIMEL = ${JSON.stringify({ version, core, media }, null, 1)};\n`);
  console.log(`gimel-math-t2: ${files.length} files, its own version ${page.match(/APP_VERSION\s*=\s*['"]([^'"]+)/)?.[1] || 'unknown'}, content ${version}`);
} catch (e) {
  console.error(`gimel-math-t2 was not updated: ${e.message}`);
  if (existsSync(OUT)) console.error('To build with the copy that is already here, run: npm run pack');
  process.exitCode = 1;
} finally { rmSync(tmp, { recursive: true, force: true }); }
