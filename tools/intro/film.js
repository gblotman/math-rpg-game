/* The opening film: draw(t) paints one moment, 0 to 45 seconds, at any size. render.mjs turns it into video files.
   Everything is drawn in code. Text and scene times are at the top, so they are easy to change. */
let SCENES = [
  { id: 'town', at: 0, text: [[.7, 5.6, 'בוקר אחד ברעננה...']] },
  { id: 'room', at: 6, text: [[.6, 2.2, 'רובוטי ישן לו בשקט...'], [2.7, 6.6, 'קמים! היום יש בית ספר!']] },
  { id: 'class', at: 13, text: [[.5, 2.7, 'אבל בכיתה, משהו זז...'], [3.3, 6.7, 'המבחן הגדול קם לתחייה!']] },
  { id: 'gear', at: 20, text: [[.4, 5.6, 'והוא העיר את כל הציוד!']] },
  { id: 'run', at: 26, text: [[.4, 5.1, 'מי יציל את בית הספר? רובוטי!']] },
  { id: 'fight', at: 31.5, text: [[.3, 2.6, 'פותרים תרגיל, ופוגעים!'], [3, 5.2, 'קופצים, ומתחמקים!'], [5.6, 7.7, 'ואוספים מדבקות!']] },
  { id: 'title', at: 39.5, text: [[2, 5.1, 'מוכנים? מתחילים!']] }
], END = 45;
const INK = '#1b2856', SUN = '#ffcb2e', RED = '#d2302c', GREEN = '#2fa36b', CREAM = '#fff7e0';
let g, W, H, P, sw, sh, gy;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3;
const back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, hash = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }, { sin, cos, PI, abs, min, max, floor, round } = Math;

/* ---------- drawing helpers ---------- */
const at = (x, y, fn, s = 1, r = 0, sy) => { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s, sy ?? s); fn(); g.restore(); };
const pen = (fill, w = 0, c = INK) => { if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = g.lineCap = 'round'; g.stroke(); } };
const box = (x, y, w, h, r, f, l, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); pen(f, l, c); }, circ = (x, y, r, f, l, c) => { g.beginPath(); g.arc(x, y, r, 0, 7); pen(f, l, c); }, oval = (x, y, a, b, f, l, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); pen(f, l); };
const poly = (p, f, l, c) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); pen(f, l, c); }, line = (p, w, c = INK) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); pen(0, w, c); };
const path = (d, f, w, c = INK) => { const p = new Path2D(d); if (f) { g.fillStyle = f; g.fill(p); } if (w) { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = g.lineCap = 'round'; g.stroke(p); } };
const text = (s, x, y, size, f = INK, o = 0, oc = INK, dir = 'rtl') => { g.font = `900 ${size}px Rubik`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = dir; if (o) { g.lineWidth = o; g.lineJoin = 'round'; g.strokeStyle = oc; g.strokeText(s, x, y); } g.fillStyle = f; g.fillText(s, x, y); };
const star = (x, y, r, f, rot = 0, l = 0) => { g.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .45 : r, a = rot + i * PI / 5 - PI / 2; g.lineTo(x + cos(a) * q, y + sin(a) * q); } g.closePath(); pen(f, l); };
const shade = (x, y, w) => { g.globalAlpha *= .18; oval(x, y, w, w * .16, INK); g.globalAlpha /= .18; };

/* ---------- Roboti, from the picture. Feet at 0,0, about 125 high ---------- */
function robot(x, y, s, o = {}) {
  const { look = [0, 0], blink = 0, mouth = 'grin', armL = 0, armR = 0, step = 0, cap = 0, tilt = 0, sq = 0, wide = 1, flip = 1 } = o, arm = (px, a, m) => at(px, 89, () => { const e = -16 * m; line([[0, 0], [e, 8]], 11); line([[0, 0], [e, 8]], 6, '#93a1bb'); for (const [w, c] of [[7.5, INK], [3, '#7584a3']]) { g.beginPath(); g.arc(e, 11, 6, PI * 1.25 + .3, PI * 1.75 - .3, true); pen(0, w, c); } }, 1, a);
  at(x, y, () => {
    g.translate(-60, -127); const leg = [max(0, sin(step)) * 9, max(0, -sin(step)) * 9];
    [46, 74].forEach((lx, i) => at(0, -leg[i], () => { line([[lx, 108], [lx, 121]], 11); line([[lx, 108], [lx, 121]], 6, '#93a1bb'); const a = lx - 11; path(`M${a} 127 Q${a} 117 ${lx} 117 Q${lx + 11} 117 ${lx + 11} 127 Z`, '#7584a3', 2.5); }));
    const bob = step ? abs(sin(step)) * -4 : 0; g.translate(0, bob); arm(32, armL, 1); arm(88, -armR, -1);
    box(52, 76, 16, 9, 0, '#93a1bb', 2.5); box(31, 82, 58, 31, 7, '#bcc8dc', 2.5); box(40, 89, 40, 17, 3, '#f1f5fb', 2); path('M45 98 H51 L54 93 L58 102 L61 98 H64', 0, 2, RED); circ(71, 94, 2.5, SUN); circ(71, 101, 2.5, GREEN);
    at(60, 79, () => {
      g.translate(-60, -79); line([[12, 46], [7, 33]], 2.5); line([[108, 46], [113, 33]], 2.5); circ(7, 31, 4, SUN, 2.5); circ(113, 31, 4, SUN, 2.5); box(8, 45, 12, 19, 4, '#7584a3', 2.5); box(100, 45, 12, 19, 4, '#7584a3', 2.5); box(16, 25, 88, 54, 15, '#bcc8dc', 2.5); box(23, 34, 74, 42, 11, '#f1f5fb', 2);
      for (const ex of [43, 77]) at(ex, 53, () => { if (blink > .85) { line([[-11, 0], [11, 0]], 3); return; } g.scale(wide, wide * (1 - blink)); circ(0, 0, 13, '#fff', 2.5); const px = (ex < 60 ? 2 : -2) + look[0] * 5, py = 1 + look[1] * 5; circ(px, py, 7, INK); circ(px + 2.5, py - 2.5, 2.5, '#fff'); });
      if (mouth === 'grin') { path('M51 66 H69 Q69 74 60 74 Q51 74 51 66 Z', '#fff', 2); path('M57 66 V73.5 M63 66 V73.5', 0, 1.5); } else if (mouth === 'open') { path('M50 65 H70 Q70 76 60 76 Q50 76 50 65 Z', '#8c2633', 2); path('M54 72 Q60 68 66 72 Q63 75.5 60 75.5 Q57 75.5 54 72Z', '#e8707c'); } else if (mouth === 'oh') oval(60, 70, 4, 4.6, '#8c2633', 2); else line([[56, 70], [64, 70]], 2.5);
      if (cap !== null) at(0, cap, () => { path('M41 17 V28 Q60 35 79 28 V17 Z', INK); path('M28 14 L60 2 L92 14 L60 26 Z', '#2d3d78', 2.5); path('M60 14 L88 17 V28', 0, 3, SUN); circ(88, 30, 3.5, SUN, 1.5); });
    }, 1, tilt);
  }, s * flip * (1 + sq * .5), 0, s * (1 - sq));
}

