/* עבודה בלי רשת. בכל גרסה חדשה מעלים את המספר, אחרת מכשירים מותקנים יישארו בגרסה הישנה. */
importScripts('gimel-math-t2/files.js'); // רשימת הקבצים של "פרופסור רובוטי". הבנייה מעדכנת אותה
const CACHE = 'raanana-math-rpg-0.32.0', GCACHE = 'raanana-math-rpg-gimel-' + GIMEL.version;
/* המנגינות והסרטונים נשמרים בנפרד, כדי שלא יירדו שוב בכל גרסה. אם מחליפים קובץ באותו שם, מעלים את המספר */
const MCACHE = 'raanana-math-rpg-music-6', MUSIC = ['town', 'battle', 'battle-happy', 'party', 'rap'].map(n => `music/${n}.mp3`).concat(['intro-wide', 'intro-tall', 'ending-wide', 'ending-tall'].flatMap(n => [`video/${n}.jpg`, `video/${n}.mp4`]));
const music = async () => { const c = await caches.open(MCACHE); for (const k of await c.keys()) if (!MUSIC.some(f => new URL(k.url).pathname.endsWith('/' + f))) await c.delete(k); /* שירים שהוחלפו */ await Promise.all(MUSIC.map(async f => { if (!await c.match(f)) await c.add(f).catch(() => {}); })); };
const FILES = ['./', 'gimel-math-t2/files.js', 'index.html', 'style.css', 'questions.css', 'manifest.webmanifest', ...['nozoom', 'math', 'script', 'art', 'maps', 'audio', 'save', 'ui', 'answers', 'battle', 'minigames', 'app', 'film', 'party', 'comics', 'boards', 'help', 'tv', 'computer', 'back', 'game', 'gamepad'].map(f => `js/${f}.js`), ...['rubik-hebrew-500', 'rubik-hebrew-700', 'rubik-latin-500', 'rubik-latin-700', 'rubik-hebrew-900'].map(f => `fonts/${f}-normal.woff2`), ...['pizza', 'clock', 'hide', 'test'].flatMap(n => [1, 2, 3, 4].map(i => `comics/${n}-${i}.webp`)), 'icons/robot-192.png', 'icons/robot-512.png', 'icons/robot-mask-512.png'];
const fresh = l => l.map(f => new Request(f, { cache: 'reload' }));
/* "פרופסור רובוטי" נשמר לבד, ויורד שוב רק כשהוא מתעדכן. המוזיקה והסרטונים שלו לא חוסמים את ההתקנה */
const gimel = async () => { if (await caches.has(GCACHE)) return; const c = await caches.open(GCACHE); try { await c.addAll(fresh(GIMEL.core)); } catch (e) { await caches.delete(GCACHE); throw e; } await Promise.all(GIMEL.media.map(f => c.add(f).catch(() => {}))); };
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(fresh(FILES))).then(gimel).then(music).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('raanana-math-rpg-') && ![CACHE, GCACHE, MCACHE].includes(n)).map(n => caches.delete(n)))).then(() => self.clients.claim())));
/* מוזיקה וסרטונים מבקשים חלקים מהקובץ, אז חותכים אותם מהעותק השמור */
async function part(res, range) {
  const m = /bytes=(\d*)-(\d*)/.exec(range), b = await res.blob(), n = b.size; if (!m || !(m[1] || m[2])) return new Response(b, { headers: res.headers });
  const a = m[1] ? +m[1] : Math.max(0, n - m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1; if (a > z) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': res.headers.get('Content-Type') || '', 'Content-Range': `bytes ${a}-${z}/${n}`, 'Content-Length': z - a + 1, 'Accept-Ranges': 'bytes' } });
}
async function answer(q) { for (const n of [CACHE, GCACHE, MCACHE]) { const r = await (await caches.open(n)).match(q.url, { ignoreSearch: true }); if (r) return q.headers.has('range') ? part(r, q.headers.get('range')) : r; } return fetch(q); }
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(answer(e.request)); });
