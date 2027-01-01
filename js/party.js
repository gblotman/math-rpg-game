/* הסיום: חגיגה בחצר, המנהלת מביאה טלוויזיה על גלגלים, ועליה מתנגן סרטון הסיום. הטקסטים ב-SCRIPT.party */
const Party = (() => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, X = 272, COL = ['#d9302e', '#f2c230', '#2fa36b', '#4a7fd0', '#e0578a'];
  /* מי בא לחגיגה ואיפה עומדים. האמצע נשאר פנוי לטלוויזיה */
  const GUESTS = [['grandma', 206, 202], ['guard', 334, 202], ['teacher', 190, 226], ['kidA', 226, 236], ['kidB', 318, 236], ['secretary', 352, 226], ['kidC', 208, 258], ['rabbi', 336, 260], ['coach', 184, 284], ['librarian', 358, 286], ['grocer', 212, 292], ['falafel', 330, 292], ['janitor', 162, 254], ['teacher1', 378, 262]];
  const FRIENDS = [['eraser', 156, 180], ['pencil', 190, 176], ['test', 338, 172], ['clock', 374, 184], ['calc', 140, 206], ['board', 404, 214], ['book', 128, 250], ['compass', 398, 254], ['bag', 118, 292], ['pigeon', 408, 296]];
  const HAT = { pigeon: -9 }, tops = {}, balloon = {}, ball = c => balloon[c] ||= Art.make(13, 17, ({ r, el }) => { el(6, 6, 5, 6, c); r(4, 3, 2, 3, '#fff'); r(5, 12, 3, 2, c); });
  /* כובע מסיבה לכל יצור, על הפיקסל הכי גבוה מתחת לכובע */
  const top = (id, m) => tops[id] ??= (() => { const x = Math.floor(m.width / 2) + (HAT[id] || 0), d = m.getContext('2d').getImageData(x, 0, 1, m.height).data; let y = 0; while (y < m.height && !d[y * 4 + 3]) y++; return y; })();
  const hat = {}, cone = c => hat[c] ||= Art.make(13, 13, ({ r }) => { for (let i = 0; i < 9; i++) r(6 - i / 2, 2 + i, 1 + i, 1, i % 4 > 1 ? '#fff' : c); r(5, 1, 3, 2, '#ffe07a'); });
  async function run(api) {
    const { S, fade, loadMap, home } = api, K = SCRIPT.party, shot = { x: X, y: 226, z: 1 }; let party = true, tv = null, on = 0, boss;
    const zoom = (x, y, z, ms) => new Promise(done => { const a = { ...shot }, t0 = performance.now(), step = () => { const q = calm() ? 1 : Math.min(1, (performance.now() - t0) / ms), k = q * q * (3 - 2 * q); shot.x = a.x + (x - a.x) * k; shot.y = a.y + (y - a.y) * k; shot.z = a.z + (z - a.z) * k; if (q < 1) requestAnimationFrame(step); else done(); }; step(); });
    const all = f => Game.map.npcs.forEach(f), face = d => all(n => { if (n !== boss) { n.dance = false; n.dir = d || (n.x < X ? 'right' : 'left'); } });
    const dance = () => { party = true; all(n => { if (n !== boss) { n.dance = true; n.dir = 'down'; } }); };
    /* הליכה של המנהלת, והעגלה לצידה */
    const walk = (tx, ty, dir) => new Promise(done => { let last = performance.now(); boss.dir = dir; const step = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; const dx = tx - boss.x, dy = ty - boss.y, l = Math.hypot(dx, dy), v = 44 * dt; if (l <= v) { boss.x = tx; boss.y = ty; boss.f = 0; put(); return done(); } boss.x += dx / l * v; boss.y += dy / l * v; boss.f = [1, 0, 2, 0][Math.floor(now / 130) % 4]; put(); requestAnimationFrame(step); }; requestAnimationFrame(step); });
    const put = () => { if (tv) { tv.x = boss.x + 25; tv.y = boss.y; } };

    shot.list = (L, g, shadow, time) => {
      const draw = (c, x, y) => g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height + 1));
      for (const [i, [id, x, y]] of FRIENDS.entries()) L.push({ b: y, f: () => { const m = Art.mon(SCRIPT.foes[id].m, party && Math.floor(time * 1.5 + x) % 3 === 0 ? 2 : 1), up = y - (party ? Math.abs(Math.sin(time * 6 + x)) * 5 : 0); shadow(x, y, 20); draw(m, x, up); draw(cone(COL[i % 5]), x + (HAT[id] || 0), up - m.height + 4 + top(id, m)); } });
      for (const [i, [x, y]] of [[232, 206], [310, 206], [150, 230], [394, 236]].entries()) L.push({ b: y - 40, f: () => { for (let k = -1; k < 2; k++) { const bx = x + k * 9 + Math.sin(time * 1.5 + i + k) * 2, by = y - 48 - (k ? 0 : 8); g.fillStyle = '#1d2b4a'; for (let j = 0; j < 30; j += 1) g.fillRect(Math.round(bx + (x - bx) * j / 30), Math.round(by + j * (y - by) / 30), 1, 2); draw(ball(COL[(i * 2 + k + 5) % 5]), bx, by); } } });
      if (tv) L.push({ b: tv.y - 1, f: () => { shadow(tv.x, tv.y, 30); const a = Art.get('tvcart').c, x = Math.round(tv.x - 16), y = Math.round(tv.y - 47); g.drawImage(a, x, y); screen(g, x + 5, y + 7, time); } });
    };
    const screen = (g, x, y, time) => { if (!on) return; const t = performance.now() - on, R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
      if (t < 160) return R(0, 7, 22, 2, '#fff'); if (t < 900) { for (let j = 0; j < 15; j++) for (let i = 0; i < 22; i++) R(i, j, 1, 1, ['#26304a', '#8a94a4', '#dbe3f0'][Math.floor(Math.random() * 3)]); return; }
      R(0, 0, 22, 15, '#58b0e4'); R(0, 11, 22, 4, '#8cc063'); g.drawImage(Art.char('robot', 'down', Math.floor(time * 4) % 2), 0, 4, 18, 12, x + 2, y + 2, 18, 12); };
    shot.over = (g, cam, w, H, time) => {
      /* דגלונים מעל החצר */
      for (const [x0, x1, y] of [[136, 272, 146], [272, 408, 146]]) for (let i = 0; i <= 17; i++) { const x = x0 + (x1 - x0) * i / 17, d = Math.sin(i / 17 * Math.PI) * 12; g.fillStyle = '#1d2b4a'; g.fillRect(Math.round(x), Math.round(y + d), 8, 1); if (i % 2) for (let k = 0; k < 5; k++) { g.fillStyle = COL[(i >> 1) % 5]; g.fillRect(Math.round(x) + k * .5 | 0, Math.round(y + d) + 1 + k, 6 - k, 1); } }
      if (party) for (let i = 0; i < (calm() ? 25 : 90); i++) { const k = calm() ? Art.hash(i, 9) : (time * (.13 + Art.hash(i, 2) * .1) + Art.hash(i, 3)) % 1; g.fillStyle = COL[i % 5]; g.fillRect(Math.round(cam.x + Art.hash(i, 1) * w + Math.sin(k * 14 + i) * 5), Math.round(cam.y + k * H), Math.sin(k * 40 + i) > 0 ? 2 : 1, 2); }
    };

    try {
      await UI.lines(K.invite);
      await fade(() => { loadMap('yard', X, 252, 'down'); const m = Game.map; m.foes = []; m.objs = m.objs.filter(o => !['ficus', 'hoop', 'taps'].includes(o.n)); /* מסתירים את החוגגים */ m.npcs = GUESTS.map(([id, x, y]) => ({ id, look: id, x, y, dir: 'down', home: 'down', ph: x })); api.shot(shot); $('#hud').hidden = true; dance(); Sound.music('party'); }); api.busy(true);
      Sound.play('win'); await wait(900); for (const l of K.yard) { Sound.play('coin'); await UI.lines([l]); }
      /* הדלת נפתחת, והמנהלת יוצאת עם הטלוויזיה */
      party = false; Sound.play('door'); face('up'); Game.P.dir = 'up'; boss = { id: 'principal', look: 'principal', x: X - 12, y: 156, dir: 'down', home: 'down' }; tv = {}; put(); Game.map.npcs.push(boss);
      await wait(350); await walk(X - 25, 206, 'down'); boss.dir = 'right'; await UI.lines(K.tv); await wait(150); Sound.play('tap'); await wait(120); on = performance.now(); Sound.play('sticker'); await wait(1300);
      await zoom(X, 172, 5, 1100); await Film.play('ending'); shot.z = 5; await zoom(X, 226, 1, 900);
      boss.dir = 'down'; dance(); Game.P.dir = 'down'; Sound.play('win'); await UI.lines(K.after);
      while (await end(S, K) === 'film') await Film.play('ending');
    } finally { S.flags.party = 1; await fade(() => { api.shot(null); home(); }); }
    api.busy(true); await UI.lines(K.home);
  }
  /* "סוף" וסיכום המשחק */
  const end = (S, K) => new Promise(done => {
    let r = 'go'; const d = h('div', 'body theend'), n = Object.values(S.stats).reduce((a, s) => [a[0] + s.ok, a[1] + s.n], [0, 0]), l = h('div', 'sum'), row = (i, a, b) => { const e = h('div', 'item'); e.append(icon(i, 40), h('div', '', `<b>${a}</b><small>${b}</small>`)); l.append(e); };
    row('star', `${Object.keys(S.stickers).length} מתוך ${Save.TOP.length}`, 'מדבקות'); row('hat_crown', `רמה ${S.lvl}`, 'כתר האלופים'); row('heart', `${n[0]} מתוך ${n[1]}`, 'תרגילים נכונים'); row('coin', `${S.coins}`, 'מטבעות');
    const b = h('div', 'row'); b.append(btn('הולכים הביתה', () => UI.closeModal(), 'red'), btn('עוד פעם את הסרטון', () => { r = 'film'; UI.closeModal(); }, 'alt')); d.append(spriteEl(Art.char('robot', 'down', 0, 'hat_crown'), 5), h('strong', 'fin', 'סוף'), h('p', '', K.thanks), l, b); UI.modal('החגיגה הגדולה', d, () => done(r));
  });
  return { run };
})();
