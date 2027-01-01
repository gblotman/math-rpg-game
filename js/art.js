/* כל הציורים במשחק נוצרים כאן בקוד, פיקסל-פיקסל. אין קובצי תמונה.
   Art.get(name) מחזיר {c: canvas, d: עומק מוצק באריחים, labels}. */
const Art = (() => {
  const INK = '#1d2b4a', T = 16;
  const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
  function make(w, h, draw, outline = INK) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const el = (cx, cy, rx, ry, col) => { g.fillStyle = col; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const k = 1 - ((y + .5 - cy) / ry) ** 2; if (k <= 0) continue; const dx = Math.sqrt(k) * rx; g.fillRect(Math.round(cx - dx), y, Math.max(1, Math.round(dx * 2)), 1); } };
    const poly = (p, col) => { g.fillStyle = col; const ys = p.map(a => a[1]); for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) { const xs = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], m = y + .5; if ((a[1] <= m && b[1] > m) || (b[1] <= m && a[1] > m)) xs.push(a[0] + (m - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) g.fillRect(Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1); } };
    const ln = (x0, y0, x1, y1, col, t = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n - (t - 1) / 2, y0 + (y1 - y0) * i / n - (t - 1) / 2, t, t, col); };
    draw({ g, r, el, poly, ln, w, h }); g.setTransform(1, 0, 0, 1, 0, 0);
    if (outline) {
      const d = g.getImageData(0, 0, w, h), a = d.data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0, put = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) put.push([x, y]);
      g.fillStyle = outline; put.forEach(([x, y]) => g.fillRect(x, y, 1, 1));
    }
    return c;
  }

  /* ---------- דמויות 16×24 ---------- */
  const LOOKS = {
    teacher: { hair: '#8a4a2a', skin: '#eab88a', shirt: '#4c9a7a', pants: '#6a4a7a', long: 1, glasses: 1, adult: 1 },
    teacher1: { hair: '#c4cad3', skin: '#eab88a', shirt: '#3f6fa8', pants: '#5a4a3a', adult: 1, glasses: 1, brow: 1 },
    guard: { hair: '#c9c9c9', skin: '#d79a6c', shirt: '#7fb0d8', pants: '#2e3a55', cap: '#2e3a55', adult: 1 },
    janitor: { hair: '#777', skin: '#c98a5e', shirt: '#3f6fb0', pants: '#3f6fb0', adult: 1, stache: 1 },
    secretary: { hair: '#a8502e', skin: '#eab88a', shirt: '#2f8a8a', pants: '#3a3f5a', long: 1, adult: 1 },
    librarian: { hair: '#d8d2c8', skin: '#eab88a', shirt: '#8a5fa8', pants: '#4a3a5a', long: 1, glasses: 1, adult: 1 },
    coach: { hair: '#2c2230', skin: '#c98a5e', shirt: '#d9502e', pants: '#26304a', adult: 1 },
    grocer: { hair: '#8a8a8a', skin: '#d79a6c', shirt: '#f0e6d0', pants: '#5a4a3a', stache: 1, adult: 1, apron: '#4c8a4a' },
    falafel: { hair: '#2c2230', skin: '#c98a5e', shirt: '#f2b134', pants: '#5a4a3a', cap: '#fff', adult: 1 },
    rabbi: { hair: '#5a5048', skin: '#eab88a', shirt: '#26304a', pants: '#1f2740', adult: 1, glasses: 1, beard: 1, brim: '#1b2030' },
    grandma: { hair: '#dcd6e4', skin: '#eab88a', shirt: '#b05a8a', pants: '#6a4a7a', adult: 1, glasses: 1 },
    kidA: { hair: '#c98a3a', skin: '#f0c49a', shirt: '#5fae57', pants: '#6a5a4a' },
    kidB: { hair: '#2c2230', skin: '#a8693e', shirt: '#f2d04a', pants: '#3e6fa8', long: 1 },
    kidC: { hair: '#8a3a22', skin: '#f0c49a', shirt: '#9a6ad0', pants: '#4a4f6a' },
    driver: { hair: '#4a4038', skin: '#d79a6c', shirt: '#a8d0e8', pants: '#26304a', cap: '#2f6fa0', adult: 1, stache: 1 },
    orchard: { hair: '#c9c9c9', skin: '#c98a5e', shirt: '#6a9a4a', pants: '#7a5a3a', cap: '#f2d04a', adult: 1 },
    neighbor: { hair: '#2c2230', skin: '#a8693e', shirt: '#e0578a', pants: '#3a3f5a', long: 1, adult: 1 },
    principal: { hair: '#4a3a3a', skin: '#dba176', shirt: '#26304a', pants: '#26304a', long: 1, adult: 1, glasses: 1 }
  };
  const shade = (hex, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.length === 4 ? hex[(i + 1) / 2] + hex[(i + 1) / 2] : hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
  function person(look, dir, f, hat) {
    const L = LOOKS[look];
    const c = make(18, 26, ({ r, g }) => {
      if (dir === 'left') { g.translate(18, 0); g.scale(-1, 1); }
      g.translate(1, 1); const side = dir === 'left' || dir === 'right', up = dir === 'up';
      const hs = shade(L.hair, L.brow ? .88 : .78), ss = shade(L.skin, .86), sh = shade(L.shirt, .8), k = f === 1 || f === 2 ? 1 : 0, b = k; /* f: 1, 2 = הליכה, 3 = שמחים בידיים למעלה, 4 = מעודדים ביד אחת */
      const shoe = '#f4f0e6', y = -0 + 0;
      // רגליים
      if (side) { r(6 - (f === 1 ? 2 : 0), 19, 3, 3, L.pants); r(6 - (f === 1 ? 3 : 0), 22, 4, 2, shoe); r(8 + (f === 1 ? 1 : 0), 19, 3, 3, shade(L.pants, .85)); r(8 + (f === 1 ? 2 : 0), 22, 4, 2, shoe); }
      else { r(4, 19, 3, f === 2 ? 2 : 3, L.pants); r(9, 19, 3, f === 1 ? 2 : 3, L.pants); r(4, f === 2 ? 21 : 22, 3, 2, shoe); r(9, f === 1 ? 21 : 22, 3, 2, shoe); }
      g.translate(0, b ? -1 : 0);
      // גוף
      r(4, 12, 8, 6, L.shirt); r(4, 16, 8, 2, sh); r(4, 18, 8, 2, L.pants);
      if (side) { if (L.bag) { r(1, 12, 4, 6, L.bag); r(1, 15, 4, 3, shade(L.bag, .8)); } r(7, 13, 3, 4, sh); r(7 + (k ? 1 : 0), 17, 3, 1, L.skin); }
      else if (f > 2) { r(12, 9, 2, 5, L.shirt); r(12, 7, 2, 2, L.skin); if (f === 3) { r(2, 9, 2, 5, L.shirt); r(2, 7, 2, 2, L.skin); } else { r(2, 12, 2, 5, L.shirt); r(2, 17, 2, 1, L.skin); } }
      else { r(2, 12, 2, 5, L.shirt); r(12, 12, 2, 5, L.shirt); r(2, 17 - (f === 1 ? 1 : 0), 2, 1, L.skin); r(12, 17 - (f === 2 ? 1 : 0), 2, 1, L.skin); }
      if (L.bag && dir === 'down') { r(5, 12, 1, 5, L.bag); r(10, 12, 1, 5, L.bag); }
      if (L.bag && up) { r(4, 11, 8, 8, L.bag); r(5, 15, 6, 3, shade(L.bag, .8)); r(6, 12, 4, 1, shade(L.bag, 1.2)); }
      if (L.apron && !up) r(5, 14, 6, 5, L.apron);
      if (L.cross && dir === 'down') { r(9, 13, 1, 3, '#d9302e'); r(8, 14, 3, 1, '#d9302e'); }
      // ראש
      if (up) { r(3, 2, 10, 9, L.hair); r(4, 1, 8, 1, L.hair); r(4, 9, 8, 2, hs); if (L.long) { r(3, 9, 10, 5, L.hair); r(4, 13, 8, 1, hs); } }
      else if (side) { r(4, 1, 8, 3, L.hair); r(3, 2, 6, 8, L.hair); r(7, 5, 6, 6, L.skin); r(7, 10, 5, 1, ss); r(11, 7, 1, 2, INK); r(7, 4, 6, 1, hs); r(6, 7, 1, 2, ss); if (L.long) { r(2, 6, 4, 8, L.hair); r(2, 12, 4, 2, hs); } if (L.glasses) { r(10, 6, 3, 1, '#333'); r(7, 7, 3, 1, '#333'); } if (L.stache) r(10, 9, 3, 1, L.hair); }
      else { r(4, 1, 8, 1, L.hair); r(3, 2, 10, 5, L.hair); r(4, 5, 8, 6, L.skin); r(4, 10, 8, 1, ss); r(3, 7, 1, 2, L.skin); r(12, 7, 1, 2, L.skin); r(4, 4, 8, 1, hs); r(4, 5, 2, 1, L.hair); r(9, 5, 3, 1, L.hair); r(5, 7, 1, 2, INK); r(10, 7, 1, 2, INK); r(4, 9, 1, 1, '#e58a78'); r(11, 9, 1, 1, '#e58a78'); r(7, 9, 2, 1, '#a5493a'); if (L.long) { r(2, 4, 2, 10, L.hair); r(12, 4, 2, 10, L.hair); } if (L.glasses) { r(4, 6, 3, 1, '#333'); r(9, 6, 3, 1, '#333'); r(7, 7, 2, 1, '#333'); } if (L.stache) r(6, 9, 4, 1, L.hair); }
      /* שיער קצר עם מצח גלוי ופאות, כדי ששיער בהיר לא ייראה כמו כובע */
      if (L.brow && side) { r(9, 3, 4, 2, L.skin); r(8, 2, 1, 1, hs); r(5, 5, 1, 3, hs); }
      else if (L.brow && !up) { r(5, 3, 6, 3, L.skin); r(8, 3, 3, 1, L.hair); r(6, 1, 1, 2, hs); r(9, 1, 1, 1, hs); r(3, 6, 1, 2, L.hair); r(12, 6, 1, 2, L.hair); }
      if (L.beard) { // זקן, כובע רחב שוליים ומיקרופון
        if (side) { r(8, 9, 5, 3, L.hair); r(9, 12, 3, 2, L.hair); r(12, 13, 2, 2, '#c8ccd4'); r(11, 15, 2, 2, L.skin); r(11, 15, 1, 3, '#444'); }
        else if (!up) { r(7, 12, 2, 6, '#fff'); r(4, 9, 8, 3, L.hair); r(5, 12, 6, 2, L.hair); r(7, 10, 2, 1, '#a5493a'); r(11, 12, 2, 2, '#c8ccd4'); r(11, 14, 2, 3, '#444'); r(12, 15, 2, 2, L.skin); }
        r(3, 1, 10, 3, L.brim); r(1, 4, 14, 1, L.brim); r(3, 3, 10, 1, '#4a5470');
      }
      if (f > 2 && !side && !up) { r(6, 9, 4, 1, '#a5493a'); r(7, 10, 2, 1, '#a5493a'); r(7, 9, 2, 1, '#fff'); if (L.long || f === 3) for (const x of f === 3 ? [2, 12] : [12]) { r(x, 8, 2, 6, L.shirt); r(x, 6, 2, 2, L.skin); } }
      const H = hat || (L.cap && 'cap0');
      if (H === 'hat_tembel') { r(3, 0, 10, 4, '#4a78c0'); r(1, 4, 14, 2, '#3a62a4'); r(5, 0, 6, 1, '#6a94d6'); }
      if (H === 'hat_cap') { r(3, 1, 10, 4, '#d9302e'); r(5, 0, 6, 1, '#e85a50'); if (dir === 'down') r(3, 4, 10, 2, '#a81f22'); if (side) r(10, 4, 5, 1, '#a81f22'); }
      if (H === 'hat_crown') { r(3, 2, 10, 3, '#f2c230'); r(3, 0, 2, 2, '#f2c230'); r(7, 0, 2, 2, '#f2c230'); r(11, 0, 2, 2, '#f2c230'); r(7, 3, 2, 1, '#d9302e'); }
      if (H === 'cap0') { r(3, 1, 10, 3, L.cap); if (dir === 'down') r(3, 4, 10, 1, shade(L.cap, .8)); }
    });
    return c;
  }
  const pc = {};
  const char = (look, dir, f, hat) => pc[look + dir + f + (hat || '')] ||= look === 'robot' ? robo(dir, f, hat) : person(look, dir, f, hat);
  /* ---------- רובוטי: ראש אפור-כחלחל עם מסך, אוזניים עם אנטנות וכובע סיום ---------- */
  const B = { body: '#bcc8dc', lite: '#dbe3f0', mid: '#93a1bb', dark: '#7584a3', face: '#f1f5fb', lamp: '#ffcb2e', cap: '#2d3d78' };
  /* שתי שורות ריקות למעלה: הראש עולה בפיקסל בהליכה, וקצה הכובע וקו המתאר שלו צריכים להיכנס */
  function robo(dir, f, hat) {
    return make(18, 28, ({ r, g }) => {
      if (dir === 'left') { g.translate(18, 0); g.scale(-1, 1); } g.translate(1, 3); const side = dir === 'left' || dir === 'right', up = dir === 'up';
      if (side) { r(5 - (f === 1 ? 2 : 0), 20, 2, 2, B.mid); r(4 - (f === 1 ? 2 : 0), 22, 4, 2, B.dark); r(9 + (f === 1 ? 1 : 0), 20, 2, 2, B.mid); r(8 + (f === 1 ? 2 : 0), 22, 4, 2, B.dark); }
      else { r(5, 20, 2, 2, B.mid); r(9, 20, 2, 2, B.mid); r(4, f === 2 ? 21 : 22, 4, 2, B.dark); r(8, f === 1 ? 21 : 22, 4, 2, B.dark); r(7, 23, 2, 1, INK); }
      g.translate(0, f ? -1 : 0);
      // גוף, מסך עם דופק, זרועות
      r(7, 14, 2, 1, B.dark); r(side ? 5 : 4, 15, side ? 6 : 8, 6, B.body); r(side ? 5 : 4, 20, side ? 6 : 8, 1, B.mid);
      if (side) { r(9, 16, 2, 3, B.face); r(9, 17, 2, 1, '#d2302c'); r(6 + (f ? 1 : 0), 16, 2, 3, B.dark); r(6 + (f ? 2 : 0), 19, 2, 1, B.mid); }
      else { r(2, 15 + (f === 1 ? 0 : 1), 2, 3, B.mid); r(12, 15 + (f === 2 ? 0 : 1), 2, 3, B.mid); r(1, 18 + (f === 1 ? -1 : 0), 2, 2, B.dark); r(13, 18 + (f === 2 ? -1 : 0), 2, 2, B.dark); if (up) { r(6, 16, 4, 3, B.mid); r(7, 17, 2, 1, B.lamp); } else { r(5, 16, 6, 3, B.face); r(5, 17, 2, 1, '#d2302c'); r(7, 16, 1, 1, '#d2302c'); r(8, 17, 1, 1, '#d2302c'); r(10, 17, 1, 1, '#2fa36b'); } }
      // אוזניים ואנטנות
      if (side) { r(6, 8, 3, 4, B.dark); r(7, 6, 1, 2, B.dark); r(6, 4, 3, 2, B.lamp); } else { r(0, 8, 2, 4, B.dark); r(14, 8, 2, 4, B.dark); r(0, 5, 1, 3, B.dark); r(15, 5, 1, 3, B.dark); r(0, 4, 1, 2, B.lamp); r(15, 4, 1, 2, B.lamp); }
      // ראש
      r(side ? 3 : 2, 4, side ? 11 : 12, 9, B.body); r(side ? 4 : 3, 13, side ? 9 : 10, 1, B.mid); r(side ? 4 : 3, 4, side ? 9 : 10, 1, B.lite);
      if (up) { r(5, 8, 6, 1, B.mid); r(5, 10, 6, 1, B.mid); }
      else if (side) { r(6, 8, 3, 4, B.dark); r(9, 6, 5, 7, B.face); r(10, 7, 3, 4, '#fff'); r(11, 8, 2, 2, INK); r(9, 7, 1, 3, INK); r(11, 11, 3, 1, INK); }
      else { r(3, 6, 10, 7, B.face); r(4, 7, 3, 3, INK); r(9, 7, 3, 3, INK); r(4, 7, 2, 2, '#fff'); r(9, 7, 2, 2, '#fff'); r(5, 8, 1, 1, INK); r(10, 8, 1, 1, INK); r(6, 11, 4, 1, INK); r(5, 10, 1, 1, '#f2a0a0'); r(10, 10, 1, 1, '#f2a0a0'); }
      hatOn(r, hat, dir);
    });
  }
  /* כובעים על הראש של רובוטי. בלי כובע אחר הוא לובש כובע סיום */
  function hatOn(r, H, dir) {
    if (H === 'hat_tembel') { r(3, 1, 10, 3, '#4a78c0'); r(1, 3, 14, 2, '#3a62a4'); r(5, 0, 6, 1, '#6a94d6'); }
    else if (H === 'hat_cap') { r(3, 1, 10, 3, '#d9302e'); r(5, 0, 6, 1, '#e85a50'); if (dir === 'down') r(2, 4, 12, 1, '#a81f22'); if (dir === 'left' || dir === 'right') r(10, 3, 5, 1, '#a81f22'); }
    else if (H === 'hat_crown') { r(3, 2, 10, 2, '#f2c230'); r(3, 0, 2, 2, '#f2c230'); r(7, 0, 2, 2, '#f2c230'); r(11, 0, 2, 2, '#f2c230'); r(7, 2, 2, 1, '#d9302e'); }
    else if (H === 'hat_beanie') { r(4, 1, 8, 1, '#2fa36b'); r(3, 2, 10, 1, '#f4f0e6'); r(2, 3, 12, 2, '#1f7a4e'); r(7, -1, 2, 2, '#f4f0e6'); }
    else if (H === 'hat_cowboy') { r(4, 0, 3, 2, '#a8713c'); r(9, 0, 3, 2, '#a8713c'); r(4, 1, 8, 2, '#a8713c'); r(4, 3, 8, 1, '#5a3825'); r(0, 4, 16, 1, '#c98f55'); }
    else if (H === 'hat_chef') { r(3, 0, 10, 3, '#fff'); r(2, 1, 12, 1, '#fff'); r(6, 1, 1, 2, '#c8d0dc'); r(9, 1, 1, 2, '#c8d0dc'); r(4, 3, 8, 2, '#dbe3f0'); }
    else if (H === 'hat_pirate') { r(4, 0, 8, 1, '#26304a'); r(2, 1, 12, 2, '#26304a'); r(1, 3, 14, 1, '#26304a'); r(1, 4, 14, 1, '#f2c230'); r(7, 1, 2, 2, '#fff'); }
    else if (H === 'hat_wizard') { r(8, -1, 2, 1, '#6a4ab0'); r(6, 0, 4, 1, '#6a4ab0'); r(5, 1, 6, 1, '#6a4ab0'); r(4, 2, 8, 2, '#6a4ab0'); r(6, 2, 1, 1, '#ffe07a'); r(9, 1, 1, 1, '#ffe07a'); r(1, 4, 14, 1, '#4a2f86'); }
    else if (H === 'hat_party') { r(7, -1, 2, 1, '#ffe07a'); r(7, 0, 2, 1, '#e0578a'); r(6, 1, 4, 1, '#fff'); r(5, 2, 6, 1, '#e0578a'); r(4, 3, 8, 1, '#5fb8e0'); r(4, 4, 8, 1, '#e0578a'); }
    else { r(4, 2, 8, 2, '#1b2856'); r(6, 0, 4, 1, B.cap); r(2, 1, 12, 1, '#3d50a0'); r(12, 2, 1, 3, '#ff9d1f'); }
  }
  /* רובוטי בקרב: מבט מהצד על המסך שלו, כדי שיראו את ההבעה. pose: idle, ready, hit, hurt, jump */
  const rb = {};
  const robot = (pose, hat) => rb[pose + (hat || '')] ||= make(42, 48, ({ r, el, ln, g }) => {
    g.translate(3, 3); const jump = pose === 'jump', hit = pose === 'hit', hurt = pose === 'hurt', ready = pose === 'ready', I = INK;
    // רגליים
    const ly = jump ? 37 : 38; for (const x of jump ? [9, 21] : hit ? [6, 22] : [10, 19]) { r(x + 1, 35, 3, ly - 33, B.mid); r(x - 1, ly + 2, 7, 3, B.dark); r(x, ly + 1, 5, 1, B.dark); }
    // זרוע אחורית
    if (hurt) { ln(8, 28, 2, 23, B.mid, 3); el(1.5, 21, 2.5, 2.5, B.dark); } else if (jump) { ln(8, 28, 2, 21, B.mid, 3); el(1.5, 19, 2.5, 2.5, B.dark); } else { ln(8, 28, 4, 33, B.mid, 3); el(3.5, 34, 2.5, 2.5, B.dark); }
    // גוף
    r(13, 24, 6, 2, B.dark); r(8, 26, 17, 11, B.body); r(9, 25, 15, 1, B.lite); r(8, 35, 17, 2, B.mid); r(12, 28, 12, 6, B.face); r(12, 31, 3, 1, '#d2302c'); r(15, 29, 1, 3, '#d2302c'); r(16, 31, 1, 2, '#d2302c'); r(17, 31, 2, 1, '#d2302c'); r(21, 29, 2, 1, B.lamp); r(21, 32, 2, 1, '#2fa36b');
    // ראש ואנטנות
    ln(3, 13, 1, 8, B.dark); ln(31, 13, 33, 8, B.dark); el(1.5, 6.5, 2, 2, hurt ? '#d2302c' : B.lamp); el(33.5, 6.5, 2, 2, hurt ? '#d2302c' : B.lamp); r(1, 12, 4, 8, B.dark); r(30, 12, 4, 8, B.dark);
    r(4, 7, 27, 17, B.body); r(5, 6, 25, 1, B.lite); r(4, 22, 27, 2, B.mid); r(8, 9, 22, 13, B.face);
    // עיניים ופה
    if (hurt) for (const x of [11, 21]) { ln(x, 11, x + 5, 16, I); ln(x + 5, 11, x, 16, I); } else for (const x of [10, 20]) { el(x + 3.5, 14, 4, 4, I); el(x + 3.5, 14, 3, 3, '#fff'); r(x + (hit || ready ? 4 : 3), 13, 3, 3, I); r(x + (hit || ready ? 4 : 3), 13, 1, 1, '#fff'); }
    if (hit || ready) { ln(10, 10, 16, 11, I); ln(27, 10, 21, 11, I); }
    if (hurt) { r(16, 19, 6, 2, I); r(17, 19, 4, 1, '#fff'); } else if (jump) { r(17, 19, 3, 2, I); } else { r(15, 19, 8, 2, I); r(16, 19, 6, 1, '#fff'); r(18, 19, 1, 1, I); }
    // זרוע קדמית
    if (hit) { ln(24, 29, 32, 28, B.mid, 4); el(34, 28, 4, 4, B.dark); el(35, 27, 2, 2, B.lite); } else if (ready) { ln(24, 30, 27, 32, B.mid, 4); el(28, 32, 3.5, 3.5, B.dark); } else if (hurt || jump) { ln(24, 28, 30, 25, B.mid, 3); el(32, 25, 2.5, 2.5, B.dark); } else { ln(24, 28, 29, 33, B.mid, 3); el(29.5, 34, 2.5, 2.5, B.dark); }
    // כובע
    if (hat === 'hat_tembel') { r(8, 1, 19, 5, '#4a78c0'); r(10, 0, 15, 1, '#6a94d6'); r(3, 5, 29, 3, '#3a62a4'); }
    else if (hat === 'hat_cap') { r(7, 1, 21, 6, '#d9302e'); r(10, 0, 15, 1, '#e85a50'); r(22, 6, 13, 2, '#a81f22'); }
    else if (hat === 'hat_crown') { r(8, 3, 19, 4, '#f2c230'); for (const x of [8, 16, 24]) r(x, 0, 3, 4, '#f2c230'); r(16, 4, 3, 2, '#d9302e'); r(10, 4, 2, 2, '#2f7fd1'); r(23, 4, 2, 2, '#2f7fd1'); }
    else if (hat === 'hat_beanie') { r(15, -1, 5, 3, '#f4f0e6'); r(9, 1, 17, 2, '#2fa36b'); r(7, 3, 21, 2, '#f4f0e6'); r(6, 5, 23, 4, '#1f7a4e'); for (let x = 8; x < 28; x += 3) r(x, 5, 1, 4, '#2fa36b'); }
    else if (hat === 'hat_cowboy') { r(9, 0, 7, 3, '#a8713c'); r(19, 0, 7, 3, '#a8713c'); r(9, 2, 17, 4, '#a8713c'); r(9, 5, 17, 2, '#5a3825'); r(1, 7, 33, 2, '#c98f55'); r(0, 5, 3, 3, '#c98f55'); r(32, 5, 3, 3, '#c98f55'); }
    else if (hat === 'hat_chef') { r(7, 0, 21, 5, '#fff'); r(5, 1, 25, 3, '#fff'); r(13, 1, 1, 4, '#c8d0dc'); r(20, 1, 1, 4, '#c8d0dc'); r(8, 5, 19, 4, '#dbe3f0'); }
    else if (hat === 'hat_pirate') { r(10, 0, 15, 2, '#26304a'); r(6, 1, 23, 4, '#26304a'); r(3, 4, 29, 3, '#26304a'); r(3, 7, 29, 1, '#f2c230'); r(16, 1, 4, 3, '#fff'); r(17, 4, 2, 1, '#fff'); r(16, 2, 1, 1, I); r(19, 2, 1, 1, I); }
    else if (hat === 'hat_wizard') { r(19, -1, 4, 2, '#6a4ab0'); r(14, 1, 8, 2, '#6a4ab0'); r(12, 3, 12, 2, '#6a4ab0'); r(10, 5, 16, 2, '#6a4ab0'); r(14, 4, 2, 2, '#ffe07a'); r(20, 2, 2, 2, '#ffe07a'); r(2, 7, 31, 2, '#4a2f86'); }
    else if (hat === 'hat_party') { r(16, -1, 3, 2, '#ffe07a'); r(15, 1, 5, 1, '#e0578a'); r(14, 2, 7, 1, '#fff'); r(13, 3, 9, 1, '#e0578a'); r(12, 4, 11, 1, '#5fb8e0'); r(11, 5, 13, 1, '#fff'); r(10, 6, 15, 2, '#e0578a'); }
    else { r(10, 4, 15, 4, '#1b2856'); r(13, 0, 9, 1, B.cap); r(8, 1, 19, 1, B.cap); r(4, 2, 27, 1, '#3d50a0'); r(8, 3, 19, 1, B.cap); r(27, 3, 1, 5, '#ff9d1f'); r(26, 7, 3, 3, '#ff9d1f'); }
  });

  /* ---------- יצורים. 34×34, במפה 1x ובקרב מוגדל ---------- */
  /* glad: 0 = כועסים, 1 = שמחים, 2 = צוחקים בעיניים עצומות */
  let glad = 0, lid = INK;
  const gladEyes = (r, x, y, gap) => { for (const [i, X] of [[0, x], [1, x + gap]]) { if (glad === 2) { r(X + 1, y + 1, 2, 1, lid); r(X, y + 2, 1, 2, lid); r(X + 3, y + 2, 1, 2, lid); } else { r(X, y, 4, 5, '#fff'); r(X + 1, y + 1, 2, 3, INK); r(X + 1, y + 1, 1, 1, '#fff'); } r(i ? X + 3 : X - 1, y + 5, 2, 1, '#ff8fa8'); } };
  const smile = (r, x, y, w = 6) => { r(x, y, w, 1, INK); r(x, y + 1, w, 1, '#7a1f2c'); r(x + 1, y + 1, w - 2, 1, '#fff'); r(x + 1, y + 2, w - 2, 1, '#7a1f2c'); if (w > 7) { r(x + 1, y + 3, w - 2, 1, '#7a1f2c'); r(x + 3, y + 3, w - 6, 1, '#e8788a'); r(x + 2, y + 4, w - 4, 1, '#7a1f2c'); } };
  const eyes = (r, x, y, gap, mad = 1) => { if (glad) return gladEyes(r, x, y, gap); for (const [i, X] of [[0, x], [1, x + gap]]) { r(X, y, 4, 5, '#fff'); r(X + 1 + (i ? 0 : 1), y + 2, 2, 3, INK); if (mad) { r(X + (i ? 1 : 0), y - 1, 3, 1, INK); r(X + (i ? 0 : 2), y, 2, 1, INK); } } };
  const mouth = (r, x, y, w = 6) => { if (glad) return smile(r, x, y, w); r(x, y, w, 3, '#7a1f2c'); r(x + 1, y, 1, 1, '#fff'); r(x + w - 2, y, 1, 1, '#fff'); };
  const feet = (r, a, b, y, c) => { r(a, y, 5, 3, c); r(b, y, 5, 3, c); };
  const MON = {
    eraser: ({ r, poly }) => { poly([[5, 10], [24, 5], [30, 9], [30, 23], [11, 29], [5, 25]], '#f2a0b0'); poly([[5, 10], [24, 5], [30, 9], [11, 14]], '#ffd0d8'); poly([[20, 12], [30, 9], [30, 23], [20, 26]], '#3f7fc4'); poly([[20, 12], [23, 11], [23, 25], [20, 26]], '#fff'); eyes(r, 7, 16, 6); mouth(r, 8, 23); feet(r, 8, 20, 29, '#d97a8c'); r(3, 30, 2, 1, '#f2a0b0'); r(1, 28, 2, 1, '#f2a0b0'); },
    pencil: ({ r, poly }) => { poly([[11, 9], [16.5, 1], [22, 9]], '#f0d0a0'); poly([[14, 5], [16.5, 1], [19, 5]], INK); r(11, 9, 11, 17, '#f2c230'); r(11, 9, 3, 17, '#ffe07a'); r(19, 9, 3, 17, '#d49a1c'); r(11, 24, 11, 3, '#b8c0c8'); r(11, 27, 11, 3, '#e8788a'); eyes(r, 12, 12, 5); mouth(r, 13, 19); r(7, 15, 4, 2, '#f2c230'); r(5, 12, 2, 4, '#f2c230'); r(22, 15, 4, 2, '#d49a1c'); r(26, 12, 2, 4, '#d49a1c'); feet(r, 10, 18, 30, '#8a5a2a'); },
    board: ({ r }) => { r(3, 5, 28, 23, '#a8713c'); r(3, 5, 28, 2, '#c98f55'); r(5, 7, 24, 18, '#2f6b52'); for (let i = 0; i < 6; i++) { r(5 + i * 4, 7, 1, 18, '#4c8a70'); r(5, 7 + i * 3, 24, 1, '#4c8a70'); } r(7, 11, 20, 7, '#2f6b52'); eyes(r, 9, 11, 11); if (glad) smile(r, 12, 19, 10); else { r(11, 20, 12, 3, '#e8f0e0'); r(13, 21, 1, 2, '#2f6b52'); r(17, 21, 1, 2, '#2f6b52'); r(21, 21, 1, 2, '#2f6b52'); } r(12, 26, 6, 2, '#fff'); feet(r, 7, 22, 28, '#7a4c22'); },
    calc: ({ r }) => { r(6, 3, 22, 26, '#5a6478'); r(6, 3, 22, 2, '#7d889e'); r(25, 5, 3, 24, '#434b5c'); r(8, 6, 17, 10, '#b8d8a0'); eyes(r, 10, 7 + (glad ? 0 : 1), 9); if (glad) { r(12, 12, 1, 1, INK); r(21, 12, 1, 1, INK); r(13, 13, 8, 1, INK); r(14, 14, 6, 1, '#d9302e'); } else r(13, 14, 8, 1, INK); const C = ['#d9502e', '#f0ead8', '#f0ead8', '#f2b134']; for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) r(8 + x * 4.4, 18 + y * 3.6, 3, 2, x === 3 ? C[3] : y === 0 && x === 0 ? C[0] : C[1]); feet(r, 8, 20, 29, '#434b5c'); r(2, 14, 4, 2, '#5a6478'); r(28, 14, 4, 2, '#434b5c'); r(16, 0, 2, 3, '#d9502e'); },
    compass: ({ r, ln, el }) => { ln(16, 8, 7, 30, '#9aa6b4', 4); ln(17, 8, 26, 27, '#c4ccd6', 4); ln(7, 29, 6, 32, INK, 1); r(24, 26, 5, 5, '#f2c230'); r(25, 31, 3, 2, INK); el(16.5, 9, 8, 7, '#d9502e'); el(14, 7, 3, 2, '#f08a68'); eyes(r, 10, 7, 9); mouth(r, 13, 13, 7); r(15, 0, 3, 3, '#9aa6b4'); },
    clock: ({ r, el, ln }) => { el(8, 6, 5, 4, '#f2b134'); el(25, 6, 5, 4, '#f2b134'); r(15, 1, 3, 4, '#8a94a4'); el(16.5, 18, 13, 12.5, '#d9502e'); el(16.5, 18, 10.5, 10, '#fff8e4'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; r(16 + 9 * Math.sin(a), 17.5 - 8.5 * Math.cos(a), 1, 1, INK); } eyes(r, 10, 13, 9); if (glad) smile(r, 12, 20, 9); else { ln(16, 21, 16, 25, INK); ln(16, 21, 21, 22, '#d9502e'); } feet(r, 6, 22, 30, '#8a94a4'); },
    book: ({ r, poly }) => { poly([[2, 9], [16, 12], [16, 29], [2, 26]], '#7a4ab0'); poly([[31, 9], [17, 12], [17, 29], [31, 26]], '#6238a0'); poly([[4, 6], [16, 10], [16, 26], [4, 23]], '#fff8e4'); poly([[29, 6], [17, 10], [17, 26], [29, 23]], '#f2e6c8'); for (let i = 0; i < 2; i++) { r(6, 21 + i * 2, 7, 1, '#b8a888'); r(20, 21 + i * 2, 7, 1, '#b8a888'); } eyes(r, 8, 11, 13); mouth(r, 12, 17, 9); r(16, 26, 2, 6, '#d9502e'); feet(r, 6, 22, 28, '#4a2a80'); },
    pigeon: ({ r, el, poly }) => { el(17, 20, 11, 8, '#8d97a8'); el(21, 21, 7, 5, '#6f7a8e'); poly([[25, 16], [33, 13], [33, 20], [26, 23]], '#5d6779'); el(9, 11, 6, 6, '#7a8aa0'); r(6, 15, 8, 3, '#5fae8a'); r(7, 17, 7, 1, '#a86ac0'); eyes(r, 6, 8, 5); if (glad) { r(0, 11, 5, 2, '#f2b134'); r(1, 13, 4, 1, '#7a1f2c'); r(1, 14, 4, 1, '#e09a20'); } else r(1, 12, 4, 2, '#f2b134'); r(12, 28, 1, 3, '#e0705a'); r(19, 28, 1, 3, '#e0705a'); r(10, 31, 4, 1, '#e0705a'); r(17, 31, 4, 1, '#e0705a'); r(24, 19, 6, 1, INK); },
    bag: ({ r, el }) => { r(12, 1, 10, 3, '#3a5a9a'); r(6, 4, 22, 24, '#4a78c8'); r(6, 4, 22, 3, '#6f9ae0'); r(25, 7, 3, 21, '#365ea4'); r(4, 14, 3, 11, '#365ea4'); r(27, 14, 3, 11, '#2c4d8a'); eyes(r, 10, 8, 9); if (glad) { r(8, 16, 18, 2, INK); r(8, 17, 18, 3, '#7a1f2c'); r(9, 17, 16, 2, '#fff'); r(9, 20, 16, 2, '#7a1f2c'); r(11, 22, 12, 2, '#7a1f2c'); r(13, 21, 8, 2, '#e8788a'); } else { r(8, 16, 18, 8, '#7a1f2c'); for (let i = 0; i < 5; i++) { r(9 + i * 3.6, 16, 2, 2, '#fff'); r(9 + i * 3.6, 22, 2, 2, '#fff'); } r(14, 19, 7, 4, '#e8788a'); } feet(r, 8, 20, 28, '#26406e'); },
    test: ({ r, poly }) => { poly([[4, 6], [30, 3], [32, 37], [6, 40]], '#cfc6ae'); poly([[2, 4], [28, 2], [30, 36], [4, 38]], '#fffaf0'); r(8, 7, 14, 2, '#8a94a4'); for (let i = 0; i < 4; i++) r(6, 27 + i * 2, 20 - (i % 2) * 5, 1, '#a8b4c8'); eyes(r, 8, 12, 12); if (glad) smile(r, 9, 20, 14); else { r(7, 10, 6, 2, '#d9302e'); r(19, 10, 6, 2, '#d9302e'); r(9, 20, 14, 5, '#7a1f2c'); for (let i = 0; i < 5; i++) r(10 + i * 2.8, 20, 1, 2, '#fff'); } r(0, 18, 3, 3, '#fffaf0'); r(31, 16, 3, 3, '#fffaf0'); r(33, 8, 2, 10, '#d9302e'); r(33, 5, 2, 3, '#f0d0a0'); r(8, 40, 5, 3, '#8a94a4'); r(21, 39, 5, 3, '#8a94a4'); poly([[9, 3], [11, -3], [14, 1], [16, -3], [18, 1], [21, -3], [22, 2]], '#f2c230'); }
  };
  const mc = {};
  const mon = (n, mood = 0) => mc[n + mood] ||= make(n === 'test' ? 38 : 36, n === 'test' ? 46 : 36, o => { o.g.translate(1, n === 'test' ? 4 : 1); glad = mood; lid = n === 'board' ? '#f4f8ee' : INK; MON[n](o); glad = 0; });

  /* ---------- מבנים ועצמים ---------- */
  const win = (r, x, y, w, h, o = {}) => { r(x, y, w, h, o.fr || '#f4f0e6'); r(x + 1, y + 1, w - 2, h - 2, o.gl || '#5f93b8'); r(x + 1, y + 1, w - 2, 1, '#9cc8e0'); if (o.tris) { r(x + 1, y + 1, w - 2, (h - 2) * o.tris, '#e4dcc8'); for (let i = 1; i < (h - 2) * o.tris; i += 2) r(x + 1, y + i + 1, w - 2, 1, '#b8ae98'); } if (o.bars) for (let i = x + 3; i < x + w - 1; i += 4) r(i, y + 1, 1, h - 2, o.fr || '#f4f0e6'); };
  const dud = (r, x, y) => { r(x, y + 5, 13, 5, '#3a5a8a'); r(x, y + 5, 13, 1, '#7fa8d0'); r(x + 4, y + 6, 1, 4, '#8fb0d0'); r(x + 8, y + 6, 1, 4, '#8fb0d0'); r(x + 2, y, 10, 5, '#f4f2ea'); r(x + 2, y + 3, 10, 2, '#c8c4b8'); };
  const ac = (r, x, y) => { r(x, y, 8, 6, '#e8e6dc'); r(x + 1, y + 1, 4, 4, '#8a94a4'); r(x + 6, y + 1, 1, 4, '#b8b4a8'); };
  const stucco = (r, x, y, w, h, c) => { r(x, y, w, h, c); for (let i = 0; i < w * h / 40; i++) r(x + hash(i, 1) * (w - 2), y + hash(i, 7) * (h - 1), 2, 1, shade(c, hash(i, 3) > .5 ? .95 : 1.04)); };
  const leaf = (el, x, y, rx, ry, c) => { el(x, y, rx, ry, shade(c, .72)); el(x - 1, y - 2, rx - 2, ry - 2, c); for (let i = 0; i < rx * ry / 7; i++) { const a = hash(i, rx) * 6.28, q = Math.sqrt(hash(i, ry + 3)) * .8; el(x - 1 + Math.cos(a) * rx * q, y - 2 + Math.sin(a) * ry * q, 2, 1.5, shade(c, hash(i, 9) > .5 ? 1.18 : .86)); } };
  /* name: [רוחב באריחים, גובה באריחים, עומק מוצק, ציור, labels] */
  const O = {
    school: [24, 9, 7, ({ r, w, h }) => {
      const W = '#efe3c4', C = '#c4bca8';
      stucco(r, 2, 14, w - 4, h - 14, W);
      r(0, 11, w, 5, C); r(0, 11, w, 1, '#dcd6c6'); r(0, 70, w, 5, C); r(0, 70, w, 1, '#dcd6c6'); r(2, h - 6, w - 4, 6, '#8fa6a0');
      for (const x of [18, 60, 300, 340]) dud(r, x, 1);
      const cx = w / 2;
      for (const y0 of [22, 80]) for (let x = 12; x < w - 40; x += 50) { if (x + 42 > cx - 44 && x < cx + 44) continue; win(r, x, y0, 40, 30, { fr: '#3f7fa8', tris: hash(x, y0) * .8, bars: 1 }); r(x, y0 + 30, 40, 2, C); }
      // חדר מדרגות עם בלוקי בטון
      r(cx - 40, 8, 80, h - 8, '#d8ccb0'); r(cx - 40, 8, 80, 3, C); r(cx - 40, 8, 3, h - 8, '#e8dec6'); r(cx + 37, 8, 3, h - 8, '#b8ae98');
      for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) { r(cx - 32 + x * 8, 16 + y * 8, 7, 7, '#a89e88'); r(cx - 30 + x * 8, 18 + y * 8, 3, 3, '#4a5a70'); }
      r(cx - 36, 52, 72, 17, '#2f6fa0'); r(cx - 36, 52, 72, 1, '#6fa8d0');
      r(cx - 30, 80, 60, h - 80, '#b8ae98'); r(cx - 22, 90, 44, h - 90, '#2a5a8a'); r(cx - 20, 92, 19, h - 92, '#5f93b8'); r(cx + 1, 92, 19, h - 92, '#5f93b8'); r(cx - 20, 92, 19, 2, '#9cc8e0'); r(cx + 1, 92, 19, 2, '#9cc8e0'); r(cx - 20, 116, 40, 4, '#2a5a8a'); r(cx - 4, 118, 2, 6, '#f2c230'); r(cx + 2, 118, 2, 6, '#f2c230');
      // ציור קיר
      const M = ['#d9502e', '#f2b134', '#5fae57', '#3f7fc4', '#9a6ad0']; for (let i = 0; i < 10; i++) { r(14 + i * 13, 124, 9, 11, M[i % 5]); r(16 + i * 13, 119, 5, 5, ['#eab88a', '#c98a5e'][i % 2]); r(15 + i * 13, 117, 7, 3, ['#5a3825', '#2c2230', '#c98a3a'][i % 3]); r(w - 142 + i * 13, 124, 9, 11, M[(i + 2) % 5]); r(w - 140 + i * 13, 119, 5, 5, ['#c98a5e', '#eab88a'][i % 2]); r(w - 141 + i * 13, 117, 7, 3, ['#2c2230', '#8a3a22', '#5a3825'][i % 3]); }
    }, [['בית ספר יסודי', 192, 61, 11, '#fff']]],
    shikun: [8, 9, 4, ({ r, w, h }) => {
      const W = '#ddd0b0'; stucco(r, 3, 14, w - 6, h - 34, W); r(1, 12, w - 2, 4, '#bdb39c'); dud(r, 12, 1); dud(r, 34, 1); dud(r, 92, 1); r(70, 0, 1, 12, '#777'); r(66, 2, 9, 1, '#777'); r(67, 5, 7, 1, '#777');
      for (let f = 0; f < 3; f++) { const y = 20 + f * 31; r(1, y + 26, w - 2, 3, '#bdb39c'); for (const [i, x] of [[0, 6], [1, 82]]) { const k = (f + i * 2) % 4, col = ['#f4efe0', '#d8c4a0', '#a8c0b0', '#e8dcc0'][k]; r(x, y, 40, 25, col); for (let j = 0; j < 25; j += 2) r(x, y + j, 40, 1, shade(col, .88)); r(x + 19, y, 2, 25, shade(col, .75)); if (k % 2) { r(x + 21, y + 1, 18, 13, '#4a6a88'); r(x + 21, y + 1, 18, 1, '#9cc8e0'); } r(x, y + 17, 40, 8, shade(W, .92)); r(x, y + 17, 40, 1, '#f4efe0'); if ((f + i) % 2) for (let j = 0; j < 5; j++) r(x + 4 + j * 7, y + 18, 5, 5 + j % 2, ['#d9502e', '#fff', '#3f7fc4', '#f2b134', '#5fae57'][j]); } win(r, 53, y + 2, 10, 14, { tris: .4 }); win(r, 66, y + 2, 10, 14, { tris: .7 }); ac(r, 60, y + 18); }
      r(3, h - 26, w - 6, 26, '#6d6a75'); for (const x of [5, 36, 84, 115]) { r(x, h - 26, 8, 26, '#d0c6ae'); r(x, h - 26, 2, 26, '#e8e0cc'); } r(52, h - 24, 24, 24, '#c8bca0'); r(56, h - 21, 16, 21, '#7a5a3a'); r(58, h - 19, 12, 12, '#9cc8e0'); r(46, h - 18, 5, 12, '#a8a8a8'); r(47, h - 17, 3, 1, INK); r(47, h - 14, 3, 1, INK); r(47, h - 11, 3, 1, INK);
    }],
    oldhouse: [8, 7, 4, ({ r, w, h, poly }) => {
      stucco(r, 8, 44, w - 16, h - 44, '#fbf3e0'); r(8, h - 7, w - 16, 7, '#c9b48c'); poly([[2, 48], [24, 12], [w - 24, 12], [w - 2, 48]], '#c8553d'); for (let y = 14; y < 48; y += 4) { const k = (48 - y) / 36 * 22; r(3 + k, y, w - 6 - 2 * k, 1, '#a03d2c'); for (let x = 5 + k; x < w - 6 - k; x += 6) r(x + (y % 8 ? 3 : 0), y + 1, 1, 3, '#dd7458'); } r(24, 11, w - 48, 2, '#dd7458'); r(2, 47, w - 4, 2, '#8a3324'); r(90, 6, 8, 12, '#e0d0b0'); r(89, 5, 10, 2, '#a03d2c');
      for (const x of [18, 88]) { r(x, 60, 22, 24, '#d8c9a4'); r(x + 5, 62, 12, 20, '#5f93b8'); r(x + 5, 62, 12, 2, '#9cc8e0'); r(x + 10, 62, 2, 20, '#f4f0e6'); r(x, 61, 5, 22, '#3f7f5a'); r(x + 17, 61, 5, 22, '#3f7f5a'); for (let j = 63; j < 82; j += 3) { r(x + 1, j, 3, 1, '#2c5f42'); r(x + 18, j, 3, 1, '#2c5f42'); } r(x + 2, 84, 18, 4, '#a0683c'); for (let j = 0; j < 5; j++) r(x + 3 + j * 4, 82, 2, 2, ['#e0578a', '#f2c230'][j % 2]); }
      r(52, 62, 24, h - 62, '#d8c9a4'); r(55, 60, 18, 4, '#d8c9a4'); r(56, 66, 16, h - 72, '#3f7f5a'); r(58, 64, 12, 3, '#3f7f5a'); r(63, 66, 2, h - 72, '#2c5f42'); r(67, 86, 2, 2, '#f2c230'); r(48, h - 7, 32, 3, '#e8dcc0'); r(45, h - 4, 38, 4, '#d8c9a4');
    }],
    tower: [7, 14, 4, ({ r, w, h }) => {
      r(4, 8, w - 8, h - 8, '#f2efe8'); r(4, 8, 6, h - 8, '#fff'); r(w - 12, 8, 8, h - 8, '#d0ccc4'); r(20, 2, 60, 8, '#dcd8d0'); r(22, 4, 56, 2, '#8a94a4');
      for (let f = 0; f < 8; f++) { const y = 14 + f * 23; r(12, y, 40, 16, '#5f93b8'); r(12, y, 40, 1, '#c8e4f0'); r(24, y, 1, 16, '#dfe8ec'); r(38, y, 1, 16, '#dfe8ec'); r(14, y + 3, 6, 9, '#7fb4d4'); r(1, y + 16, 54, 3, '#fff'); r(1, y + 19, 54, 1, '#b8b4ac'); r(2, y + 8, 52, 8, '#a8d0dc'); r(2, y + 8, 52, 1, '#e4f4f8'); r(8 + hash(f, 2) * 30, y + 5, 5, 4, '#5d9a47'); r(62, y + 2, 14, 13, '#5f93b8'); r(62, y + 2, 14, 1, '#c8e4f0'); r(82, y + 2, 12, 13, '#4a7a9c'); r(58, y - 3, 44, 1, '#dcd8d0'); }
      r(4, h - 28, w - 8, 28, '#c8c0b4'); r(4, h - 28, w - 8, 3, '#a87848'); r(36, h - 23, 40, 23, '#4a7a9c'); r(38, h - 21, 17, 21, '#8fc0d8'); r(57, h - 21, 17, 21, '#8fc0d8'); r(10, h - 9, 20, 9, '#a87848'); r(10, h - 14, 20, 5, '#5d9a47'); r(82, h - 9, 18, 9, '#a87848'); r(82, h - 14, 18, 5, '#5d9a47');
    }],
    grocery: [7, 6, 3, ({ r, w, h }) => {
      stucco(r, 3, 12, w - 6, h - 12, '#e8d8b8'); r(1, 10, w - 2, 4, '#bdb39c'); ac(r, 88, 4); dud(r, 14, 0); r(8, 18, w - 16, 18, '#d9502e'); r(8, 18, w - 16, 1, '#f08a68');
      for (let i = 0; i < 12; i++) r(6 + i * 8.4, 38, 8.4, 11, i % 2 ? '#fff' : '#4c8a4a'); r(6, 47, w - 12, 2, '#3a6a3a');
      r(10, 50, 52, 34, '#6a4a32'); for (let y = 0; y < 3; y++) for (let x = 0; x < 8; x++) r(12 + x * 6, 52 + y * 9, 5, 6, ['#d9502e', '#f2b134', '#3f7fc4', '#5fae57', '#fff'][(x * 3 + y * 2) % 5]); r(68, 50, 34, h - 50, '#5a4a3a'); r(70, 52, 30, h - 52, '#8a6a4a'); r(72, 54, 26, 20, '#9cc8e0');
      for (let i = 0; i < 4; i++) { r(8 + i * 14, h - 14, 13, 13, '#a8713c'); r(9 + i * 14, h - 17, 11, 5, ['#d9302e', '#f28a2a', '#5fae57', '#7a4ab0'][i]); r(11 + i * 14, h - 18, 3, 2, ['#f08a80', '#ffb060', '#8fd080', '#a07ad0'][i]); }
    }, [['מכולת', 56, 27, 13, '#fff']]],
    falafel: [5, 5, 2, ({ r, w, h }) => { stucco(r, 3, 24, w - 6, h - 24, '#f6e4b0'); r(4, 8, w - 8, 14, '#f2b134'); r(4, 8, w - 8, 1, '#ffe07a'); for (let i = 0; i < 9; i++) r(1 + i * 8.7, 22, 8.7, 9, i % 2 ? '#fff' : '#d9502e'); r(8, 33, 42, 20, '#4a3a2a'); r(6, 53, 46, 4, '#dcd6c6'); for (let i = 0; i < 5; i++) { r(10 + i * 8, 49, 6, 4, ['#5fae57', '#d9302e', '#f0e6c8', '#9a4a8a', '#a8713c'][i]); } r(56, 33, 18, h - 33, '#8a5a3a'); r(58, 35, 14, 16, '#9cc8e0'); r(6, 58, 46, h - 58, '#e0c078'); }, [['פלאפל', 40, 15, 11, '#7a1f2c']]],
    synagogue: [7, 8, 4, ({ r, w, h, el, ln }) => { stucco(r, 6, 24, w - 12, h - 24, '#f6f0e0'); r(3, 22, w - 6, 5, '#d8ccb0'); r(30, 10, 52, 14, '#efe6d0'); r(28, 8, 56, 3, '#d8ccb0'); const cx = 56; for (const s of [1, -1]) { ln(cx - 6, 38 - s * 3, cx + 6, 38 - s * 3, '#3f7fc4'); ln(cx - 6, 38 - s * 3, cx, 38 + s * 7, '#3f7fc4'); ln(cx + 6, 38 - s * 3, cx, 38 + s * 7, '#3f7fc4'); } for (const x of [14, 82]) { el(x + 8, 60, 8, 8, '#d8ccb0'); r(x, 60, 16, 32, '#d8ccb0'); el(x + 8, 61, 6, 6, '#4a7ac0'); r(x + 2, 61, 12, 29, '#4a7ac0'); r(x + 7, 55, 2, 35, '#f2c230'); r(x + 2, 70, 12, 1, '#f2c230'); r(x + 3, 72, 4, 8, '#d9502e'); r(x + 9, 62, 4, 7, '#5fae57'); } el(cx, 76, 15, 14, '#d8ccb0'); r(41, 76, 30, h - 76, '#d8ccb0'); el(cx, 78, 12, 12, '#7a4a2a'); r(44, 78, 24, h - 80, '#7a4a2a'); r(55, 67, 2, h - 70, '#5a3420'); r(36, h - 5, 40, 5, '#c9b48c'); }],
    watertower: [5, 9, 2, ({ r, w, h, ln, el }) => { for (const x of [16, 38, 60]) { r(x, 60, 5, h - 60, '#b8ae98'); r(x, 60, 2, h - 60, '#d8ceb8'); } ln(18, 66, 62, 100, '#a89e88', 2); ln(62, 66, 18, 100, '#a89e88', 2); ln(18, 102, 62, 138, '#a89e88', 2); ln(62, 102, 18, 138, '#a89e88', 2); r(12, 98, 57, 4, '#c4baa4'); r(8, 18, 64, 40, '#d8ceb8'); r(8, 18, 10, 40, '#ece4d0'); r(58, 18, 14, 40, '#b8ae98'); r(5, 56, 70, 5, '#c4baa4'); r(5, 14, 70, 5, '#c4baa4'); el(40, 12, 30, 9, '#c8553d'); el(36, 10, 20, 5, '#dd7458'); r(38, 0, 3, 5, '#777'); }],
    booth: [3, 4, 2, ({ r, w, h }) => { r(4, 14, 40, h - 14, '#f4efe0'); r(1, 10, 46, 5, '#2f6fa0'); r(1, 10, 46, 1, '#6fa8d0'); win(r, 8, 20, 32, 18, { fr: '#2f6fa0' }); r(8, 38, 32, 3, '#a87848'); r(4, h - 8, 40, 8, '#2f6fa0'); }, [['שומר', 24, 50, 8, '#1d2b4a']]],
    gate: [6, 4, 1, ({ r, w, h }) => { r(0, 8, 8, h - 8, '#d8c9a4'); r(w - 8, 8, 8, h - 8, '#d8c9a4'); r(0, 6, 8, 3, '#f0e6cc'); r(w - 8, 6, 8, 3, '#f0e6cc'); r(6, 6, w - 12, 15, '#2f6fa0'); r(6, 6, w - 12, 1, '#6fa8d0'); r(8, 26, 16, h - 28, '#3a7ab0'); r(w - 24, 26, 16, h - 28, '#3a7ab0'); for (let i = 0; i < 4; i++) { r(10 + i * 4, 28, 2, h - 32, '#8fc0e0'); r(w - 22 + i * 4, 28, 2, h - 32, '#8fc0e0'); } }, [['בית הספר', 48, 14, 11, '#fff']]],
    /* אתר הבנייה, מצויר מעל tower: קומות עליונות שעוד לא נגמרו, פיגום, מנוף וגדר */
    site: [9, 14, 4, ({ r, ln, h, w }) => {
      const C = '#b8b4ac', D = '#8f8b84', S = '#d9a441';
      /* המסך מראה בערך 120 פיקסלים מעל המדרכה, ולכן המנוף נמוך */
      r(16, 0, 106, 112, '#8cc063'); for (let i = 0; i < 40; i++) r(18 + hash(i, 3) * 100, hash(i, 8) * 70, 1, 3, i % 2 ? '#7ab054' : '#a4d078');
      for (let k = 0; k < 2; k++) { const y = 88 + k * 23; r(19, y - 4, 100, 5, C); r(19, y, 100, 1, D); if (k) for (const x of [21, 44, 67, 90, 112]) { r(x, y - 19, 5, 15, C); r(x + 4, y - 19, 1, 15, D); } } for (const x of [22, 25, 45, 48, 68, 71, 91, 94, 113, 116]) r(x, 75, 1, 9, '#a8583a'); r(50, 102, 8, 5, '#c8553d'); r(52, 99, 8, 3, '#d9705a'); r(92, 101, 12, 6, '#e8dcc0');
      for (const x of [76, 98, 119]) r(x, 112, 2, 84, S); for (let y = 140; y < 190; y += 23) { r(74, y, 49, 3, '#a8713c'); r(74, y - 9, 49, 1, S); } ln(77, 162, 98, 140, S); ln(99, 185, 119, 163, S);
      for (let y = 128; y < 200; y += 10) { ln(131, y, 140, y + 10, '#e0a820'); ln(140, y, 131, y + 10, '#e0a820'); } r(130, 118, 2, 84, '#f2c230'); r(140, 118, 2, 84, '#f2c230'); ln(136, 104, 131, 118, '#f2c230', 2); ln(136, 104, 141, 118, '#f2c230', 2); ln(135, 105, 70, 122, INK);
      r(6, 121, 136, 1, INK); r(6, 122, 136, 2, '#f2c230'); r(4, 128, 138, 2, '#f2c230'); r(4, 130, 138, 1, INK); for (let x = 8; x < 128; x += 8) { ln(x, 128, x + 4, 123, '#e0a820'); ln(x + 4, 123, x + 8, 128, '#e0a820'); } r(127, 131, 14, 13, '#d9502e'); r(129, 133, 7, 6, '#a8d8f0');
      r(38, 130, 7, 4, '#5a6478'); r(41, 134, 1, 14, INK); ln(41, 148, 30, 156, INK); ln(41, 148, 52, 156, INK); r(25, 156, 33, 10, INK); r(26, 157, 31, 8, C); r(26, 157, 31, 2, '#d8d4cc');
      r(0, h - 32, w, 31, '#e8e4d8'); for (let x = 0; x < w; x += 24) { r(x, h - 32, 2, 30, '#8a94a4'); r(x + 12, h - 30, 1, 28, '#d0ccc0'); } r(0, h - 32, w, 2, '#5a6478'); for (let x = -8; x < w; x += 12) for (let i = 0; i < 6; i++) r(x + i, h - 7 + i, 6, 1, '#d9502e'); r(0, h - 1, w, 1, INK); r(34, h - 27, 66, 15, '#f2c230'); r(34, h - 27, 66, 1, INK); r(34, h - 13, 66, 1, INK); r(34, h - 27, 1, 15, INK); r(99, h - 27, 1, 15, INK);
    }, [['זהירות, כאן בונים!', 67, 204, 7, INK]], null],
    fence: [1, 2, 1, ({ r, h }) => { r(0, h - 6, 16, 6, '#d0c6ae'); r(0, h - 6, 16, 1, '#ece4d0'); r(0, 8, 16, 2, '#3a7ab0'); r(0, h - 10, 16, 2, '#3a7ab0'); for (let i = 1; i < 16; i += 4) r(i, 5, 2, h - 11, '#4a8ac0'); }, null, null],
    hedge: [1, 1, 1, ({ r }) => { r(0, 1, 16, 15, '#3f7a3c'); r(0, 1, 16, 4, '#5d9a47'); for (let i = 0; i < 14; i++) r(hash(i, 1) * 14, 2 + hash(i, 2) * 12, 2, 1, i % 3 ? '#6fb055' : '#2f5f32'); }, null, null],
    bougain: [2, 2, 1, ({ r, el }) => { leaf(el, 16, 19, 14, 12, '#4f8f44'); for (let i = 0; i < 34; i++) r(4 + hash(i, 1) * 23, 8 + hash(i, 5) * 19, 2, 2, ['#e0408a', '#f06aa8', '#c02a70'][i % 3]); }],
    ficus: [4, 5, 1, ({ r, el }) => { r(26, 48, 11, 30, '#8a6a4a'); r(26, 48, 3, 30, '#a8845c'); r(21, 73, 22, 5, '#7a5a3a'); r(22, 56, 2, 20, '#8a6a4a'); r(40, 58, 2, 18, '#8a6a4a'); leaf(el, 32, 32, 30, 24, '#4f8f44'); leaf(el, 18, 38, 15, 13, '#569a48'); leaf(el, 46, 36, 15, 13, '#478540'); }],
    tree: [3, 4, 1, ({ r, el }) => { r(20, 40, 7, 22, '#8a6a4a'); r(20, 40, 2, 22, '#a8845c'); leaf(el, 23, 25, 21, 20, '#5d9a47'); }],
    orange: [2, 3, 1, ({ r, el }) => { r(14, 32, 5, 14, '#8a6a4a'); leaf(el, 16, 20, 14, 15, '#4a8a42'); for (let i = 0; i < 9; i++) { const x = 6 + hash(i, 4) * 19, y = 8 + hash(i, 8) * 20; r(x, y, 3, 3, '#f28a2a'); r(x, y, 1, 1, '#ffc070'); } }],
    cypress: [2, 5, 1, ({ r, el }) => { r(14, 66, 4, 12, '#7a5a3a'); el(16, 38, 9, 35, '#2f5f3a'); el(14, 36, 6, 31, '#3f7a48'); for (let i = 0; i < 20; i++) r(9 + hash(i, 2) * 12, 8 + hash(i, 6) * 58, 1, 3, '#5a9a58'); }],
    palm: [3, 6, 1, ({ r, ln }) => { for (let y = 28; y < 94; y += 3) { r(21, y, 6, 3, '#a8845c'); r(21, y, 6, 1, '#7a5a3a'); } r(21, 25, 7, 5, '#d08a2a'); for (const [x, y] of [[3, 18], [45, 18], [1, 32], [47, 32], [10, 6], [38, 6], [24, 2], [9, 42], [39, 42]]) { const mx = (24 + x) / 2, my = Math.min(25, y) - 4 + Math.abs(x - 24) * .05; ln(24, 24, mx, my + 3, '#3f7a3c', 3); ln(mx, my + 3, x, y, '#5d9a47', 3); ln(24, 23, mx, my + 2, '#7ab85a', 1); } }],
    bench: [2, 1, 1, ({ r }) => { r(2, 2, 28, 3, '#b87a3c'); r(2, 6, 28, 3, '#a8683a'); r(2, 10, 28, 2, '#c98f55'); r(4, 12, 3, 4, '#5a6478'); r(25, 12, 3, 4, '#5a6478'); }],
    lamp: [1, 4, 1, ({ r }) => { r(7, 8, 2, 54, '#5a6478'); r(5, 58, 6, 4, '#434b5c'); r(3, 4, 10, 4, '#5a6478'); r(4, 7, 8, 3, '#fff4b0'); }],
    sign: [1, 1, 1, ({ r }) => { r(7, 9, 2, 7, '#7a5a3a'); r(2, 1, 12, 9, '#c98f55'); r(4, 3, 8, 1, '#5a3825'); r(4, 5, 8, 1, '#5a3825'); r(4, 7, 5, 1, '#5a3825'); }],
    streetsign: [2, 3, 1, ({ r }) => { r(15, 14, 2, 33, '#8a94a4'); r(2, 3, 28, 11, '#2f5fa0'); r(2, 3, 28, 1, '#6f9ae0'); }, [['אחוזה', 16, 9, 8, '#fff']]],
    busstop: [4, 3, 1, ({ r, h }) => { r(2, 6, 60, 4, '#3f7f5a'); r(2, 6, 60, 1, '#6fb08a'); r(5, 10, 3, h - 11, '#5a6478'); r(56, 10, 3, h - 11, '#5a6478'); r(8, 12, 48, 20, '#a8d0dc'); r(12, 14, 12, 14, '#f2b134'); r(12, 34, 38, 3, '#b87a3c'); r(14, 37, 2, 9, '#5a6478'); r(46, 37, 2, 9, '#5a6478'); }],
    bus: [8, 4, 2, ({ r, el, h }) => { r(2, 6, 122, 44, '#4ca05a'); r(2, 6, 122, 3, '#7ac888'); r(2, 36, 122, 14, '#f4f2ea'); r(2, 36, 122, 2, '#3a7a46'); for (let i = 0; i < 6; i++) { r(8 + i * 16, 13, 14, 15, '#4a6a88'); r(8 + i * 16, 13, 14, 2, '#9cc8e0'); } r(106, 13, 16, 22, '#6f9ab8'); r(58, 13, 14, 35, '#3a5a78'); r(64, 13, 2, 35, '#4ca05a'); r(120, 40, 4, 4, '#f2e080'); for (const x of [26, 96]) { el(x, 52, 8, 8, '#26304a'); el(x, 52, 4, 4, '#a8b0bc'); } }, [['אחוזה', 94, 9, 6, '#ffe07a']]],
    carA: [4, 2, 1, o => car(o, '#e8e6e0')], carB: [4, 2, 1, o => car(o, '#c0392e')], carC: [4, 2, 1, o => car(o, '#4a78b8')],
    dumpster: [2, 2, 1, ({ r }) => { r(3, 10, 26, 16, '#3f8a4c'); r(3, 10, 26, 2, '#6fb87a'); r(2, 6, 28, 5, '#2f6a3a'); r(6, 26, 4, 4, INK); r(22, 26, 4, 4, INK); for (let i = 7; i < 28; i += 5) r(i, 13, 1, 11, '#2f6a3a'); }],
    cage: [2, 2, 1, ({ r, h }) => { r(3, 4, 26, h - 6, '#c8dce8'); for (let i = 0; i < 26; i++) r(5 + hash(i, 1) * 20, 9 + hash(i, 2) * 17, 3, 3, ['#9cc8e0', '#5fae8a', '#7fb0d8', '#fff'][i % 4]); for (let i = 3; i < 29; i += 4) r(i, 3, 1, h - 5, '#5a6478'); for (let i = 4; i < h - 2; i += 5) r(3, i, 26, 1, '#5a6478'); }],
    cat: [1, 1, 0, ({ r }) => { r(3, 8, 9, 5, '#e08a3a'); r(9, 4, 6, 6, '#e08a3a'); r(9, 2, 2, 2, '#e08a3a'); r(13, 2, 2, 2, '#e08a3a'); r(10, 6, 1, 1, INK); r(13, 6, 1, 1, INK); r(1, 4, 2, 6, '#c06a22'); r(4, 13, 2, 2, '#e08a3a'); r(9, 13, 2, 2, '#e08a3a'); r(5, 8, 1, 4, '#c06a22'); r(8, 8, 1, 4, '#c06a22'); }],
    hoop: [3, 5, 1, ({ r, h, ln }) => { r(22, 40, 4, h - 41, '#5a6478'); r(17, h - 6, 14, 5, '#434b5c'); r(4, 4, 40, 27, '#f4f2ea'); r(4, 4, 40, 1, '#fff'); r(16, 13, 16, 1, '#d9302e'); r(16, 13, 1, 12, '#d9302e'); r(31, 13, 1, 12, '#d9302e'); r(16, 24, 16, 1, '#d9302e'); r(15, 28, 18, 3, '#e0602a'); for (let i = 0; i < 5; i++) ln(16 + i * 4, 31, 19 + i * 2.5, 41, '#fff'); }],
    taps: [4, 2, 1, ({ r }) => { r(2, 4, 60, 8, '#d8ccb0'); r(2, 4, 60, 1, '#f0e6cc'); for (let i = 0; i < 15; i++) r(2 + i * 4, 12, 3, 10, i % 2 ? '#7fb8c8' : '#a8d4dc'); r(2, 22, 60, 8, '#bdb39c'); r(4, 20, 56, 3, '#8a94a4'); for (let i = 0; i < 4; i++) { r(8 + i * 14, 13, 4, 2, '#d0d6dc'); r(10 + i * 14, 15, 2, 2, '#d0d6dc'); r(10 + i * 14, 17, 1, 3, '#5fb8e0'); } }],
    climb: [4, 4, 1, ({ r, ln, h }) => { ln(4, h - 3, 14, 8, '#d9502e', 3); ln(60, h - 3, 50, 8, '#3f7fc4', 3); r(12, 6, 40, 3, '#f2b134'); r(18, 9, 2, h - 12, '#5fae57'); r(44, 9, 2, h - 12, '#5fae57'); for (let y = 16; y < h - 6; y += 8) r(18, y, 28, 2, '#f2b134'); }],
    flag: [2, 6, 1, ({ r, ln }) => { r(4, 4, 2, 90, '#c8ccd4'); r(2, 90, 6, 4, '#8a94a4'); r(6, 5, 24, 17, '#fff'); r(6, 7, 24, 2, '#2f6fc0'); r(6, 18, 24, 2, '#2f6fc0'); for (const s of [1, -1]) { ln(15, 13.5 - s * 1.5, 21, 13.5 - s * 1.5, '#2f6fc0'); ln(15, 13.5 - s * 1.5, 18, 13.5 + s * 3, '#2f6fc0'); ln(21, 13.5 - s * 1.5, 18, 13.5 + s * 3, '#2f6fc0'); } }],
    trash: [1, 1, 1, ({ r }) => { r(3, 4, 10, 11, '#e0702a'); r(3, 4, 10, 2, '#f29a5a'); r(2, 3, 12, 2, '#b8541c'); r(6, 8, 4, 3, '#fff'); }],
    pits: [3, 2, 1, ({ r, el }) => { r(3, 8, 42, 18, '#c98f55'); r(3, 8, 42, 3, '#e0b078'); r(3, 26, 42, 4, '#a8683a'); el(12, 20, 5, 4, '#4a2f1c'); el(24, 17, 4, 3, '#4a2f1c'); el(36, 20, 5, 4, '#4a2f1c'); for (let i = 0; i < 5; i++) r(8 + i * 7, 12 + (i % 2) * 2, 2, 2, '#7a4a2a'); }],
    // פנים בית הספר
    door: [2, 3, 0, ({ r, h }) => { r(2, 2, 28, h - 2, '#8a6a4a'); r(4, 4, 24, h - 4, '#5a9ab0'); r(4, 4, 24, 1, '#8fc8d8'); r(7, 8, 18, 12, '#c8e4ec'); r(7, 8, 18, 1, '#fff'); r(22, 28, 3, 3, '#f2c230'); r(4, h - 8, 24, 8, '#3f7a90'); }, null, null],
    stairsUp: [3, 3, 0, ({ r, h }) => { r(0, 0, 48, h, '#6a7080'); for (let i = 0; i < 8; i++) { r(4, h - 6 - i * 6, 40, 6, shade('#d8d2c4', 1 - i * .07)); r(4, h - 6 - i * 6, 40, 1, '#f4f0e6'); } r(0, 0, 4, h, '#3f7fa8'); r(44, 0, 4, h, '#3f7fa8'); }, null, null],
    noticeboard: [4, 2, 0, ({ r }) => { r(1, 2, 62, 26, '#8a5a3a'); r(3, 4, 58, 22, '#d8a868'); const C = ['#fff', '#f2e080', '#a8d8f0', '#f0b0c0', '#b8e0a8']; for (let i = 0; i < 9; i++) { r(5 + (i % 5) * 11, 6 + Math.floor(i / 5) * 10, 9, 8, C[i % 5]); r(8 + (i % 5) * 11, 6 + Math.floor(i / 5) * 10, 2, 1, '#d9302e'); r(6 + (i % 5) * 11, 9 + Math.floor(i / 5) * 10, 6, 1, '#8a94a4'); } }, null, null],
    hooks: [3, 2, 0, ({ r }) => { r(0, 5, 48, 3, '#a87848'); for (let i = 0; i < 5; i++) { r(4 + i * 9, 8, 2, 3, '#8a94a4'); if (i % 2 === 0) { r(1 + i * 9, 11, 8, 13, ['#d9502e', '#3f7fc4', '#5fae57'][i / 2]); r(3 + i * 9, 17, 4, 4, '#fff'); } } }, null, null],
    blackboard: [5, 2, 0, ({ r, w }) => { r(0, 0, w, 30, '#a8713c'); r(2, 2, w - 4, 26, '#2f6b52'); r(8, 7, 18, 1, '#e8f0e0'); r(10, 11, 12, 1, '#e8f0e0'); r(40, 9, 9, 9, '#e8f0e0'); r(41, 10, 7, 7, '#2f6b52'); r(56, 8, 14, 1, '#f2e080'); r(58, 13, 10, 1, '#f2e080'); r(4, 27, w - 8, 3, '#c98f55'); r(12, 26, 5, 1, '#fff'); }, null, null],
    window: [3, 2, 0, ({ r }) => win(r, 1, 1, 46, 28, { fr: '#e8e4d8', tris: .3, bars: 0 }), null, null],
    desk: [2, 2, 1, ({ r }) => { r(2, 11, 28, 9, '#d8a868'); r(2, 11, 28, 2, '#f0cc94'); r(2, 20, 28, 2, '#a87848'); r(4, 22, 2, 8, '#5a6478'); r(26, 22, 2, 8, '#5a6478'); r(6, 13, 8, 5, '#fff'); r(18, 13, 6, 5, '#5fae57'); r(8, 24, 16, 3, '#3f7fc4'); r(9, 27, 2, 4, '#5a6478'); r(21, 27, 2, 4, '#5a6478'); }],
    tdesk: [4, 2, 1, ({ r }) => { r(2, 9, 60, 9, '#a8713c'); r(2, 9, 60, 2, '#c98f55'); r(2, 18, 60, 12, '#8a5a2e'); r(8, 21, 20, 6, '#7a4c22'); r(6, 5, 10, 8, '#d9502e'); r(6, 5, 10, 1, '#fff'); r(48, 6, 5, 6, '#fff'); r(24, 11, 12, 5, '#fffaf0'); }],
    ark: [4, 4, 1, ({ r, el, h, w }) => {
      el(32, 14, 28, 13, '#c9a24a'); r(4, 13, 56, h - 13, '#8a5a2e'); r(4, 13, 56, 2, '#c98f55'); for (const x of [4, 53]) { r(x, 15, 7, h - 18, '#c9a24a'); r(x, 15, 2, h - 18, '#f0d890'); }
      for (const x of [22, 33]) { r(x, 5, 10, 8, '#f4f0e6'); el(x + 5, 5, 4.5, 3, '#f4f0e6'); for (let i = 0; i < 3; i++) r(x + 2, 5 + i * 2, 6, 1, '#8a94a4'); }
      r(12, 17, 40, h - 24, '#2c4d9a'); for (let x = 12; x < 52; x += 5) r(x, 17, 1, h - 24, '#213c7c'); r(12, h - 10, 40, 3, '#f2c230'); for (const s of [1, -1]) { const y = 34; for (let i = -6; i <= 6; i++) r(32 + i, y - s * 3, 1, 1, '#f2c230'); for (let i = 0; i <= 6; i++) { r(32 - i, y + s * (7 - i * 10 / 6), 1, 2, '#f2c230'); r(32 + i, y + s * (7 - i * 10 / 6), 1, 2, '#f2c230'); } }
      r(1, h - 5, 62, 5, '#c4bca8'); r(1, h - 5, 62, 1, '#e8e0cc');
    }],
    stained: [1, 2, 0, ({ r, el }) => { el(8, 9, 7, 7, '#d8ccb0'); r(1, 9, 14, 20, '#d8ccb0'); el(8, 10, 5, 5, '#4a7ac0'); r(3, 10, 10, 17, '#4a7ac0'); r(3, 14, 5, 5, '#d9502e'); r(8, 19, 5, 4, '#5fae57'); r(3, 23, 5, 4, '#f2c230'); r(8, 5, 1, 22, '#5a5a6a'); r(3, 18, 10, 1, '#5a5a6a'); }],
    pew: [3, 2, 1, ({ r, h }) => { r(1, 8, 46, 12, '#8a5a2e'); r(1, 8, 46, 2, '#c98f55'); r(4, 12, 40, 1, '#6a4422'); r(1, 20, 46, 6, '#a8713c'); r(1, 20, 46, 1, '#c98f55'); r(3, 26, 4, h - 26, '#6a4422'); r(41, 26, 4, h - 26, '#6a4422'); r(12, 21, 8, 4, '#2c4d9a'); r(30, 21, 8, 4, '#7a2434'); }],
    shelf: [3, 3, 1, ({ r, h }) => { r(1, 2, 46, h - 3, '#8a5a2e'); for (let y = 0; y < 3; y++) { r(3, 5 + y * 14, 42, 11, '#4a2f1c'); for (let i = 0, x = 4; x < 42; i++) { const w = 2 + Math.floor(hash(i, y) * 3), H = 7 + Math.floor(hash(y, i) * 3); r(x, 16 + y * 14 - H, w, H, ['#d9502e', '#3f7fc4', '#f2b134', '#5fae57', '#9a6ad0', '#f4f0e6'][Math.floor(hash(i + 5, y + 1) * 6)]); x += w + 1; } } }],
    goods: [3, 3, 1, ({ r, h }) => { r(1, 2, 46, h - 3, '#c4ccd6'); const C = ['#d9302e', '#f2c230', '#3f7fc4', '#5fae57', '#e0702a', '#fff']; for (let y = 0; y < 3; y++) { r(3, 5 + y * 14, 42, 11, '#5a6478'); for (let i = 0; i < 7; i++) { const c = C[(i * 2 + y * 3) % 6]; r(4 + i * 6, 8 + y * 14, 5, 8, c); r(5 + i * 6, 11 + y * 14, 3, 2, shade(c, .7)); } } }],
    tvhome: [3, 2, 1, ({ r }) => { r(7, 1, 34, 21, '#26304a'); r(9, 3, 30, 17, '#3f6f96'); r(9, 3, 30, 1, '#5f9ac4'); r(12, 5, 7, 1, '#8cc4e0'); r(12, 7, 4, 1, '#8cc4e0'); r(37, 20, 2, 1, '#d9302e'); r(22, 22, 4, 2, '#26304a'); r(1, 24, 46, 7, '#8a5a2e'); r(1, 24, 46, 2, '#a8713c'); r(4, 27, 12, 3, '#4a2f1c'); r(19, 27, 10, 3, '#4a2f1c'); r(32, 27, 12, 3, '#4a2f1c'); r(21, 28, 6, 1, '#5fd08a'); }],
    tvcart: [2, 3, 1, ({ r, el }) => { r(9, 1, 1, 4, '#8a94a4'); r(22, 1, 1, 4, '#8a94a4'); r(3, 5, 26, 20, '#5a4a3a'); r(3, 5, 26, 1, '#7a6650'); r(5, 7, 22, 15, '#1f2740'); r(7, 8, 6, 1, '#4a5470'); r(23, 23, 2, 1, '#d9302e'); r(6, 23, 8, 1, '#3a2e24'); r(1, 25, 30, 2, '#c8ccd4'); r(3, 27, 2, 16, '#8a94a4'); r(27, 27, 2, 16, '#8a94a4'); r(1, 36, 30, 2, '#c8ccd4'); r(8, 32, 16, 4, '#39425a'); r(10, 33, 8, 1, '#8a94a4'); r(20, 33, 2, 1, '#5fd08a'); el(4, 44, 2, 2, '#26304a'); el(28, 44, 2, 2, '#26304a'); }],
    laptop: [2, 2, 1, ({ r }) => { r(0, 14, 32, 9, '#d8a868'); r(0, 14, 32, 1, '#f0cc94'); r(0, 23, 32, 2, '#a87848'); r(2, 25, 3, 6, '#8a5a2e'); r(27, 25, 3, 6, '#8a5a2e');
      r(6, 1, 20, 12, '#c4ccd6'); r(7, 2, 18, 10, '#26304a'); r(8, 3, 16, 8, '#5fb8d0'); r(9, 4, 7, 1, '#fff'); r(9, 6, 9, 1, '#fff'); r(9, 8, 5, 1, '#fff'); r(19, 7, 4, 3, '#f2c230');
      r(6, 13, 20, 1, '#5a6478'); r(5, 14, 22, 2, '#dde3ea'); r(4, 16, 24, 4, '#dde3ea'); r(4, 20, 24, 1, '#8a94a4'); for (let y = 14; y < 18; y += 2) for (let x = 7; x < 25; x += 2) r(x, y, 1, 1, '#3a4256'); r(13, 18, 6, 2, '#a8b4c0'); }],
    computer: [2, 2, 1, ({ r }) => { r(1, 16, 30, 4, '#d8d2c4'); r(1, 20, 30, 2, '#a8a294'); r(3, 22, 2, 8, '#5a6478'); r(27, 22, 2, 8, '#5a6478'); r(7, 2, 18, 13, '#3a4256'); r(9, 4, 14, 9, '#5fb8d0'); r(10, 5, 6, 1, '#fff'); r(10, 7, 9, 1, '#fff'); r(14, 15, 4, 2, '#3a4256'); r(9, 17, 13, 2, '#f4f0e6'); }],
    bed: [3, 3, 1, ({ r, h }) => { r(4, 14, 40, 24, '#f4f6f8'); r(4, 14, 12, 24, '#a8d0e8'); r(16, 14, 28, 24, '#e4eef4'); r(16, 14, 2, 24, '#c8d8e4'); r(4, 38, 40, 3, '#8a94a4'); r(6, 41, 2, 5, '#8a94a4'); r(40, 41, 2, 5, '#8a94a4'); r(2, 8, 3, 34, '#8a94a4'); }],
    counter: [5, 2, 1, ({ r }) => { r(1, 11, 78, 6, '#d8a868'); r(1, 11, 78, 1, '#f0cc94'); r(3, 17, 74, 14, '#b07840'); r(3, 17, 74, 1, '#8a5a2e'); for (let i = 0; i < 4; i++) { r(6 + i * 18, 20, 14, 8, '#c4894e'); r(6 + i * 18, 20, 14, 1, '#d8a868'); }
      r(56, 0, 18, 11, '#3a4256'); r(58, 2, 14, 7, '#26304a'); r(63, 11, 4, 2, '#3a4256'); r(4, 9, 9, 5, '#d9302e'); r(3, 8, 11, 2, '#a81f22'); r(7, 11, 3, 2, '#f4f0e6'); r(17, 12, 9, 4, '#fff'); r(18, 13, 6, 1, '#8a94a4'); r(19, 11, 9, 3, '#fff8e4'); r(20, 12, 6, 1, '#8a94a4'); r(47, 8, 5, 6, '#5fae57'); r(48, 5, 1, 4, '#f2c230'); r(50, 4, 1, 5, '#d9302e'); }],
    files: [2, 3, 1, ({ r, h }) => { r(3, 5, 26, h - 7, '#9aa6b4'); r(3, 5, 26, 2, '#c4ccd6'); for (let i = 0; i < 3; i++) { r(5, 10 + i * 12, 22, 10, '#b4bec9'); r(5, 10 + i * 12, 22, 1, '#dde3ea'); r(9, 12 + i * 12, 14, 3, '#fff'); r(11, 13 + i * 12, 9, 1, '#8a94a4'); r(13, 17 + i * 12, 6, 2, '#5a6478'); } r(6, 1, 8, 4, '#3f7fc4'); r(15, 0, 3, 5, '#d9502e'); r(19, 0, 3, 5, '#f2b134'); r(23, 0, 3, 5, '#5fae57'); }],
    copier: [2, 2, 1, ({ r }) => { r(3, 8, 26, 22, '#e4e8ee'); r(3, 8, 26, 2, '#fff'); r(5, 3, 20, 5, '#5a6478'); r(5, 3, 20, 1, '#7d889e'); r(20, 10, 7, 4, '#5fb8d0'); r(6, 11, 11, 2, '#26304a'); r(4, 13, 15, 4, '#fff'); r(6, 14, 9, 1, '#8a94a4'); r(5, 19, 22, 4, '#c4ccd6'); r(5, 25, 22, 4, '#c4ccd6'); r(13, 20, 6, 1, '#5a6478'); r(13, 26, 6, 1, '#5a6478'); }],
    chairs: [3, 2, 1, ({ r }) => { for (let i = 0; i < 3; i++) { const x = 2 + i * 15; r(x, 5, 13, 11, '#3f7fc4'); r(x, 5, 13, 2, '#6a9cd8'); r(x, 17, 13, 4, '#33689f'); r(x, 17, 13, 1, '#6a9cd8'); } r(1, 21, 46, 2, '#5a6478'); r(5, 23, 2, 7, '#5a6478'); r(41, 23, 2, 7, '#5a6478'); }],
    cooler: [1, 3, 1, ({ r, h }) => { r(4, 8, 8, 12, '#8cc4e0'); r(5, 7, 6, 1, '#5fa4cc'); r(5, 10, 2, 8, '#d4ecf8'); r(3, 20, 10, h - 22, '#f4f6f8'); r(3, 20, 10, 1, '#c4ccd6'); r(5, 25, 2, 2, '#d9302e'); r(9, 25, 2, 2, '#3f7fc4'); r(4, 30, 8, 2, '#a8b4c0'); }],
    wallclock: [1, 1, 0, ({ r, el }) => { el(8, 8, 6, 6, '#fff'); r(7, 4, 1, 5, INK); r(8, 8, 3, 1, INK); }, null],
    cabinet: [2, 3, 1, ({ r, h }) => { r(3, 4, 26, h - 6, '#f4f6f8'); r(16, 5, 1, h - 8, '#a8b4c0'); r(13, 24, 2, 4, '#8a94a4'); r(18, 24, 2, 4, '#8a94a4'); r(14, 9, 4, 10, '#d9302e'); r(11, 12, 10, 4, '#d9302e'); }],
    easel: [2, 3, 1, ({ r, ln, h }, k) => { ln(10, 6, 4, h - 3, '#a87848', 2); ln(22, 6, 28, h - 3, '#a87848', 2); r(4, 8, 24, 22, '#fffaf0'); r(7, 20, 18, 7, '#5fae57'); r(7, 11, 18, 9, '#8fd0e8'); r(18, 12, 4, 4, '#f2c230'); r(10, 17, 6, 6, '#d9502e'); r(3, 30, 26, 2, '#8a5a2e'); }],
    globe: [2, 2, 1, ({ r, el }) => { el(16, 12, 10, 10, '#4a90c8'); r(10, 7, 6, 5, '#5fae57'); r(17, 11, 5, 6, '#5fae57'); r(12, 15, 4, 4, '#5fae57'); r(15, 22, 2, 4, '#8a5a2e'); r(9, 26, 14, 4, '#a87848'); }],
    lab: [4, 2, 1, ({ r, poly }) => { r(1, 14, 62, 6, '#e8e4d8'); r(1, 20, 62, 10, '#8a94a4'); r(8, 3, 4, 6, '#c8e4ec'); poly([[8, 8], [12, 8], [17, 15], [3, 15]], '#5fae57'); r(26, 5, 3, 10, '#c8e4ec'); r(26, 10, 3, 5, '#d9502e'); r(31, 5, 3, 10, '#c8e4ec'); r(31, 8, 3, 7, '#9a6ad0'); r(44, 4, 5, 10, '#3a4256'); r(42, 13, 12, 2, '#3a4256'); r(48, 7, 6, 2, '#3a4256'); }],
    bars: [3, 4, 1, ({ r, h }) => { r(1, 2, 3, h - 3, '#a87848'); r(44, 2, 3, h - 3, '#a87848'); for (let y = 5; y < h - 6; y += 6) { r(4, y, 40, 3, '#d8a868'); r(4, y + 2, 40, 1, '#8a5a2e'); } }],
    balls: [2, 2, 1, ({ r, el }) => { el(9, 20, 6, 6, '#e0702a'); el(22, 21, 6, 6, '#f4f2ea'); el(16, 11, 6, 6, '#f2c230'); r(3, 20, 12, 1, '#8a3a12'); r(16, 5, 1, 12, '#3f7fc4'); r(20, 19, 4, 4, INK); r(2, 26, 28, 4, '#8a94a4'); }],
    sofa: [4, 2, 1, ({ r }) => { r(3, 6, 58, 14, '#4c9a7a'); r(3, 6, 58, 2, '#7ac0a0'); r(1, 12, 6, 15, '#3f8468'); r(57, 12, 6, 15, '#3f8468'); r(7, 18, 50, 9, '#5fb08c'); r(31, 18, 1, 9, '#3f8468'); r(5, 27, 4, 3, '#5a3825'); r(55, 27, 4, 3, '#5a3825'); }],
    sofaback: [4, 2, 1, ({ r }) => { r(7, 5, 50, 8, '#5fb08c'); r(31, 5, 1, 8, '#3f8468'); r(1, 6, 6, 18, '#3f8468'); r(57, 6, 6, 18, '#3f8468'); r(1, 6, 6, 2, '#7ac0a0'); r(57, 6, 6, 2, '#7ac0a0'); r(3, 11, 58, 15, '#4c9a7a'); r(3, 11, 58, 2, '#7ac0a0'); r(3, 24, 58, 2, '#3f8468'); r(5, 26, 4, 3, '#5a3825'); r(55, 26, 4, 3, '#5a3825'); }],
    /* הספרייה בבית. אחרי הסיום (homebooks1) עומדים עליה הקומיקסים */
    homebooks0: [2, 3, 1, ({ r, h }) => { r(1, 2, 30, h - 3, '#a87848'); r(1, 2, 30, 2, '#d8a868'); for (let y = 0; y < 3; y++) r(3, 5 + y * 14, 26, 11, '#5a3825'); for (const [x, H, c] of [[4, 8, '#d9502e'], [8, 7, '#f4f0e6'], [11, 9, '#5fae57']]) r(x, 16 - H, 3, H, c); r(21, 9, 6, 7, '#5fae57'); r(22, 12, 4, 4, '#c8553d'); r(5, 41, 9, 3, '#3f7fc4'); r(6, 38, 8, 3, '#f2b134'); r(20, 38, 7, 6, '#9a6ad0'); r(21, 39, 5, 1, '#fff'); }],
    homebooks1: [2, 3, 1, k => { O.homebooks0[3](k); const { r } = k; r(3, 5, 26, 11, '#5a3825'); r(3, 19, 26, 11, '#5a3825'); ['#d9302e', '#3f7fc4', '#2f8a5a', '#8a5fc8'].forEach((c, i) => { const x = i % 2 ? 18 : 5, y = i < 2 ? 5 : 19; r(x, y, 9, 11, c); r(x, y, 9, 2, '#f2c230'); r(x + 2, y + 4, 5, 4, B.face); r(x + 3, y + 5, 1, 1, INK); r(x + 5, y + 5, 1, 1, INK); }); }],
    home_rug: [4, 2, 0, ({ r }) => { r(1, 3, 62, 26, '#b8384a'); r(3, 5, 58, 22, '#f2c230'); r(5, 7, 54, 18, '#b8384a'); for (let i = 0; i < 4; i++) { r(10 + i * 13, 11, 6, 10, '#5fb8e0'); r(8 + i * 13, 13, 10, 6, '#5fb8e0'); r(11 + i * 13, 14, 4, 4, '#fff'); } for (let y = 4; y < 29; y += 3) { r(0, y, 1, 1, '#f4f0e6'); r(63, y, 1, 1, '#f4f0e6'); } }, null],
    home_lamp: [1, 3, 1, ({ r }) => { r(4, 3, 8, 3, '#ffe07a'); r(3, 6, 10, 4, '#f2c230'); r(2, 10, 12, 3, '#e0a820'); r(7, 13, 2, 29, '#8a5a2e'); r(4, 42, 8, 3, '#5a3825'); }],
    home_fish: [2, 2, 1, ({ r }) => { r(2, 1, 28, 15, '#5fb8d0'); r(2, 1, 28, 2, '#d4ecf8'); r(2, 13, 28, 3, '#e8c878'); r(6, 5, 5, 4, '#f28a2e'); r(11, 6, 1, 2, '#f28a2e'); r(12, 5, 1, 4, '#f28a2e'); r(7, 6, 1, 1, INK); r(19, 8, 4, 3, '#f2d04a'); r(18, 9, 1, 1, '#f2d04a'); r(17, 8, 1, 3, '#f2d04a'); r(21, 9, 1, 1, INK); r(26, 6, 1, 7, '#3f9a5a'); r(24, 9, 1, 4, '#3f9a5a'); r(15, 4, 1, 1, '#fff'); r(1, 16, 30, 3, '#8a5a2e'); r(3, 19, 26, 9, '#a87848'); r(15, 19, 1, 9, '#5a3825'); r(4, 28, 3, 3, '#5a3825'); r(25, 28, 3, 3, '#5a3825'); }],
    home_poster: [2, 2, 0, ({ r }) => { r(5, 1, 22, 28, '#fff'); r(7, 3, 18, 24, '#26304a'); r(9, 6, 3, 3, '#ffe07a'); r(21, 9, 1, 1, '#fff'); r(9, 18, 1, 1, '#fff'); r(22, 20, 1, 1, '#fff'); r(14, 9, 5, 10, '#f4f6f8'); r(15, 6, 3, 3, '#d9302e'); r(15, 11, 3, 3, '#5fb8d0'); r(12, 15, 2, 5, '#d9302e'); r(19, 15, 2, 5, '#d9302e'); r(15, 19, 3, 3, '#f28a2e'); r(16, 22, 1, 2, '#ffe07a'); }, null],
    bed2: [2, 3, 1, ({ r, h }) => { r(3, 6, 26, 6, '#a87848'); r(3, 12, 26, 32, '#3f7fc4'); r(5, 11, 22, 9, '#fff'); r(3, 22, 26, 3, '#f4f0e6'); for (let i = 0; i < 6; i++) r(7 + (i % 2) * 10, 28 + Math.floor(i / 2) * 5, 3, 3, '#f2c230'); r(3, 44, 26, 3, '#8a5a2e'); }],
    kitchen: [4, 3, 1, ({ r, h }) => { r(2, 2, 60, 14, '#f0e6d0'); r(21, 3, 1, 12, '#b8ae98'); r(42, 3, 1, 12, '#b8ae98'); r(2, 26, 60, 4, '#d8d2c4'); r(2, 30, 60, h - 32, '#e8d8b8'); r(6, 23, 10, 3, INK); r(8, 19, 6, 4, '#d9502e'); r(24, 26, 14, 3, '#a8b4c0'); r(30, 20, 2, 6, '#8a94a4'); r(46, 4, 16, h - 6, '#f4f6f8'); r(46, 20, 16, 1, '#a8b4c0'); r(48, 12, 1, 6, '#8a94a4'); }],
    plant: [1, 2, 1, ({ r, el }) => { el(8, 11, 7, 8, '#4f8f44'); r(4, 6, 3, 8, '#7ab85a'); r(10, 4, 2, 8, '#6aa850'); r(4, 19, 8, 10, '#c8553d'); r(3, 18, 10, 3, '#dd7458'); }],
    boardstand: [2, 3, 1, ({ r, h }) => { r(4, 6, 24, 28, '#fffaf0'); r(4, 6, 24, 5, '#d9302e'); for (let i = 0; i < 5; i++) r(7, 14 + i * 4, 18 - (i % 2) * 6, 1, '#8a94a4'); r(8, 34, 2, h - 36, '#a87848'); r(22, 34, 2, h - 36, '#a87848'); }]
  };
  /* מדפי הספרייה: ארון רגיל, ועליו קומיקס שעומד עם הפנים אלינו */
  ['#d9302e', '#3f7fc4', '#2f8a5a', '#8a5fc8'].forEach((c, i) => { O['comics' + i] = [3, 3, 1, k => { O.shelf[3](k); const { r } = k; r(15, 13, 18, 22, INK); r(16, 14, 16, 20, c); r(16, 14, 16, 4, '#f2c230'); r(18, 15, 12, 1, INK); r(19, 21, 10, 8, B.body); r(20, 22, 8, 6, B.face); r(21, 23, 2, 2, INK); r(25, 23, 2, 2, INK); r(22, 26, 4, 1, INK); r(18, 23, 1, 3, B.dark); r(29, 23, 1, 3, B.dark); r(20, 19, 8, 2, B.cap); r(21, 30, 6, 3, B.mid); }]; });
  const car = ({ r, el }, c) => { r(4, 12, 56, 13, c); r(14, 4, 32, 9, c); r(4, 12, 56, 1, shade(c, 1.15)); r(4, 21, 56, 4, shade(c, .8)); r(17, 6, 12, 7, '#4a6a88'); r(31, 6, 12, 7, '#4a6a88'); r(17, 6, 12, 1, '#9cc8e0'); r(31, 6, 12, 1, '#9cc8e0'); r(57, 15, 3, 3, '#f2e080'); r(4, 15, 2, 3, '#d9302e'); for (const x of [16, 48]) { el(x, 25, 6, 6, '#26304a'); el(x, 25, 3, 3, '#a8b0bc'); } };
  const oc = {};
  const get = n => { if (oc[n]) return oc[n]; const o = O[n]; if (!o) throw new Error('no art: ' + n); const [w, h, d, fn, labels, out] = o; return oc[n] = { c: make(w * T, h * T, fn, out === null ? null : INK), w, h, d, labels: labels || [] }; };

  /* ---------- אריחי קרקע ---------- */
  const ground = {
    grass: (r, x, y) => { r(0, 0, 16, 16, '#8cc063'); for (let i = 0; i < 5; i++) { const a = hash(x * 9 + i, y * 7), b = hash(y * 5 + i, x * 3 + 2); r(a * 14, b * 14, 1, 2, i % 2 ? '#7ab054' : '#a4d078'); } if (hash(x, y) > .94) { r(6, 6, 3, 3, '#fff'); r(7, 7, 1, 1, '#f2c230'); } else if (hash(x, y) < .04) { r(5, 8, 3, 3, '#d9302e'); r(6, 9, 1, 1, INK); } },
    walk: (r, x, y) => { r(0, 0, 16, 16, '#dccbb0'); const C = ['#d0bca0', '#e4d6be', '#d4b8a0']; for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) r(i * 8 + (j % 2) * 4 - (i && j % 2 ? 0 : 0), j * 4, 7, 3, C[Math.floor(hash(x * 2 + i, y * 4 + j) * 3)]); },
    road: (r, x, y) => { r(0, 0, 16, 16, '#74717c'); for (let i = 0; i < 4; i++) r(hash(x + i, y) * 15, hash(y + i, x) * 15, 1, 1, i % 2 ? '#686570' : '#827f8a'); },
    dash: (r, x, y) => { ground.road(r, x, y); if (x % 2) r(0, 7, 12, 2, '#f4f0e6'); },
    zebra: (r, x, y) => { ground.road(r, x, y); r(1, 1, 14, 6, '#f4f0e6'); r(1, 10, 14, 5, '#f4f0e6'); },
    kerbR: (r, x, y) => { ground.walk(r, x, y); r(0, 12, 8, 4, '#d9402e'); r(8, 12, 8, 4, '#fff'); r(0, 15, 16, 1, '#8a8590'); },
    kerbB: (r, x, y) => { ground.walk(r, x, y); r(0, 0, 8, 4, '#3f7fc4'); r(8, 0, 8, 4, '#fff'); },
    sand: (r, x, y) => { r(0, 0, 16, 16, '#ecd49a'); for (let i = 0; i < 5; i++) r(hash(x + i, y) * 15, hash(y + i, x) * 15, 1, 1, '#d8bc7c'); },
    water: (r, x, y) => ground.grass(r, x, y),
    court: (r, x, y) => { r(0, 0, 16, 16, '#c8694a'); if (hash(x, y) > .7) r(5, 9, 2, 1, '#b85c40'); },
    asphalt: (r, x, y) => { r(0, 0, 16, 16, '#a8a29c'); for (let i = 0; i < 3; i++) r(hash(x + i, y) * 15, hash(y + i, x) * 15, 1, 1, '#98928c'); },
    terrazzo: (r, x, y) => { r(0, 0, 16, 16, '#dcd6c8'); for (let i = 0; i < 9; i++) r(hash(x * 3 + i, y) * 15, hash(y * 3 + i, x) * 15, 1 + (i % 3 === 0), 1, ['#b0a898', '#8a8478', '#f4f0e6', '#c8987c'][i % 4]); r(0, 15, 16, 1, '#c8c0b0'); r(15, 0, 1, 16, '#c8c0b0'); },
    wood: (r, x, y) => { r(0, 0, 16, 16, '#dca860'); for (let j = 0; j < 4; j++) { r(0, j * 4 + 3, 16, 1, '#c08c48'); r(Math.floor(hash(x, y * 4 + j) * 15), j * 4, 1, 3, '#c08c48'); } },
    tileB: (r, x, y) => { r(0, 0, 16, 16, (x + y) % 2 ? '#e8f0f0' : '#cfe0e4'); r(15, 0, 1, 16, '#b8ccd0'); r(0, 15, 16, 1, '#b8ccd0'); },
    carpet: (r, x, y) => { r(0, 0, 16, 16, '#a8586a'); r((x * 4) % 16, 4, 2, 2, '#c07a8a'); r((x * 4 + 8) % 16, 12, 2, 2, '#c07a8a'); },
    wallTop: r => { r(0, 0, 16, 16, '#4a5470'); r(0, 14, 16, 2, '#39425a'); },
    wallUp: (r, x, y) => { r(0, 0, 16, 16, '#f4ecd4'); if (hash(x, y) > .8) r(4, 7, 3, 1, '#e8dec2'); },
    wallMid: r => { r(0, 0, 16, 16, '#f4ecd4'); r(0, 9, 16, 1, '#2f6a68'); r(0, 10, 16, 6, '#6fb0a4'); },
    wallLow: r => { r(0, 0, 16, 16, '#6fb0a4'); r(3, 0, 1, 12, '#8cc8bc'); r(0, 12, 16, 4, '#4a7a74'); r(0, 12, 16, 1, '#8cc8bc'); r(0, 15, 16, 1, INK); },
    mat: r => { ground.terrazzo(r, 1, 1); r(0, 2, 16, 12, '#a8583a'); r(0, 4, 16, 1, '#c87a58'); r(0, 11, 16, 1, '#c87a58'); },
    line: (r, x, y) => { ground.court(r, x, y); },
    dark: r => r(0, 0, 16, 16, '#141c30')
  };
  /* אייקונים לממשק */
  const icon = n => ic[n] ||= make(18, 18, o => { o.g.translate(1, 1); ICON[n](o); });
  const ic = {}, ICON = {
    bag: ({ r }) => { r(5, 0, 6, 1, '#7a2a1e'); r(4, 1, 2, 3, '#7a2a1e'); r(10, 1, 2, 3, '#7a2a1e'); r(3, 3, 10, 12, '#d9502e'); r(2, 5, 12, 10, '#d9502e'); r(3, 3, 10, 2, '#ef7a55'); r(2, 8, 12, 1, '#a83a20'); r(4, 10, 8, 4, '#f2c230'); r(7, 10, 2, 2, '#1b2856'); },
    snack: ({ r }) => { r(3, 2, 10, 13, '#d9302e'); r(3, 2, 10, 2, '#f2c230'); r(5, 6, 6, 5, '#ffe07a'); r(3, 13, 10, 2, '#f2c230'); },
    choco: ({ r }) => { r(3, 5, 10, 10, '#f4efe0'); r(3, 9, 10, 4, '#7a4a2a'); r(3, 3, 4, 3, '#f4efe0'); r(9, 0, 2, 6, '#3f7fc4'); },
    icepop: ({ r }) => { r(4, 1, 8, 10, '#e0408a'); r(4, 1, 8, 4, '#f2c230'); r(5, 2, 1, 7, '#fff'); r(7, 11, 2, 4, '#d8a868'); },
    hat_tembel: ({ r }) => { r(3, 4, 10, 6, '#4a78c0'); r(1, 10, 14, 3, '#3a62a4'); r(5, 3, 6, 1, '#6a94d6'); },
    hat_cap: ({ r }) => { r(3, 4, 9, 6, '#d9302e'); r(9, 9, 7, 2, '#a81f22'); },
    hat_crown: ({ r }) => { r(2, 7, 12, 6, '#f2c230'); r(2, 3, 3, 4, '#f2c230'); r(6.5, 3, 3, 4, '#f2c230'); r(11, 3, 3, 4, '#f2c230'); r(7, 9, 2, 2, '#d9302e'); },
    hat_beanie: ({ r }) => { r(6, 1, 4, 3, '#f4f0e6'); r(4, 4, 8, 2, '#2fa36b'); r(3, 6, 10, 2, '#f4f0e6'); r(3, 8, 10, 2, '#2fa36b'); r(2, 10, 12, 4, '#1f7a4e'); },
    hat_cowboy: ({ r }) => { r(4, 3, 3, 3, '#a8713c'); r(9, 3, 3, 3, '#a8713c'); r(4, 5, 8, 5, '#a8713c'); r(4, 9, 8, 1, '#5a3825'); r(1, 10, 14, 2, '#c98f55'); r(0, 9, 2, 2, '#c98f55'); r(14, 9, 2, 2, '#c98f55'); },
    hat_chef: ({ r }) => { r(3, 2, 10, 7, '#fff'); r(1, 4, 14, 4, '#fff'); r(5, 5, 1, 4, '#c8d0dc'); r(10, 5, 1, 4, '#c8d0dc'); r(4, 9, 8, 5, '#dbe3f0'); },
    hat_pirate: ({ r }) => { r(4, 3, 8, 2, '#26304a'); r(2, 5, 12, 3, '#26304a'); r(0, 8, 16, 3, '#26304a'); r(0, 11, 16, 1, '#f2c230'); r(6, 5, 4, 3, '#fff'); r(7, 8, 2, 1, '#fff'); r(6, 6, 1, 1, INK); r(9, 6, 1, 1, INK); },
    hat_wizard: ({ r }) => { r(9, 0, 3, 2, '#6a4ab0'); r(7, 2, 4, 3, '#6a4ab0'); r(5, 5, 7, 3, '#6a4ab0'); r(4, 8, 9, 3, '#6a4ab0'); r(6, 7, 2, 2, '#ffe07a'); r(9, 4, 1, 1, '#ffe07a'); r(1, 11, 14, 2, '#4a2f86'); },
    hat_party: ({ r }) => { r(7, 0, 2, 2, '#ffe07a'); for (let i = 0; i < 12; i++) r(7.5 - i * .45, 2 + i, 1 + i * .9, 1, ['#e0578a', '#e0578a', '#fff', '#5fb8e0'][i % 4]); },
    home_rug: ({ r }) => { r(1, 3, 14, 10, '#b8384a'); r(2, 4, 12, 8, '#f2c230'); r(3, 5, 10, 6, '#b8384a'); r(6, 6, 4, 4, '#5fb8e0'); r(7, 7, 2, 2, '#fff'); },
    home_lamp: ({ r }) => { r(4, 1, 8, 2, '#ffe07a'); r(3, 3, 10, 4, '#f2c230'); r(7, 7, 2, 6, '#8a5a2e'); r(4, 13, 8, 2, '#8a5a2e'); },
    home_fish: ({ r }) => { r(1, 3, 14, 10, '#5fb8d0'); r(1, 3, 14, 1, '#d4ecf8'); r(1, 12, 14, 2, '#e8c878'); r(4, 6, 4, 3, '#f28a2e'); r(8, 7, 1, 1, '#f28a2e'); r(9, 6, 1, 3, '#f28a2e'); r(5, 7, 1, 1, INK); r(12, 8, 1, 4, '#3f9a5a'); },
    home_poster: ({ r }) => { r(2, 1, 12, 14, '#fff'); r(3, 2, 10, 12, '#26304a'); r(5, 4, 2, 2, '#ffe07a'); r(10, 6, 1, 1, '#fff'); r(4, 10, 1, 1, '#fff'); r(7, 6, 3, 5, '#f4f6f8'); r(8, 4, 1, 2, '#d9302e'); r(7, 11, 3, 2, '#f28a2e'); },
    coin: ({ r, el }) => { el(8, 8, 7, 7, '#f2c230'); el(8, 8, 5, 5, '#ffe07a'); r(6, 5, 1, 6, '#a87818'); r(9, 5, 1, 6, '#a87818'); r(6, 5, 4, 1, '#a87818'); },
    heart: ({ r }) => { r(2, 3, 5, 5, '#d9302e'); r(9, 3, 5, 5, '#d9302e'); r(1, 5, 14, 4, '#d9302e'); r(3, 9, 10, 2, '#d9302e'); r(5, 11, 6, 2, '#d9302e'); r(7, 13, 2, 1, '#d9302e'); r(3, 4, 2, 2, '#fff'); },
    star: ({ poly }) => { const p = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? 3.2 : 8; p.push([8 + q * Math.cos(a), 8.5 + q * Math.sin(a)]); } poly(p, '#f2c230'); }
  };
  return { T, INK, make, char, robot, mon, get, ground, icon, hash, shade, LOOKS, objects: Object.keys(O), monsters: Object.keys(MON) };
})();
