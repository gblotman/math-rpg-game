/* The closing film, shown on the school television after the big test is beaten. Uses the drawings of film.js, which render.mjs loads first */
SCENES = [
  { id: 'saved', at: 0, text: [[.8, 5, 'בית הספר ניצל!']] },
  { id: 'shelf', at: 5.5, text: [[.5, 3, 'הציוד חזר לארון...'], [3.3, 6.2, '...והפעם, עם חיוך.']] },
  { id: 'passed', at: 12, text: [[.5, 2.7, 'והמבחן הגדול?'], [3, 6.2, 'רובוטי הצליח בו!']] },
  { id: 'park', at: 18.5, text: [[.5, 3.4, 'רובוטי חגג עם פלאפל...'], [4, 7.1, '...והיונה לקחה ביס.']] },
  { id: 'night', at: 26, text: [[.5, 4, 'בלילה הוא ספר כבשים.'], [4.4, 6.7, 'בקבוצות של שבע, כמובן.']] },
  { id: 'end', at: 33, text: [[2.2, 6.4, 'תודה ששיחקתם!']] }
]; END = 40; window.END = END;
const HAT = '#d2302c';
const crown = (x, y, s, r = 0) => at(x, y, () => { path('M-28 0 L-33 -28 L-16 -14 L0 -33 L16 -14 L33 -28 L28 0 Z', SUN, 3); circ(0, -8, 4, RED, 1.5); }, s, r);
const firework = (x, y, k, c, r) => { if (k <= 0 || k >= 1) return; const q = out(k); g.globalAlpha = 1 - k * k; for (let i = 0; i < 14; i++) { const a = i * PI / 7; line([[x + cos(a) * r * q * .6, y + sin(a) * r * q * .6 + k * k * 30], [x + cos(a) * r * q, y + sin(a) * r * q + k * k * 40]], 7, c); circ(x + cos(a) * r * q * 1.15, y + sin(a) * r * q * 1.15 + k * k * 46, 5, '#fff'); } g.globalAlpha = 1; };
const confetti = (t, n = 60) => { for (let i = 0; i < n; i++) { const k = (t * (.16 + hash(i, 2) * .12) + hash(i)) % 1; at(hash(i, 1) * sw + sin(t * 2 + i) * 26, -20 + k * (sh + 40), () => { g.fillStyle = [RED, SUN, GREEN, '#4a7fd0', '#e0578a'][i % 5]; g.fillRect(-7, -5, 14, 10); }, 1, t * 4 + i); } };
const falafel = (x, y, s, bites = 0) => at(x, y, () => { path('M-34 -6 A34 34 0 0 0 34 -6 Z', '#e8c07a', 3); for (const [a, b] of [[-18, -12], [2, -17], [19, -11]]) circ(a, b, 11, '#9a6a2e', 2.5); path('M-30 -7 Q-20 -18 -10 -7 Q0 -18 10 -7 Q20 -18 30 -7', 0, 5, '#5fae57'); if (bites) for (const [a, b, r] of [[30, -14, 14], [18, -22, 11]]) circ(a, b, r, '#a4d078'); }, s);
const sheep = (x, y, s, n, hop) => at(x, y - hop, () => { for (const m of [-20, -8, 10, 22]) line([[m, -16], [m, 0]], 6); for (const [a, b, r] of [[-26, -34, 18], [-10, -46, 20], [12, -46, 20], [28, -34, 18], [0, -28, 22]]) circ(a, b, r, '#fff', 3); for (const [a, b, r] of [[-26, -34, 16], [-10, -44, 18], [12, -44, 18], [28, -34, 16], [0, -30, 22]]) circ(a, b, r, '#fff'); oval(42, -46, 14, 17, '#4a4f6a', 3, .2); circ(44, -50, 4, '#fff'); circ(45, -50, 2, INK); text(String(n), -2, -34, 27, '#2d3d78', 0, '', 'ltr'); }, s);
Object.assign(S, {
  saved(t) {
    const c = mid(); sky('#58b0e4', '#fdf0c8'); cloud(sw * .16 + t * 8, P ? 220 : 110, 1); cloud(sw * .84 - t * 6, P ? 330 : 90, .8); house(c, 'school'); for (const m of [-1, 1]) tree(c + m * 270, 1.05, 1); if (!P) { house(c - 480, 'roof'); house(c + 480, 'old'); } ground(300);
    for (let i = 0; i < 9; i++) firework(c + (hash(i) - .5) * sw * .85, (P ? 300 : 110) + hash(i, 2) * (P ? 260 : 130), (t - .5 - i * .55) / 1.1, [SUN, RED, '#fff', '#e0578a'][i % 4], 110);
    const y = gy + (P ? 100 : 22), j = abs(sin(t * 5)) * 46; shade(c, y + 2, 90 - j * .5); robot(c, y - j, P ? 2.6 : 2.1, { mouth: 'open', armL: 1.75 + sin(t * 10) * .25, armR: 1.75 - sin(t * 10) * .25, sq: j < 6 ? .06 : 0 }); confetti(t);
  },
  shelf(t) {
    const c = mid(), fl = P ? gy + 60 : gy + 10; g.fillStyle = '#fdeccb'; g.fillRect(-60, -60, sw + 120, sh + 120); g.fillStyle = '#8cc8bc'; g.fillRect(-60, fl - 120, sw + 120, 120); g.fillStyle = '#dccfb4'; g.fillRect(-60, fl, sw + 120, sh); line([[-60, fl - 120], [sw + 60, fl - 120]], 4, '#2f6a68'); line([[-60, fl], [sw + 60, fl]], 3);
    const w = P ? 600 : 860, rows = P ? 3 : 2, rh = P ? 210 : 205, top = fl - rows * rh - 14, L = P ? [['book', 'clock', 'bag'], ['calc', 'pencil', 'eraser'], ['compass', 'board']] : [['book', 'clock', 'bag', 'calc'], ['compass', 'pencil', 'eraser', 'board']];
    box(c - w / 2 - 16, top - 26, w + 32, rows * rh + 40, 6, '#a9693a', 4); L.forEach((row, r) => { const y = top + r * rh; box(c - w / 2, y - 8, w, rh - 14, 2, '#7a4a28', 3); row.forEach((n, i) => { const a = t - .3 - (r * row.length + i) * .22, k = out(seg(a, 0, .45)); if (a <= 0) return; const x = c + (i - (row.length - 1) / 2) * w / row.length, y1 = y + rh - 26; mon(n, mix(x + 700, x, k), y1 - sin(k * PI) * 70 - (t > 3.3 ? abs(sin(t * 6 + i)) * 7 : 0), 1.18, { t: t + i, happy: 1, look: [sin(t * 2 + i) * .6, 0] }, t > 3.3 ? sin(t * 6 + i) * .05 : 0); }); });
    if (!P) for (const m of [-1, 1]) at(c + m * (w / 2 + 16), top - 26, () => { box(m > 0 ? 0 : -86, 0, 86, rows * rh + 40, 4, '#bd7c48', 4); circ(m > 0 ? 70 : -70, 215, 6, SUN, 2); });
  },
  passed(t) {
    const c = mid(), fy = P ? 900 : 560; g.fillStyle = '#f7a5b5'; g.fillRect(-60, -60, sw + 120, sh + 120); for (let i = 0; i < 20; i += 2) { const a = i * PI / 10 + t * .15; poly([[c, fy - 200], [c + cos(a) * 1200, fy - 200 + sin(a) * 1200], [c + cos(a + PI / 10) * 1200, fy - 200 + sin(a + PI / 10) * 1200]], '#fabccb'); } oval(c, fy, P ? 300 : 400, 40, '#fff8');
    const hug = ease(seg(t, 3, 3.6)), sad = t < 1.5, tx = c + mix(P ? 150 : 190, 92, hug), rx = c - mix(P ? 170 : 210, 86, hug), hop = hug === 1 ? abs(sin(t * 6)) * 18 : 0, st = seg(t, 1.5, 1.68);
    shade(rx, fy + 2, 80); shade(tx, fy + 2, 80); mon('test', tx, fy - hop, P ? 2.1 : 2.15, { t, happy: 1, ko: 0, look: sad ? [-.4, .8] : [-.6, 0] }, hug ? -.07 * hug : sin(t * 3) * .02);
    robot(rx, fy - hop, P ? 2.25 : 2.3, { mouth: hug ? 'open' : 'grin', look: [1, 0], armR: t > 1.1 && t < 1.8 ? 1.5 : hug * 1.1, armL: hug * .8, tilt: hug * .08, blink: hug === 1 && t % 1.5 < .2 ? 1 : 0 });
    if (st) at(tx + 30, fy - hop - 120, () => { circ(0, 0, 54, '#fff', 0); g.globalAlpha = .95; circ(0, 0, 54, 0, 8, RED); line([[-24, 2], [-6, 22], [28, -20]], 15, RED); g.globalAlpha = 1; }, mix(3, P ? .95 : 1, out(st)), -.2); if (t > 1.65) burst(tx + 30, fy - 120, t - 1.65, 14, 220);
    if (hug > .5) for (let i = 0; i < 9; i++) { const k = (t * .5 + i / 9) % 1; g.globalAlpha = sin(k * PI); at(c + (hash(i) - .5) * 420, fy - 220 - k * 260, () => path('M0 10 C-26 -10 -14 -28 0 -14 C14 -28 26 -10 0 10 Z', RED, 3), .9 + hash(i, 3) * .7, sin(t * 3 + i) * .2); g.globalAlpha = 1; }
  },
  park(t) {
    const c = mid(), k = ease(seg(t, 0, 7)); sky(`hsl(${mix(205, 265, k)} 60% ${mix(72, 60, k)}%)`, `hsl(${mix(44, 22, k)} 95% ${mix(84, 72, k)}%)`); circ(c + sw * .28, mix(P ? 520 : 230, gy - 60, k), 54, '#ffb03a', 3.5); for (let i = 0; i < sw / 86 + 1; i++) { const q = 60 + hash(i, 7) * 90; g.globalAlpha = .45; box(i * 86 - 10, gy - 70 - q, 72, q + 20, 0, '#8a7fb4'); g.globalAlpha = 1; }
    g.fillStyle = '#7ab054'; g.fillRect(-60, gy - 80, sw + 120, sh); line([[-60, gy - 80], [sw + 60, gy - 80]], 3); oval(c + (P ? 60 : 120), gy - 34, P ? 330 : 470, 34, '#4fa4d4', 3); for (let i = 0; i < 7; i++) { const x = c - 250 + i * 110 + sin(t + i) * 14; line([[x, gy - 40 + i % 3 * 11], [x + 34, gy - 40 + i % 3 * 11]], 4, '#fff8'); }
    palm(P ? 90 : c - 470, 1.2); tree(P ? sw - 70 : c + 500, 1.15, 1);
    const y = gy + (P ? 70 : 26); for (const m of [-1, 1]) line([[c + m * 150, y - 30], [c + m * 150, y + 12]], 12, '#54709a'); box(c - 190, y - 128, 380, 24, 5, '#b0733a', 3.5); box(c - 190, y - 96, 380, 24, 5, '#b0733a', 3.5); box(c - 200, y - 56, 400, 26, 5, '#c4854a', 3.5);
    const steal = seg(t, 3.5, 4), gone = t > 4, bite = gone ? 1 : 0, rx = c - 70, s = P ? 2.05 : 1.9, by = y - 34; robot(rx, by, s, { mouth: gone ? (t < 5.2 ? 'oh' : 'grin') : t % .8 < .4 && t > 1 ? 'open' : 'grin', look: gone ? [1, -.2] : t > 2.6 ? [1, 0] : [.3, .6], armR: .95, armL: 0, wide: gone && t < 5.2 ? 1.12 : 1, tilt: sin(t * 2) * .02 });
    falafel(rx + 88 * s * .5 + 14, by - 78, 1.25, bite);
    const px = t < 2.4 ? mix(sw + 120, c + 135, out(seg(t, .9, 2.4))) : mix(c + 135, c + 62, sin(steal * PI) > 0 ? sin(steal * PI) : 0), fly = t < 2.4; mon('pigeon', px, (fly ? mix(y - 330, y - 56, seg(t, .9, 2.4)) : y - 56) - (gone ? abs(sin(t * 8)) * 9 : 0), 1.35, { t, fly, happy: 0, mad: gone ? 0 : 0 }); if (gone) { circ(px - 86, y - 56 - 98 - abs(sin(t * 8)) * 9, 9, '#9a6a2e', 2.5); burst(c + 50, by - 90, t - 4, 7, 90); }
  },
  night(t) {
    const c = mid(), fl = P ? gy + 40 : gy + 6; g.fillStyle = '#26305c'; g.fillRect(-60, -60, sw + 120, sh + 120); g.fillStyle = '#2d3a6c'; for (let i = 0; i < sw / 60 + 2; i += 2) g.fillRect(i * 60 - 30, -60, 60, fl + 60); g.fillStyle = '#4a3a58'; g.fillRect(-60, fl, sw + 120, sh); line([[-60, fl], [sw + 60, fl]], 4, '#1b2145');
    const rx = c - (P ? 190 : 390), s = P ? 1.7 : 1.9; box(rx - 130, fl - 34, 300, 50, 14, '#5fb8a4', 3.5); box(rx - 150, fl - 120, 26, 150, 6, '#8a5a34', 3.5);
    at(rx, fl - 30, () => robot(0, 0, s, { blink: 1, mouth: 'flat', tilt: .1 + sin(t * 1.8) * .03, sq: sin(t * 1.8) * .014, cap: null })); at(rx + 10, fl - 30 - 100 * s, () => { path('M-44 8 Q-10 -70 62 -34 Q20 -26 44 8 Z', '#4a7fd0', 3); box(-50, 2, 100, 16, 8, '#fff', 3); circ(64, -34, 11, '#fff', 3); }, s * .75, .1);
    /* the dream */
    const bx = P ? c + 20 : c + 170, by = P ? 400 : 235, bw = P ? 300 : 400, bh = P ? 200 : 178; [[rx + (P ? 90 : 170), fl - (P ? 330 : 270), 13], [rx + (P ? 120 : 220), fl - (P ? 375 : 300), 20]].forEach(([x, y, r]) => circ(x, y, r, '#fff', 3.5));
    const bump = () => { g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * 2 * PI, w = 1 + abs(sin(a * 7)) * .07; g.lineTo(bx + cos(a) * bw * w, by + sin(a) * bh * w); } g.closePath(); }; bump(); pen('#cfeafa', 5); g.save(); bump(); g.clip(); circ(bx + bw * .5, by - bh * .55, 34, SUN, 3); g.fillStyle = '#8cc063'; g.fillRect(bx - bw * 1.2, by + bh * .42, bw * 2.4, bh); line([[bx - bw * 1.2, by + bh * .42], [bx + bw * 1.2, by + bh * .42]], 3); const gyy = by + bh * .6;
    for (const m of [-26, 26]) box(bx + m - 7, gyy - 74, 14, 78, 3, '#fff', 3); for (const m of [-60, -34]) box(bx - 46, gyy + m, 92, 12, 3, '#fff', 3);
    for (let i = 0; i < 6; i++) { const x = bx - bw * 1.15 + (t - i * 1.15 + .9) * 235, d = 1 - min(1, abs(x - bx) / 120); if (x > bx - bw * 1.3 && x < bx + bw * 1.3) sheep(x, gyy + 4, P ? .95 : 1.05, (i + 1) * 7, sin(d * PI / 2) * 104 + abs(sin(t * 9 + i)) * 5); } g.restore();
    for (let i = 0; i < 3; i++) { const k = (t * .5 + i / 3) % 1; g.globalAlpha = sin(k * PI) * .9; text('Z', rx - 60 - k * 40, fl - 190 * s * .8 - k * 80, 24 + k * 26, '#fff', 7, '#26305c', 'ltr'); g.globalAlpha = 1; }
  },
  end(t) {
    const c = mid(); sky('#3d50a0', '#f7a5b5'); for (let i = 0; i < 40; i++) star(hash(i) * sw, hash(i, 2) * gy * .7, 3 + hash(i, 3) * 5 + sin(t * 4 + i) * 1.5, '#fff', i); house(c, 'school'); for (const m of [-1, 1]) tree(c + m * 270, 1.05, 1); ground(300);
    for (let i = 0; i < 10; i++) firework(c + (hash(i, 5) - .5) * sw * .9, (P ? 480 : 90) + hash(i, 6) * 170, (t - .8 - i * .55) / 1.1, [SUN, '#fff', '#e0578a', '#8cc4e0'][i % 4], 100);
    const L = P ? [['pencil', -235, 20], ['book', 240, 20], ['clock', -240, 165], ['bag', 240, 165]] : [['eraser', -590, 40], ['clock', -465, 40], ['pencil', -330, 30], ['book', 330, 30], ['bag', 465, 40], ['calc', 590, 40]]; L.forEach(([n, x, y], i) => { shade(c + x, gy + y + 2, 50); mon(n, c + x, gy + y - abs(sin(t * 5 + i)) * 18, 1.1, { t: t + i, happy: 1 }, sin(t * 5 + i) * .06); }); if (!P) mon('test', c + 190, gy + 24 - abs(sin(t * 5)) * 14, 1.25, { t, happy: 1 }); else mon('test', c + 125, gy + 60, 1.2, { t, happy: 1 });
    const y = gy + (P ? 120 : 22), rx = c - (P ? 30 : 20); shade(rx, y + 2, 90); robot(rx, y, P ? 2.5 : 1.95, { mouth: t % 1.2 < .7 ? 'open' : 'grin', armR: 1.75 + sin(t * 10) * .3, armL: .3, blink: t > 4 && t < 4.14 ? 1 : 0, cap: null }); crown(rx, y - (P ? 100 : 100) * (P ? 2.5 : 1.95) + 4, P ? 2.1 : 1.65);
    const k = back(seg(t, .5, 1.1)); if (k) at(c, P ? 300 : 150, () => { text('סוף', 0, 14, 190, INK, 30); text('סוף', 0, 14, 190, RED, 14, RED); text('סוף', 0, 0, 190, SUN, 16); text('סוף', 0, 0, 190, SUN); }, k, (1 - k) * -.3 + sin(t * 2) * .02); confetti(t, 50);
  }
});
