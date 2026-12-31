/* The pictures of the library comics, four squares each, 720 wide. Uses the drawings of ../intro/film.js. The words are not here: they are in js/script.js (SCRIPT.comics), and the game writes them over the pictures */
const dots = (a, b) => { g.fillStyle = a; g.fillRect(0, 0, 720, 720); g.fillStyle = b; for (let y = 0; y < 26; y++) for (let x = 0; x < 26; x++) { g.beginPath(); g.arc(x * 30 + y % 2 * 15, y * 30, 9 * (1 - y / 26), 0, 7); g.fill(); } };
const floorAt = (y, c) => { g.fillStyle = c; g.fillRect(0, y, 720, 720 - y); line([[-9, y], [729, y]], 5); };
const pizza = (x, y, s, n = 8) => at(x, y, () => { oval(0, 10, 150, 50, '#c4cedd', 5); if (!n) { for (const [a, b] of [[-60, 6], [20, 18], [70, 0], [-10, -8]]) circ(a, b, 5, '#d08a3a', 2); return; } g.save(); g.scale(1, .32); circ(0, 0, 134, '#d08a3a', 6); circ(0, 0, 116, '#ffd25a', 0); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .39; circ(cos(a) * 76, sin(a) * 76, 17, RED, 4); } for (let i = 0; i < 4; i++) { const a = i * PI / 4; line([[cos(a) * 134, sin(a) * 134], [-cos(a) * 134, -sin(a) * 134]], 6); } g.restore(); }, s);
const table = y => { box(60, y, 600, 34, 8, '#b0733a', 5); for (const x of [120, 570]) box(x, y + 34, 30, 200, 0, '#8a5a34', 5); };
const zap = (x, y, r, c) => { g.beginPath(); for (let i = 0; i < 28; i++) { const q = i % 2 ? r * .8 : r * (1 + hash(i) * .2), a = i * PI / 14; g.lineTo(x + cos(a) * q, y + sin(a) * q); } g.closePath(); pen(c, 6); };
const sweat = (x, y, m = 1) => { for (const [a, b] of [[0, 0], [26, 26], [38, 62]]) at(x + a * m, y + b, () => path('M0 -14 C12 4 10 14 0 14 C-10 14 -12 4 0 -14 Z', '#8cc4e0', 3), 1, m * .6); };
const bed = (o = {}) => { floorAt(560, '#4a3a58'); box(70, 330, 40, 290, 8, '#8a5a34', 5); box(100, 500, 540, 100, 20, '#5fb8a4', 5); box(630, 440, 36, 180, 8, '#8a5a34', 5); at(230, 510, () => robot(0, 0, 2.05, { cap: null, ...o })); at(238, 306, () => { path('M-44 8 Q-10 -70 62 -34 Q20 -26 44 8 Z', '#4a7fd0', 3); box(-50, 2, 100, 16, 8, '#fff', 3); circ(64, -34, 11, '#fff', 3); }, 1.55, .06); path('M150 505 Q300 462 636 505 V570 H150 Z', '#7fd0bc', 5); };
const night = (k = 0) => { dots(k ? '#5a4a8a' : '#26305c', k ? '#6a5a9c' : '#2d3a6c'); box(470, 60, 180, 170, 6, '#1b2145', 6); circ(590, 120, 30, '#ffe9a0'); for (const [a, b] of [[500, 100], [530, 190], [620, 200]]) star(a, b, 9, '#fff'); };
window.COMICS = {
  pizza: [
    () => { dots('#ffd98a', '#ffcf6a'); mon('calc', 545, 520, 2, { t: 1, happy: 1, look: [-.6, .5] }); robot(190, 520, 2.3, { look: [1, .5], mouth: 'open' }); table(530); pizza(360, 516, 1.05); },
    () => { dots('#a8dcc8', '#98d0ba'); mon('calc', 545, 520, 2, { t: 1, happy: 1, look: [-1, 0] }); robot(190, 520, 2.3, { look: [.9, .2], armR: 1.3 }); table(530); pizza(360, 516, 1.05); },
    () => { dots('#f7b5c2', '#f2a4b4'); mon('calc', 610, 520, 1.7, { t: 1, happy: 1, look: [-1, -.4] }); robot(118, 520, 1.95, { look: [1, -.4], mouth: 'oh', wide: 1.1 }); table(530); pizza(360, 516, 1.05); mon('pigeon', 375, 470, 1.9, { t: 1, happy: 1, look: [-.2, 0] }); },
    () => { dots('#ffd98a', '#ffcf6a'); mon('calc', 612, 520, 1.7, { t: 1, happy: 0, mad: 0, look: [-1, .3] }); robot(112, 520, 1.95, { look: [1, .4], mouth: 'flat', wide: 1.1 }); table(530); pizza(360, 516, 1.05, 0); at(370, 510, () => { mon('pigeon', 0, 0, 2.5, { t: 1, happy: 1, look: [-.3, .2] }); }); oval(385, 408, 124, 96, '#93a1bb', 6); path('M340 390 q16 14 32 0 M400 420 q16 14 32 0 M350 450 q16 14 32 0', 0, 5, '#7584a3'); }
  ],
  clock: [
    () => { night(); bed({ look: [1, .1], mouth: 'grin' }); mon('clock', 540, 500, 1.35, { t: 1, happy: 1, look: [-1, 0] }); },
    () => { dots('#e2542e', '#ec6a44'); zap(360, 430, 300, SUN); zap(360, 430, 235, '#fff3c0'); mon('clock', 360, 610, 2.9, { t: 1, happy: 1, look: [0, 0] }, -.1); for (const m of [-1, 1]) for (const r of [30, 62]) { g.beginPath(); g.arc(360 + m * 190, 300, r, m > 0 ? -1.1 : PI - .7, m > 0 ? .7 : PI + 1.1); pen(0, 9); } },
    () => { night(1); bed({ look: [1, 0], mouth: 'open', wide: 1.18, armL: 1.6, armR: 1.6 }); mon('clock', 540, 500, 1.35, { t: 1, happy: 1, look: [-1, 0] }); sweat(350, 250); },
    () => { night(); bed({ blink: .55, mouth: 'flat', look: [1, .2] }); mon('clock', 530, 500, 1.55, { t: 1, happy: 1, look: [-1, -.2] }, -.08); }
  ],
  hide: [
    () => { dots('#8cc4e0', '#7cb8d6'); floorAt(560, '#8cc063'); tree(560, 3.2); robot(330, 640, 3, { mouth: 'open', blink: 1, armL: 1.5 }); },
    () => { dots('#ffd98a', '#ffcf6a'); floorAt(560, '#8cc063'); mon('bag', 180, 640, 2, { t: 1, happy: 0, mad: 0, look: [1, 0] }, -.06); mon('eraser', 520, 640, 2.1, { t: 1.5, mad: 0, look: [-1, 0] }, .08); sweat(300, 380); sweat(400, 400, -1); },
    () => { dots('#a8dcc8', '#98d0ba'); floorAt(560, '#8cc063'); robot(360, 640, 3, { look: [-.9, 0], mouth: 'grin', armR: 1.3, step: 1 }); for (const m of [0, 1, 2]) line([[600 + m * 14, 420 + m * 60], [690, 420 + m * 60]], 8, '#fff'); },
    () => { dots('#f7b5c2', '#f2a4b4'); floorAt(560, '#8cc063'); mon('bag', 385, 610, 1.9, { t: 1, mad: 0, look: [-1, 0] }); mon('eraser', 590, 610, 1.7, { t: 1, mad: 0, look: [-1, 0] }); mon('pencil', 490, 660, 1.75, { t: 1, happy: 1, look: [-1, 0] }); robot(150, 660, 2.3, { look: [1, 0], mouth: 'open', armR: 1.5 }); }
  ],
  test: [
    () => { dots('#8cc4e0', '#7cb8d6'); floorAt(580, '#dccfb4'); mon('test', 390, 650, 2.5, { t: 0, happy: 1, look: [-.3, .9] }); box(325, 465, 130, 50, 0, CREAM); path('M352 505 Q390 468 428 505', 0, 7); for (const [x, y] of [[335, 475], [455, 480], [330, 540]]) at(x, y, () => path('M0 -16 C14 4 11 16 0 16 C-11 16 -14 4 0 -16 Z', '#4fa4d4', 3)); },
    () => { dots('#a8dcc8', '#98d0ba'); floorAt(580, '#dccfb4'); robot(200, 650, 2.6, { look: [1, -.1], mouth: 'open', armR: 1.5 }); mon('test', 530, 650, 2.1, { t: 1, mad: 0, happy: 1, look: [-1, .2] }); },
    () => { dots('#ffd98a', '#ffcf6a'); floorAt(580, '#dccfb4'); mon('test', 570, 670, 2, { t: 1, happy: 1, look: [-1, 0] }, .06); robot(130, 670, 1.9, { look: [1, -.6], mouth: 'grin' }); },
    () => { dots('#f7b5c2', '#f2a4b4'); floorAt(600, '#8cc063'); shade(210, 660, 110); shade(520, 660, 110); robot(210, 610, 2.5, { look: [.6, 0], mouth: 'open', armL: 1.8, armR: 1.8 }); mon('test', 530, 600, 2.1, { t: 1, happy: 1, look: [-.7, 0] }, .1); at(372, 640, () => { circ(0, 0, 44, '#fff', 5); g.save(); circ(0, 0, 44); g.clip(); poly([[0, -17], [16, -5], [10, 14], [-10, 14], [-16, -5]], INK); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * PI * .4; line([[cos(a) * 17, sin(a) * 17], [cos(a) * 34, sin(a) * 34]], 4); circ(cos(a) * 46, sin(a) * 46, 13, INK); } g.restore(); }); }
  ]
};
window.panel = (ctx, name, i, size) => { g = ctx; P = false; sw = sh = 720; gy = 560; g.setTransform(size / 720, 0, 0, size / 720, 0, 0); COMICS[name][i](); g.setTransform(1, 0, 0, 1, 0, 0); };
