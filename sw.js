/* עבודה בלי רשת. בכל גרסה חדשה מעלים את המספר, אחרת מכשירים מותקנים יישארו בגרסה הישנה. */
const CACHE = 'raanana-math-rpg-0.8';
const FILES = ['./', 'index.html', 'style.css', 'questions.css', 'manifest.webmanifest', ...['math', 'script', 'art', 'maps', 'audio', 'save', 'ui', 'answers', 'battle', 'minigames', 'computer', 'game', 'gamepad'].map(f => `js/${f}.js`), ...['rubik-hebrew-500', 'rubik-hebrew-700', 'rubik-latin-500', 'rubik-latin-700', 'rubik-hebrew-900'].map(f => `fonts/${f}-normal.woff2`), 'icons/robot-192.png', 'icons/robot-512.png', 'icons/robot-mask-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('raanana-math-rpg-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