/* ---------- the monsters. Feet at 0,0, about 120 high ---------- */
let happy = 0; // friendly monsters smile
const eyes = (x, y, d, r, o = {}) => { const { mad = !happy, look = [0, 0], ko = 0 } = o; for (const m of [-1, 1]) at(x + d * m, y, () => { if (ko) { line([[-r * .7, -r * .7], [r * .7, r * .7]], 3.5); line([[r * .7, -r * .7], [-r * .7, r * .7]], 3.5); return; } circ(0, 0, r, '#fff', 2.5); circ(look[0] * r * .4 - m * r * .15, look[1] * r * .4 + r * .1, r * .5, INK); if (mad) line([[-m * r * 1.05, -r * .55], [m * r * 1.15, -r * 1.35]], 4.5); }); };
const teeth = (x, y, w, h, k = 1) => { if (happy) { const q = min(w, 34) / 2; path(`M${x - q} ${y + 1} H${x + q} Q${x + q} ${y + 14} ${x} ${y + 14} Q${x - q} ${y + 14} ${x - q} ${y + 1} Z`, '#8c2633', 2.5); return; } box(x - w / 2, y, w, h * k, min(5, h * k / 2), '#7a1f2c', 2.5); if (k > .4) { const n = 4, q = w / n; for (let i = 0; i < n; i++) poly([[x - w / 2 + i * q + 1, y + 1], [x - w / 2 + (i + 1) * q - 1, y + 1], [x - w / 2 + (i + .5) * q, y + min(h * k * .45, 7)]], '#fff'); } };
const feet = (d, c) => { for (const m of [-1, 1]) { g.beginPath(); g.ellipse(d * m, 0, 13, 9, 0, PI, 0); g.closePath(); pen(c, 2.5); } };
const MON = {
  book(o) { feet(26, '#5a2f8c'); path('M-58 -88 L-52 -10 L0 0 L52 -10 L58 -88 L0 -76 Z', '#7a45b8', 3); path('M-50 -94 Q-24 -104 0 -84 V-10 Q-24 -24 -47 -16 Z', CREAM, 2.5); path('M50 -94 Q24 -104 0 -84 V-10 Q24 -24 47 -16 Z', '#f2e6c8', 2.5); path('M-38 -30 L-12 -26 M12 -26 L38 -30', 0, 2, '#b9a98a'); path('M-3 -4 V12 L0 8 L4 12 V-4 Z', RED, 1.5); eyes(0, -68, 23, 11, o); teeth(0, -48, 30, 13, o.k); },
  clock(o) { for (const m of [-1, 1]) at(34 * m, -104, () => { path('M-20 6 A20 18 0 0 1 20 6 Z', '#f4b02e', 3); }, 1, m * .55); box(-6, -122, 12, 14, 3, '#93a1bb', 2.5); for (const m of [-1, 1]) line([[26 * m, -22], [36 * m, -3]], 9); circ(0, -58, 50, '#e2542e', 3); circ(0, -58, 39, CREAM, 2.5); for (let i = 0; i < 12; i++) circ(sin(i * PI / 6) * 33, -58 - cos(i * PI / 6) * 33, 1.8, INK); eyes(0, -68, 15, 10, o); teeth(0, -50, 28, 13, o.k); },
  compass(o) { at(0, -72, () => { box(-7, 0, 14, 74, 3, '#93a1bb', 3); }, 1, .32); at(0, -72, () => { box(-7, 0, 14, 60, 3, '#c4cedd', 3); box(-8, 48, 16, 20, 3, SUN, 2.5); poly([[-5, 68], [5, 68], [0, 78]], INK); }, 1, -.32); box(-6, -124, 12, 16, 4, '#93a1bb', 2.5); circ(0, -86, 30, '#e2542e', 3); eyes(0, -92, 12, 9.5, o); teeth(0, -77, 24, 11, o.k); },
  calc(o) { feet(22, '#3c465f'); line([[-40, -62], [-58, -52 - sin(o.t * 8) * 6]], 8); line([[40, -62], [58, -52 + sin(o.t * 8) * 6]], 8); box(-42, -116, 84, 112, 8, '#5c6882', 3); box(-33, -107, 66, 46, 5, '#bfe0a4', 2.5); eyes(0, -88, 15, 9.5, o); teeth(0, -74, 24, 9, o.k); for (let i = 0; i < 12; i++) box(-32 + i % 4 * 17, -53 + floor(i / 4) * 15, 12, 10, 2, i === 0 ? RED : i % 4 === 3 ? '#f4b02e' : '#f1f5fb', 1.5); },
  board(o) { for (const m of [-1, 1]) box(34 * m - 9, -12, 18, 12, 3, '#7a4a22', 2.5); box(-66, -98, 132, 90, 6, '#b0733a', 3); box(-56, -88, 112, 70, 3, '#2c6a4f', 2.5); g.globalAlpha *= .4; text('6×7', -36, -32, 15, '#e8f5ea', 0, '', 'ltr'); text('3×8', 37, -32, 15, '#e8f5ea', 0, '', 'ltr'); g.globalAlpha /= .4; eyes(0, -66, 22, 11, o); teeth(0, -47, 34, 14, o.k); box(-14, -15, 28, 7, 2, '#fff', 1.5); },
  pencil(o) { feet(14, '#8a5a2c'); for (const m of [-1, 1]) { line([[20 * m, -52], [38 * m, -52], [40 * m, -70 - sin(o.t * 9) * 5]], 13); line([[20 * m, -52], [38 * m, -52], [40 * m, -70 - sin(o.t * 9) * 5]], 7, SUN); } box(-22, -20, 44, 16, 4, '#f08a9c', 3); box(-22, -30, 44, 12, 0, '#c4cedd', 2.5); box(-22, -92, 44, 64, 2, SUN, 3); poly([[-22, -91], [22, -91], [0, -128]], '#f6d3a4', 3); poly([[-7, -116], [7, -116], [0, -128]], INK, 2); eyes(0, -74, 11, 9, o); teeth(0, -58, 24, 13, o.k); },
  eraser(o) { feet(24, '#e8879a'); poly([[-46, -74], [34, -92], [56, -82], [56, -18], [40, -6], [-46, -6]], '#f7a5b5', 3); poly([[22, -89], [34, -92], [56, -82], [56, -18], [40, -6], [22, -6]], '#3f7fc8', 3); poly([[12, -87], [22, -89], [22, -6], [12, -6]], '#fff', 2.5); eyes(-17, -56, 13, 10, o); teeth(-17, -38, 28, 14, o.k); },
  bag(o) { box(-16, -122, 32, 18, 8, 0, 6, '#2d5290'); feet(22, '#223d70'); box(-56, -72, 20, 50, 8, '#3565b0', 3); box(36, -72, 20, 50, 8, '#3565b0', 3); box(-44, -112, 88, 108, 16, '#4a7fd0', 3); path('M-42 -90 Q0 -78 42 -90', 0, 3); eyes(0, -78, 19, 11, o); teeth(0, -56, 60, 34, o.k); if ((o.k ?? 1) > .6) oval(0, -28, 15, 6, '#e8707c'); },
  pigeon(o) { const w = sin((o.t || 0) * 16); line([[-8, -22], [-8, 0], [-16, 0]], 4, '#e2643a'); line([[8, -22], [8, 0], [0, 0]], 4, '#e2643a'); poly([[34, -58], [78, -68], [76, -44], [36, -34]], '#5f6a80', 3); oval(8, -46, 42, 28, '#93a1bb', 3); circ(-26, -78, 23, '#7584a3', 3); path('M-44 -62 Q-26 -48 -6 -60', 0, 6, GREEN); poly([[-46, -80], [-68, -72], [-46, -68]], '#f4a62e', 2.5); eyes(-28, -82, 9, 8, o); if (o.fly) at(10, -56, () => path('M0 0 Q14 -46 48 -52 Q46 -14 18 8 Z', '#5f6a80', 3), 1, .2 + w * .7); else oval(16, -46, 24, 15, '#5f6a80', 2.5, -.15); },
  test(o) { const k = o.k ?? 1, a = sin((o.t || 0) * 5) * .12; feet(24, '#93a1bb'); at(54, -58, () => { line([[-6, 0], [14, -8]], 7); box(8, -62, 12, 56, 3, RED, 2.5); poly([[8, -62], [20, -62], [14, -78]], '#f6d3a4', 2.5); }, 1, a); line([[-50, -58], [-68, -48]], 7); path('M-52 -128 L48 -132 L54 -8 L-46 -4 Z', CREAM, 3.5); path('M48 -132 L54 -8 L46 -6 L40 -130 Z', '#d8caa4'); box(-34, -122, 66, 8, 2, '#93a1bb'); if (o.crown) at(0, -128 + (o.crownY || 0), () => path('M-26 0 L-30 -26 L-15 -13 L0 -30 L15 -13 L30 -26 L26 0 Z', SUN, 3)); if (o.asleep) { for (let i = 0; i < 6; i++) line([[-34, -102 + i * 15], [30 - hash(i) * 24, -102 + i * 15]], 3.5, '#a9b6d0'); return; } eyes(0, -88, 21, 13, { ...o, mad: 0 }); if (!o.ko && !happy) for (const m of [-1, 1]) line([[36 * m, -112], [8 * m, -100]], 7, RED); teeth(0, -64, 58, 28, k); for (let i = 0; i < 2; i++) line([[-34, -26 + i * 10], [30 - i * 18, -26 + i * 10]], 3.5, '#a9b6d0'); }
};
const mon = (n, x, y, s, o = {}, r = 0) => { happy = o.happy ? 1 : 0; at(x, y, () => MON[n]({ t: 0, ...o }), s, r); happy = 0; };

