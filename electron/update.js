/* עדכון אוטומטי: בפתיחה משווים את update.json שב-GitHub לגרסה שיש כאן, ומורידים רק קבצים שהשתנו.
   כל גרסה נשמרת בתיקייה משלה ונבדקת לפני שמשתמשים בה. השמירות נמצאות במקום אחר, והעדכון לא נוגע בהן.
   מתעדכנים קבצי המשחק בלבד. הקוד שבתיקייה electron מתעדכן רק עם קובץ הרצה חדש */
const { net } = require('electron');
const { createHash } = require('crypto'), fs = require('fs'), path = require('path');
const SOURCE = 'https://raw.githubusercontent.com/gblotman/math-rpg-game/main/';
const NAME = /^(?!.*(^|\/)\.)[\w\-./]+$/; // שמות פשוטים בלבד, בלי ‎..‎ ובלי קבצים נסתרים
const sha = b => createHash('sha256').update(b).digest('hex');
const newer = (a, b) => { a = a.split('.').map(Number); b = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false; };
const valid = j => j && /^\d+\.\d+\.\d+$/.test(j.version) && Number.isInteger(j.shell) && j.files && j.files['index.html'] && Object.entries(j.files).every(([f, h]) => NAME.test(f) && /^[0-9a-f]{64}$/.test(h));
const info = dir => { try { const j = JSON.parse(fs.readFileSync(path.join(dir, 'update.json'), 'utf8')); return valid(j) ? j : null; } catch { return null; } };

async function get(file, ms) {
  const stop = new AbortController(); let t = setTimeout(() => stop.abort(), ms); const again = () => { clearTimeout(t); t = setTimeout(() => stop.abort(), ms); }; // הזמן נספר מהנתון האחרון שהגיע
  try {
    const r = await net.fetch(SOURCE + file.split('/').map(encodeURIComponent).join('/'), { cache: 'no-store', signal: stop.signal }); if (!r.ok) throw Error(`${r.status} ${file}`);
    const parts = []; for await (const p of r.body) { again(); parts.push(p); } return Buffer.concat(parts);
  } finally { clearTimeout(t); }
}
/* הגרסה החדשה ביותר שכבר נמצאת כאן: זו שבקובץ ההרצה, או אחת שהורדה */
function current(built, store) {
  let best = { dir: built, info: info(built) };
  try { for (const n of fs.readdirSync(store)) { const dir = path.join(store, n), i = info(dir); if (i && i.version === n && (!best.info || newer(n, best.info.version))) best = { dir, info: i }; } } catch { }
  return best;
}
/* מחזיר את התיקייה שממנה מריצים את המשחק. כל תקלה מחזירה את הגרסה שיש */
async function update(built, store, shell, show) {
  const now = current(built, store); let tmp;
  const clean = keep => { try { for (const n of fs.readdirSync(store)) if (path.join(store, n) !== keep) fs.rmSync(path.join(store, n), { recursive: true, force: true }); } catch { } };
  try {
    if (!now.info) return { dir: now.dir };
    const next = JSON.parse((await get('update.json', 4000)).toString('utf8'));
    if (!valid(next) || !newer(next.version, now.info.version)) { clean(now.dir); return { dir: now.dir }; }
    if (next.shell > shell) return { dir: now.dir, tooOld: true };
    clean(now.dir); tmp = path.join(store, 'download'); const dir = path.join(store, next.version), all = Object.entries(next.files), changed = all.filter(([f, h]) => now.info.files[f] !== h); let done = 0;
    for (const [f, h] of all) {
      let b; if (now.info.files[f] === h) { b = fs.readFileSync(path.join(now.dir, f)); if (sha(b) !== h) b = null; }
      if (!b) { show(done++ / Math.max(1, changed.length), next.version); b = await get(f, 15000); if (sha(b) !== h) throw Error(`bad file ${f}`); }
      const to = path.join(tmp, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, b);
    }
    fs.writeFileSync(path.join(tmp, 'update.json'), JSON.stringify(next)); fs.renameSync(tmp, dir); show(1, next.version); return { dir, updated: next.version };
  } catch (e) { console.error('update:', e.message); if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); return { dir: now.dir }; }
}
module.exports = { update };
