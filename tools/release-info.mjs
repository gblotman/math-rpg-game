/* Writes update.json: the version and a fingerprint of every game file. The desktop game reads it from GitHub to update itself.
   If the game changed since the last update.json and the version was not raised by hand, raises its last number.
   package.json holds the version; the menu, README and offline cache copy it from there. */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ROOT = fileURLToPath(new URL('..', import.meta.url)), at = f => join(ROOT, f), read = f => readFileSync(at(f), 'utf8');
const SHELL = +read('electron/main.js').match(/const SHELL = (\d+)/)[1]; // raise it there when an update needs a new executable
const PARTS = ['index.html', 'style.css', 'questions.css', 'js', 'fonts', 'icons', 'music', 'video', 'comics', 'gimel-math-t2'];
const list = p => statSync(at(p)).isDirectory() ? readdirSync(at(p)).filter(n => !n.startsWith('.')).sort().flatMap(n => list(`${p}/${n}`)) : [p];
const files = () => Object.fromEntries(PARTS.flatMap(list).map(f => [f, createHash('sha256').update(readFileSync(at(f))).digest('hex')]));
const newer = (a, b) => { a = a.split('.').map(Number); b = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false; };
function stamp(v) {
  for (const [f, re, to] of [['js/game.js', /גרסה [\d.]+/, `גרסה ${v}`], ['sw.js', /raanana-math-rpg-[\d.]+/, `raanana-math-rpg-${v}`], ['README.md', /גרסה [\d.]+/, `גרסה ${v}`]]) {
    const s = read(f), n = s.replace(re, to); if (!re.test(s)) throw Error(`no version text in ${f}`); if (n !== s) writeFileSync(at(f), n);
  }
}
const pkg = JSON.parse(read('package.json')), old = existsSync(at('update.json')) ? JSON.parse(read('update.json')) : null;
stamp(pkg.version);
if (old && JSON.stringify(files()) !== JSON.stringify(old.files) && !newer(pkg.version, old.version)) {
  const n = old.version.split('.'); n[2]++; pkg.version = n.join('.'); writeFileSync(at('package.json'), JSON.stringify(pkg, null, 2) + '\n'); stamp(pkg.version);
}
writeFileSync(at('update.json'), JSON.stringify({ version: pkg.version, shell: SHELL, files: files() }, null, 1) + '\n');
console.log(`version ${pkg.version}${old ? ` (update.json was ${old.version})` : ''}. Commit and push to send it to the desktop games.`);