/* ---------- places ---------- */
const sky = (a, b) => { const q = g.createLinearGradient(0, 0, 0, gy); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(-60, -60, sw + 120, sh + 120); };
const cloud = (x, y, s) => at(x, y, () => { for (const [a, b, r] of [[-34, 4, 20], [-8, -8, 28], [24, 0, 22], [44, 8, 14]]) circ(a, b, r, '#fff'); g.fillStyle = '#fff'; g.fillRect(-46, 6, 96, 17); }, s);
const tree = (x, s, orange) => at(x, gy, () => { box(-8, -70, 16, 70, 3, '#8a5a34', 3); for (const [a, b, r] of [[-26, -84, 30], [26, -84, 30], [0, -112, 36]]) circ(a, b, r, '#4f9d4a', 3); for (const [a, b, r] of [[-26, -84, 27], [26, -84, 27], [0, -110, 32], [0, -84, 26]]) circ(a, b, r, '#4f9d4a'); if (orange) for (const [a, b] of [[-34, -86], [-6, -72], [24, -92], [4, -118], [38, -72], [-18, -108]]) circ(a, b, 7, '#f58a2a', 2); }, s);
const palm = (x, s) => at(x, gy, () => { path('M-6 0 Q-10 -90 2 -160 L12 -160 Q4 -90 10 0 Z', '#a9794a', 3); for (let i = 0; i < 6; i++) at(7, -160, () => path('M0 0 Q34 -26 70 14 Q32 -4 0 8 Z', '#3f8f4a', 2.5), 1, -2.7 + i * .55); }, s);
function house(x, k) { at(x, gy, () => {
  if (k === 'old') { box(-90, -200, 180, 200, 0, '#ecdcb8', 3); for (let f = 0; f < 3; f++) { const y = -186 + f * 62; box(-76, y, 66, 40, 0, '#7fa9c4', 3); for (let i = 0; i < 5; i++) line([[-76, y + 6 + i * 7], [-10, y + 6 + i * 7]], 2, '#c9dbe4'); box(14, y + 2, 60, 26, 0, '#5b87a8', 3); box(8, y + 26, 72, 16, 0, '#d9c497', 3); } at(-40, -200, () => { box(-14, -34, 34, 22, 9, '#fff', 3); line([[-20, 0], [18, -12]], 6, '#54709a'); }); }
  if (k === 'new') { box(-70, -330, 140, 330, 4, '#f4f2ec', 3); for (let f = 0; f < 7; f++) { const y = -316 + f * 45; box(-58, y, 52, 30, 2, '#8cc4e0', 2.5); box(2, y, 58, 30, 2, '#a8d6ec', 2.5); line([[2, y + 18], [60, y + 18]], 3, '#fff'); } box(-24, -30, 48, 30, 3, '#54709a', 3); }
  if (k === 'roof') { box(-80, -110, 160, 110, 0, '#fff4dc', 3); poly([[-98, -108], [98, -108], [54, -168], [-54, -168]], '#cf5a3c', 3); for (const m of [-1, 1]) { box(44 * m - 20, -84, 40, 38, 0, '#8cc4e0', 3); box(44 * m - 28, -86, 10, 42, 0, '#3f8060', 2); box(44 * m + 18, -86, 10, 42, 0, '#3f8060', 2); } box(-15, -58, 30, 58, 2, '#8a5a34', 3); }
  if (k === 'school') { box(-190, -190, 380, 190, 0, '#efe0be', 3.5); box(-190, -190, 380, 16, 0, '#4c8f8c', 3); for (let f = 0; f < 2; f++) for (const wx of [-168, -104, 60, 124]) { const y = -160 + f * 74; box(wx, y, 48, 46, 0, '#7fb4d4', 3); for (let i = 1; i < 4; i++) line([[wx + i * 12, y], [wx + i * 12, y + 46]], 2, '#3a6ea8'); } box(-40, -98, 80, 98, 0, '#3f7fc8', 3.5); line([[0, -98], [0, 0]], 3); box(-62, -152, 124, 40, 4, '#2f6aa8', 3.5); text('בית ספר', 0, -131, 27, '#fff'); line([[-150, -190], [-150, -262]], 5); box(-150, -260, 58, 36, 0, '#fff', 2.5); line([[-149, -254], [-93, -254]], 5, '#3a6ea8'); line([[-149, -230], [-93, -230]], 5, '#3a6ea8'); star(-121, -242, 8, '#3a6ea8'); }
}); }
/* a street that repeats: x = how far the camera went */
function street(x, noSchool) {
  const far = (n, sp, w, fn) => { const s = -(x * sp) % w; for (let i = -1; i <= sw / w + 1; i++) fn(s + i * w, i + floor(x * sp / w), n); };
  far(0, .2, 90, (a, i) => { const q = 110 + hash(i, 3) * 150; g.globalAlpha = .5; box(a, gy - q, 76, q, 0, '#b8d4e4'); g.globalAlpha = 1; });
  const L = ['old', 'new', 'roof', 'old', 'roof', 'new'], w = 250; const s = -(x * .7); for (let i = floor(-s / w) - 1; i < (-s + sw) / w + 1; i++) { house(s + i * w + 125, L[((i % 6) + 6) % 6]); }
  for (let i = floor(-s / w) - 1; i < (-s + sw) / w + 1; i++) (i % 2 ? tree(s + i * w, .95, 1) : palm(s + i * w, .95));
  ground(x);
}
function ground(x) { g.fillStyle = '#e4cfa4'; g.fillRect(-60, gy - 4, sw + 120, 42); g.fillStyle = '#c9b184'; for (let i = floor(x / 48) - 2; i < (x + sw) / 48 + 2; i++) g.fillRect(i * 48 - x, gy - 4, 3, 42); for (let i = floor(x / 60) - 2; i < (x + sw) / 60 + 2; i++) { g.fillStyle = i % 2 ? '#fff' : RED; g.fillRect(i * 60 - x, gy + 38, 61, 14); } g.fillStyle = '#5c6478'; g.fillRect(-60, gy + 52, sw + 120, sh); g.fillStyle = '#e8ecf4'; for (let i = floor(x / 150) - 1; i < (x + sw) / 150 + 1; i++) g.fillRect(i * 150 - x, gy + 116, 76, 10); if (P) { g.fillStyle = '#7ab054'; g.fillRect(-60, gy + 200, sw + 120, sh); } line([[-60, gy - 4], [sw + 60, gy - 4]], 3); }

/* ---------- scenes ---------- */
const mid = () => sw / 2, big = () => P ? 1.25 : 1;
const S = {
  town(t) {
    const d = ease(seg(t, 0, 3)); g.fillStyle = '#000'; sky(`hsl(${mix(222, 200, d)} 62% ${mix(46, 76, d)}%)`, `hsl(${mix(24, 48, d)} 92% ${mix(68, 86, d)}%)`);
    at(P ? sw * .7 : sw * .72, mix(gy + 40, P ? 330 : 150, out(seg(t, .2, 4.2))), () => { for (let i = 0; i < 12; i++) at(0, 0, () => poly([[-9, -66], [9, -66], [0, -92]], SUN), 1, i * PI / 6 + t * .35); circ(0, 0, 56, SUN, 3.5); circ(-18, -4, 5, INK); circ(18, -4, 5, INK); path('M-14 14 Q0 28 14 14', 0, 4); }, P ? 1.15 : 1);
    cloud(sw * .2 + t * 12, P ? 260 : 120, 1.1); cloud(sw * .52 + t * 8, P ? 430 : 210, .8); cloud(sw * .95 + t * 10, P ? 200 : 90, .9);
    const cam = 60 + t * 46; street(cam);
    const px = mix(sw + 100, -140, seg(t, 1.6, 5.4)); mon('pigeon', px, (P ? 560 : 270) + sin(t * 3) * 22, .9, { t, fly: 1, mad: 0 });
  },
  room(t) {
    const floorY = P ? gy + 24 : gy - 14; g.fillStyle = '#f7d9a8'; g.fillRect(-60, -60, sw + 120, sh + 120); g.fillStyle = '#f2cd92'; for (let i = 0; i < sw / 60 + 2; i += 2) g.fillRect(i * 60 - 30, -60, 60, floorY + 60); g.fillStyle = '#c98f56'; g.fillRect(-60, floorY, sw + 120, sh); for (let i = 0; i < 6; i++) line([[-60, floorY + 34 + i * 46], [sw + 60, floorY + 34 + i * 46]], 3, '#b27a44'); box(-60, floorY - 14, sw + 120, 16, 0, '#fff', 3);
    const c = mid(), wx = P ? c - 170 : c - 330, wy = P ? 320 : 130; box(wx - 90, wy, 180, 170, 4, '#a8dcf4', 5, '#fff'); g.save(); g.beginPath(); g.rect(wx - 88, wy + 2, 176, 166); g.clip(); circ(wx + 40, wy + 50, 26, SUN); cloud(wx - 30 + t * 4, wy + 60, .6); circ(wx - 60, wy + 176, 50, '#4f9d4a'); circ(wx + 40, wy + 190, 60, '#5fae57'); g.restore(); line([[wx, wy], [wx, wy + 170]], 6, '#fff'); box(wx - 94, wy - 4, 188, 178, 6, 0, 3.5); for (const m of [-1, 1]) path(`M${wx + m * 104} ${wy - 14} Q${wx + m * 60} ${wy + 90} ${wx + m * 112} ${wy + 190} Z`, '#e2643a', 3); line([[wx - 124, wy - 14], [wx + 124, wy - 14]], 8, '#8a5a34');
    const qx = P ? c + 170 : c + 320, qy = P ? 340 : 140; at(qx, qy + 70, () => { box(-66, -76, 132, 152, 4, '#2d3d78', 3.5); text('2+2', 0, -34, 42, SUN, 0, '', 'ltr'); text('=4', 0, 14, 42, '#fff', 0, '', 'ltr'); star(0, 52, 13, SUN); }, 1, .05);
    const nx = c + (P ? 190 : 230), ring = seg(t, 2.3, 2.5) * (1 - seg(t, 3.9, 4)); box(nx - 56, floorY - 90, 112, 96, 5, '#a9693a', 3.5); box(nx - 42, floorY - 72, 84, 28, 3, '#bd7c48', 3); circ(nx, floorY - 58, 5, SUN, 2);
    at(nx + sin(t * 70) * 5 * ring, floorY - 92 - abs(sin(t * 26)) * 12 * ring, () => { for (const m of [-1, 1]) { at(17 * m, -52, () => path('M-10 3 A10 9 0 0 1 10 3 Z', '#f4b02e', 3), 1, m * .5); line([[13 * m, -10], [18 * m, 0]], 5); } circ(0, -29, 25, '#4a7fd0', 3); circ(0, -29, 18, CREAM, 2); line([[0, -29], [0, -41]], 3); line([[0, -29], [-8, -25]], 3); }, 1.15, sin(t * 60) * .12 * ring);
    if (ring) for (let i = 0; i < 6; i++) { const a = -PI + i * PI / 5; line([[nx + cos(a) * 62, floorY - 128 + sin(a) * 62], [nx + cos(a) * (78 + sin(t * 40) * 6), floorY - 128 + sin(a) * (78 + sin(t * 40) * 6)]], 5, RED); }
    const rx = c - (P ? 60 : 20), s = P ? 2.7 : 2.3, awake = t > 2.55, jump = seg(t, 2.55, 3.15), capT = seg(t, 4.1, 4.65), land = seg(t, 4.65, 5), y = floorY + 24 - sin(jump * PI) * 90;
    box(rx - 120, floorY + 14, 240, 26, 13, '#5fb8a4', 3.5); shade(rx, floorY + 26, 90 - sin(jump * PI) * 30);
    robot(rx, y, s, { blink: awake ? (t > 5.6 && t < 5.74 ? 1 : 0) : 1, wide: awake && t < 3.8 ? 1.12 : 1, mouth: !awake ? 'flat' : t < 3.5 ? 'oh' : t > 4.7 ? 'open' : 'grin', look: t > 3.6 && t < 4.65 ? [0, -1] : [0, 0], armL: !awake ? 0 : t < 3.4 ? 1.7 : t > 4.8 ? 1.5 + sin(t * 9) * .25 : 0, armR: !awake ? 0 : t < 3.4 ? 1.7 : t > 4.8 ? 1.5 - sin(t * 9) * .25 : 0, cap: t < 4.1 ? null : mix(-320, 0, capT * capT), tilt: awake ? 0 : .1 + sin(t * 2) * .03, sq: awake ? sin(land * PI) * .13 + (jump > .9 && jump < 1 ? .06 : 0) : sin(t * 3) * .015 });
    if (!awake) for (let i = 0; i < 3; i++) { const k = (t * .55 + i / 3) % 1; g.globalAlpha = sin(k * PI); text('Z', rx + 130 + k * 60, floorY - 250 - k * 110, 30 + k * 34, '#2d3d78', 8, '#fff', 'ltr'); g.globalAlpha = 1; }
    if (t > 4.65 && t < 5.4) burst(rx, floorY - 230, t - 4.65, 12, 190);
  },
  class(t) {
    const wake = seg(t, 2.8, 3.1), q = t > 2.8 && t < 4.2 ? (4.2 - t) * 9 : t > 1.2 && t < 2.8 ? 1.5 : 0; g.translate(sin(t * 60) * q, cos(t * 47) * q);
    const wall = wake ? '#4a3a68' : '#d8e6d2', low = wake ? '#33284e' : '#7fb8a8', fl = P ? gy + 10 : gy - 24; g.fillStyle = wall; g.fillRect(-60, -60, sw + 120, sh + 120); g.fillStyle = low; g.fillRect(-60, fl - 130, sw + 120, 130); line([[-60, fl - 130], [sw + 60, fl - 130]], 5, wake ? SUN : '#2f6a68'); g.fillStyle = wake ? '#5a3f62' : '#dccfb4'; g.fillRect(-60, fl, sw + 120, sh); for (let i = -2; i < sw / 90 + 2; i++) line([[i * 90, fl], [mid() + (i * 90 - mid()) * 1.9, sh + 40]], 3, wake ? '#4a3254' : '#c4b594');
    const c = mid(), bw = P ? 540 : 660, by = P ? 330 : 90, bh = P ? 330 : 250; box(c - bw / 2, by, bw, bh, 5, '#a8713c', 4); box(c - bw / 2 + 14, by + 14, bw - 28, bh - 28, 2, '#2c6a4f', 3); g.globalAlpha = .75; text('8 × 7 = ?', c - bw * .24, by + 70, 40, '#e8f5ea', 0, '', 'ltr'); text('36 : 4', c + bw * .26, by + 74, 36, '#e8f5ea', 0, '', 'ltr'); text('שקט, מבחן!', c + bw * .24, by + bh - 54, 32, '#ffe9a0'); g.globalAlpha = 1;
    for (const dx of P ? [-250, 250] : [-450, 450]) desk(c + dx, fl + 40, .9);
    const flash = seg(t, 2.7, 2.8) * (1 - seg(t, 2.8, 3.25)); if (t > 2.8) for (let i = 0; i < 16; i++) { const a = i * PI / 8 + t * .3, r = 900; g.globalAlpha = .16; poly([[c, fl - 130], [c + cos(a) * r, fl - 130 + sin(a) * r], [c + cos(a + .19) * r, fl - 130 + sin(a + .19) * r]], '#ffcb2e'); g.globalAlpha = 1; }
    desk(c, fl + 60, 1.35);
    const top = fl + 60 - 88 * 1.35, wob = t > 1.2 && t < 2.8 ? sin(t * 34) * .09 * seg(t, 1.2, 2.6) : 0;
    if (t < 2.8) at(c, top + 4, () => at(0, -abs(wob) * 60, () => MON.test({ asleep: 1, t: 0 }), .8, wob), 1); else { const k = back(seg(t, 2.8, 3.5)), s = mix(.8, P ? 2.3 : 2.05, k), laugh = t > 3.8 ? abs(sin(t * 9)) : 1; at(c, top + 4, () => MON.test({ t, crown: 1, crownY: mix(-260, 0, out(seg(t, 3.4, 3.9))), k: .55 + laugh * .45, look: [sin(t * 1.6), 0] }), s, sin(t * 4) * .03); }
    if (flash) { g.globalAlpha = flash; g.fillStyle = '#fff'; g.fillRect(-60, -60, sw + 120, sh + 120); g.globalAlpha = 1; }
    if (t > 2.8) for (const m of [-1, 1]) if (hash(floor(t * 7), m) > .55) { const x = c + m * sw * .36; poly([[x, -10], [x - 34, 110], [x - 8, 104], [x - 40, 230], [x + 26, 84], [x + 2, 90], [x + 30, -10]], '#fff2a8', 3); }
  },
  gear(t) {
    const c = mid(); g.fillStyle = '#3f6a9a'; g.fillRect(-60, -60, sw + 120, sh + 120); g.translate(c, P ? 600 : 330); for (let i = 0; i < 20; i += 2) { const a = i * PI / 10 + t * .25; poly([[0, 0], [cos(a) * 1100, sin(a) * 1100], [cos(a + PI / 10) * 1100, sin(a + PI / 10) * 1100]], '#4a7aae'); } g.translate(-c, P ? -600 : -330);
    const L = P ? [['bag', 180, 420], ['calc', 545, 420], ['clock', 170, 680], ['book', 365, 690], ['pencil', 565, 680], ['eraser', 200, 930], ['compass', 370, 930], ['board', 550, 930]] : [['bag', 330, 300], ['calc', 535, 285], ['clock', 745, 285], ['compass', 950, 300], ['eraser', 260, 520], ['pencil', 480, 530], ['book', 720, 530], ['board', 985, 520]];
    L.forEach(([n, x, y], i) => { const a = t - .35 - i * .36, k = back(seg(a, 0, .4)); if (a <= 0) return; const hop = a > .5 ? abs(sin((t + i * .13) * 6)) * 16 : 0; if (a < .5) burst(x, y - 60, a, 9, 120); shade(x, y + 3, 52 * k); mon(n, x, y - hop, 1.42 * k * (P ? .98 : 1), { t: t + i, k: .6 + abs(sin(t * 7 + i)) * .4, look: [sin(t * 2 + i), 0] }, sin(t * 6 + i) * .06); });
  },
  run(t) {
    sky('#6fc0ea', '#fdf0c8'); const x = 900 + t * 430 - max(0, t - 4.2) ** 2 * 110, c = mid(); cloud(sw * .25 - t * 20, P ? 260 : 110, 1); cloud(sw * .8 - t * 14, P ? 400 : 170, .8); street(x);
    const sx = sw + 330 - (x - 2130); if (sx < sw + 420) { house(sx - (P ? 90 : 0), 'school'); ground(x); }
    const rx = mix(-140, c - (P ? 40 : 160), out(seg(t, .1, 1.2))), y = gy + 26; if (t > .8) for (let i = 0; i < 7; i++) { const k = (t * 2.4 + hash(i)) % 1; g.globalAlpha = .7 * (1 - k); line([[rx - 120 - k * 240, y - 40 - hash(i, 2) * 230], [rx - 190 - k * 300, y - 40 - hash(i, 2) * 230]], 6, '#fff'); g.globalAlpha = 1; }
    for (let i = 0; i < 5; i++) { const k = (t * 2 + i / 5) % 1; g.globalAlpha = .7 * (1 - k); circ(rx - 60 - k * 120, y - 6 - k * 26, 8 + k * 18, '#fff'); g.globalAlpha = 1; }
    shade(rx, y + 2, 84); at(rx, y - abs(sin(t * 13)) * 12, () => robot(0, 0, P ? 2.5 : 2.15, { step: t * 13, armL: .8 + sin(t * 13) * .7, armR: .8 - sin(t * 13) * .7, mouth: 'open', look: [1, 0], tilt: .04 }), 1, .07);
  },
  fight(t) {
    const Q = [[0, 2.8, 'board', '8 × 7 =', '56'], [2.8, 5.4, 'calc', '36 : 4 =', '9'], [5.4, 8, 'pencil', '250 + 250 =', '500']], i = t < 2.8 ? 0 : t < 5.4 ? 1 : 2, [a, , n, q, ans] = Q[i], u = t - a, c = mid(), COL = [['#f2a65a', '#f7bd7c'], ['#6fc0b0', '#8ed2c4'], ['#8f8fdc', '#a8a8e8']][i];
    g.fillStyle = COL[0]; g.fillRect(-60, -60, sw + 120, sh + 120); for (let j = -1; j < 14; j++) { const y = j * 100 - (t * 60) % 100; poly([[-60, y], [sw + 60, y - 160], [sw + 60, y - 110], [-60, y + 50]], COL[1]); }
    const fy = P ? 900 : 560, L = c - (P ? 170 : 300), R = c + (P ? 175 : 300); oval(L, fy, P ? 150 : 190, 30, '#fff8', 0); oval(R, fy - 20, P ? 140 : 180, 28, '#fff8', 0);
    const dodge = i === 1, hitAt = dodge ? 1.75 : 1.45, go = seg(u, hitAt - .28, hitAt), home = seg(u, hitAt + .12, hitAt + .5), dx = (R - L - 130) * (go * go - ease(home)), hop = dodge ? sin(seg(u, .55, 1.15) * PI) * 200 : 0, hit = u > hitAt, h = u - hitAt;
    const shake = hit && h < .3 ? (.3 - h) * 50 : 0; g.translate(sin(t * 90) * shake, cos(t * 70) * shake);
    const ink = u < .35 ? out(u / .35) : 1, rush = dodge ? sin(seg(u, .5, 1.2) * PI) * (R - L - 40) : 0, fx = hit ? R + out(seg(h, .05, .8)) * 420 : R + (1 - ink) * 400 - rush, fyy = fy - 20 - (hit ? out(seg(h, .05, .8)) * 330 : 0);
    if (!hit || h < .8) mon(n, fx, fyy + (hit ? 0 : -abs(sin(t * 7)) * 8), (P ? 1.75 : 1.8), { t, k: hit ? 1 : .7, ko: hit, look: [-1, 0] }, hit ? h * 7 : dodge && rush ? -.15 : 0);
    shade(L + dx, fy + 4, 80); robot(L - (1 - ink) * 400 + dx, fy - hop - sin(go * PI) * 30, P ? 2.05 : 2.1, { look: [1, hop > 60 ? 1 : 0], mouth: hit ? 'open' : hop > 40 ? 'oh' : 'grin', armR: go > 0 && home < .5 ? 1.35 : hit ? 1.6 + sin(t * 14) * .2 : 0, armL: hit && home >= .5 ? 1.6 - sin(t * 14) * .2 : hop ? 1.2 : 0, tilt: go && !home ? .12 : 0 });
    if (hit && h < .45) { star(R - 30, fy - 120, 110 * out(h / .2) * (1 - seg(h, .25, .45)), '#fff', h * 2, 5); star(R - 30, fy - 120, 74 * out(h / .2) * (1 - seg(h, .25, .45)), SUN, -h * 2, 4); } if (hit) burst(R - 20, fy - 120, h, 18, 320);
    const known = u > hitAt - .5, k = back(seg(u, .15, .5)), y = P ? 420 : 170; at(c, y, () => { g.font = '900 66px Rubik'; const qw = g.measureText(q).width, aw = g.measureText(ans).width, all = qw + 18 + aw, w = all + 70; box(-w / 2, -58, w, 116, 18, '#fff', 6); text(q, -all / 2 + qw / 2, 4, 66, INK, 0, '', 'ltr'); const b = known ? back(seg(u, hitAt - .5, hitAt - .25)) : 0; at(all / 2 - aw / 2, 4, () => text(known ? ans : '?', 0, 0, 66, known ? '#1f8a58' : RED, 0, '', 'ltr'), known ? max(.01, b) : 1 + sin(t * 9) * .1); }, max(.01, k));
    if (i === 2 && h > .35) { const z = back(seg(h, .35, .7)); at(R, fy - 190, () => { circ(0, 0, 84, '#fff', 5); circ(0, 0, 72, '#ffe9a0', 3); star(0, 0, 50, SUN, sin(t * 3) * .15, 4); }, max(.01, z), sin(t * 4) * .1); }
  },
  title(t) {
    const c = mid(); sky('#58b0e4', '#fdf0c8'); for (let i = 0; i < 24; i += 2) { const a = i * PI / 12 + t * .12, o = P ? 760 : 400; g.globalAlpha = .28; poly([[c, o], [c + cos(a) * 1200, o + sin(a) * 1200], [c + cos(a + PI / 12) * 1200, o + sin(a + PI / 12) * 1200]], '#fff'); g.globalAlpha = 1; }
    house(c, 'school'); for (const m of P ? [-1, 1] : [-1, 1, -1.75, 1.75]) tree(c + m * 270, 1.05, 1); ground(300);
    const L = P ? [['pencil', -235, 60], ['book', 230, 60], ['clock', -225, 215], ['bag', 225, 215]] : [['pencil', -330, 30], ['book', 330, 30], ['clock', -465, 40], ['bag', 465, 40]]; L.forEach(([n, x, y], i) => { const k = back(seg(t, .9 + i * .15, 1.4 + i * .15)); if (k) { shade(c + x, gy + y + 2, 50); mon(n, c + x, gy + y - abs(sin(t * 5 + i)) * 14, 1.1 * k, { t: t + i, k: .6 }); } });
    const j = out(seg(t, 0, .5)), y = gy + (P ? 120 : 22); shade(c, y + 2, 90); robot(c, y - sin(seg(t, 1.9, 2.4) * PI) * 50 + (1 - j) * 500, P ? 2.5 : 1.95, { mouth: t % 1.2 < .7 ? 'open' : 'grin', armR: 1.75 + sin(t * 10) * .3, armL: .3, blink: t > 3.1 && t < 3.24 ? 1 : 0 });
    const lg = (s, y, size, a) => { const k = back(seg(t, a, a + .45)); if (!k) return; at(c, y, () => { text(s, 0, 11, size, INK, 24); text(s, 0, 11, size, RED, 12, RED); text(s, 0, 0, size, SUN, 14); text(s, 0, 0, size, SUN); }, k, (1 - k) * -.2); };
    if (P) { lg('מבחן', 215, 112, .3); lg('המתמטיקה', 335, 104, .5); lg('של רובוטי', 455, 104, .7); } else { lg('מבחן המתמטיקה', 142, 100, .3); lg('של רובוטי', 254, 100, .6); }
    if (t > .8) for (let i = 0; i < 60; i++) { const k = t - .8 - hash(i) * .8; if (k < 0) continue; at(hash(i, 1) * sw + sin(k * 3 + i) * 30, -20 + k * (170 + hash(i, 2) * 150), () => { g.fillStyle = [RED, SUN, GREEN, '#4a7fd0', '#e0578a'][i % 5]; g.fillRect(-7, -5, 14, 10); }, 1, k * 5 + i); }
  }
};
const desk = (x, y, s) => at(x, y, () => { line([[-60, -84], [-70, 0]], 9, '#54709a'); line([[60, -84], [70, 0]], 9, '#54709a'); box(-84, -96, 168, 18, 5, '#d9a05c', 3.5); }, s);
const burst = (x, y, k, n, r) => { if (k < 0 || k > .8) return; const q = out(k / .8); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + hash(i) * .5, d = r * (.5 + hash(i, 2) * .5) * q; g.globalAlpha = 1 - k / .8; star(x + cos(a) * d, y + sin(a) * d + q * q * 40, 9 + hash(i, 3) * 11, [SUN, '#fff', '#f58a2a', '#8cc4e0'][i % 4], a + k * 4, 2.5); g.globalAlpha = 1; } };
function caption(list, t) {
  for (const [a, b, s] of list) { if (t < a || t > b) continue; const k = back(seg(t, a, a + .3)) * (1 - ease(seg(t, b - .18, b))), y = P ? 1090 : 612; if (k <= 0) continue; const size = P ? 40 : 42; g.font = `900 ${size}px Rubik`; const w = g.measureText(s).width, two = P && w > 520, L = two ? split(s) : [s], ww = max(...L.map(x => g.measureText(x).width)) + 56, hh = L.length * 50 + 22; at(mid(), y, () => { box(-ww / 2 + 5, -hh / 2 + 7, ww, hh, 18, INK); box(-ww / 2, -hh / 2, ww, hh, 18, CREAM, 5); L.forEach((x, i) => text(x, 0, (i - (L.length - 1) / 2) * 50 + 3, size)); }, k); }
}
const split = s => { const w = s.split(' '); let best, d = 1e9; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), q = abs(a.length - b.length); if (q < d) { d = q; best = [a, b]; } } return best; };
function draw(ctx, w, h, t) {
  g = ctx; W = w; H = h; P = h > w; const u = min(w, h) / 720; sw = w / u; sh = h / u; gy = P ? 900 : 540; let i = SCENES.length - 1; while (SCENES[i].at > t) i--; const s = SCENES[i], q = t - s.at, end = (SCENES[i + 1]?.at ?? END) - s.at;
  g.setTransform(u, 0, 0, u, 0, 0); g.globalAlpha = 1; g.save(); S[s.id](q); g.restore(); g.globalAlpha = 1; caption(s.text, q);
  /* the circle that closes and opens between scenes */
  const k = i === 0 ? ease(seg(q, 0, .6)) : ease(seg(q, 0, .32)), z = 1 - ease(seg(q, end - .32, end - .02)), r = min(k, z) * Math.hypot(sw, sh) / 2; if (min(k, z) < 1) { g.beginPath(); g.rect(-10, -10, sw + 20, sh + 20); g.arc(sw / 2, sh / 2, max(0, r), 0, 2 * PI, true); g.fillStyle = INK; g.fill(); }
}
if (typeof window !== 'undefined') Object.assign(window, { draw, SCENES, END });
