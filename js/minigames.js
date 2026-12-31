/* מיני-משחקים. כל משחק מקבל כלי ציור וקלט ומחזיר {score} בסוף. */
const Mini = (() => {
  const root = $('#mini'), cv = $('#mcanvas'), g = cv.getContext('2d'), { R } = MathQ; let W, H, raf, cur;
  const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const ball = (x, y, k, c, c2) => { for (let i = -k; i <= k; i++) { const d = Math.round(Math.sqrt(k * k + k - i * i)); r(x - d, y + i, d * 2 + 1, 1, c); } if (c !== c2) r(x - k + 2, y - k + 1, 2, 2, c2); };
  const text = (t, x, y, c = '#fff', s = 12) => { const e = cur.txt; e.push([t, x, y, c, s]); };
  function size() { const b = $('#mstage').getBoundingClientRect(), k = Math.max(1, Math.min(b.width / 200, b.height / 170)); W = Math.round(b.width / k); H = Math.round(b.height / k); cv.width = W; cv.height = H; cur.k = b.width / W; cur.resize?.(); }
  const G = {
    hoops: { name: 'קליעה לסל', help: 'עשר זריקות. הקישו כשהסמן בתוך האזור הירוק!', coins: s => s, make() {
      let n = 10, score = 0, t = 0, sweet, w, dist, b, msg = '', mt = 0; const next = () => { const lv = 10 - n; dist = [.45, .52, .6, .66, .72][Math.floor(lv / 2)] || .7; sweet = R(35, 85) / 100; w = .13 - lv * .007; };
      next(); return {
        get hud() { return `סלים: ${score} · נשארו ${n}`; }, press() { if (b || n <= 0) return; const p = pos(); const e = p - sweet, ok = Math.abs(e) < w; b = { t: 0, e, ok }; n--; Sound.play('throw'); }, 
        frame(dt) {
          t += dt; const fl = H - 34, px = W * .82 - W * dist, hx = W * .82, hy = fl - 92;
          r(0, 0, W, H, '#8fd0ec'); ball(W * .16, 34, 12, '#ffe07a', '#ffe07a'); for (const [a, b] of [[.35, 26], [.05, 70], [.55, 96]]) if (b < fl - 110) { const x = (a * W + t * 4) % (W + 40) - 40; r(x, b, 34, 7, '#fff'); r(x + 8, b - 5, 18, 5, '#fff'); } for (let x = 0; x < W; x += 30) { const k = 40 + Art.hash(x, 2) * 30; r(x, fl - k - 24, 26, k + 24, '#d8e4dc'); } r(0, fl - 30, W, 30, '#efe3c4'); r(0, fl - 31, W, 2, '#c4bca8'); for (let x = 8; x < W; x += 34) { r(x, fl - 26, 22, 14, '#3f7fa8'); r(x + 1, fl - 25, 20, 6, '#e4dcc8'); } r(0, fl, W, 34, '#c8694a'); r(0, fl + 1, W, 1, '#f4f0e6'); r(px + 12, fl, 1, 10, '#f4f0e6');
          g.drawImage(Art.get('hoop').c, Math.round(hx - 24 + 14), Math.round(hy - 28), 48, 120); // עמוד
          const ch = Art.char(cur.S.hero, 'right', b && b.t < .3 ? 1 : 0, cur.S.hat); g.drawImage(ch, Math.round(px - 18), fl - 54, 36, 56);
          if (!b) ball(px + 14, fl - 22, 5, '#e0702a', '#ffb070');
          else { b.t += dt * 1.15; const q = Math.min(1, b.t), sx = px + 12, sy = fl - 34, tx = hx + 14 + (b.ok ? 0 : b.e * 120), ty = hy + 2, arc = 62; let x = sx + (tx - sx) * q, y = sy + (ty - sy) * q - Math.sin(q * Math.PI) * arc; if (b.t > 1) { const k = b.t - 1; if (!b.done) { b.done = 1; if (b.ok) { score++; msg = Math.abs(b.e) < w / 3 ? 'סווּוּש!' : 'סל!'; Sound.play('coin'); } else { msg = b.e < 0 ? 'קצר מדי' : 'חזק מדי'; Sound.play('bad'); } mt = 1; } x = tx + (b.ok ? 0 : Math.sign(b.e || 1) * k * 50); y = ty + k * k * 160; } ball(x, y, 5, '#e0702a', '#ffb070'); if (b.t > 1.75) { b = null; next(); if (n <= 0) return { score }; } }
          const mw = Math.min(160, W - 30), mx = (W - mw) / 2, my = H - 20; r(mx - 2, my - 2, mw + 4, 12, '#1d2b4a'); r(mx, my, mw, 8, '#f4f0e6'); r(mx + (sweet - w) * mw, my, w * 2 * mw, 8, '#5fae57'); r(mx + (sweet - w / 3) * mw, my, w * .66 * mw, 8, '#2f8a3f'); if (!b) r(mx + pos() * mw - 1, my - 4, 3, 16, '#d9302e');
          if (mt > 0) { mt -= dt; text(msg, W / 2, 40, '#1d2b4a', 20); }
        }
      }; function pos() { const s = t * (.75 + (10 - n) * .05) % 2; return s < 1 ? s : 2 - s; } } },
    pits: { name: 'גוגואים', help: 'שמונה זריקות. הקישו פעם אחת לכיוון, ופעם שנייה לכוח.', coins: s => Math.round(s / 2), make() {
      let n = 8, score = 0, t = 0, stage = 0, ang = 0, p, msg = '', mt = 0, holes; const lay = () => { holes = [[.3, .2, 9, 3], [.7, .2, 9, 3], [.5, .13, 6, 5], [.22, .34, 11, 2], [.78, .34, 11, 2], [.5, .36, 13, 1]].map(([x, y, k, v]) => ({ x: W / 2 + (x - .5) * Math.min(W, 220), y: 14 + y * H * .95, k, v })); }; lay();
      const o = () => ({ x: W / 2, y: H - 26 }), pw = () => { const s = t * 1.1 % 2; return s < 1 ? s : 2 - s; };
      return { lay, get hud() { return `נקודות: ${score} · נשארו ${n}`; }, press() { if (p) return; if (!stage) { ang = Math.sin(t * 1.5) * .7; stage = 1; t = 0; Sound.play('tap'); } else { const v = (.35 + pw() * .75) * H; p = { ...o(), vx: Math.sin(ang), vy: -Math.cos(ang), left: v }; stage = 0; n--; Sound.play('throw'); } },
        frame(dt) {
          t += dt; r(0, 0, W, H, '#ecd49a'); for (let i = 0; i < 120; i++) r(Art.hash(i, 1) * W, Art.hash(i, 2) * H, 2, 1, '#d8bc7c'); const bw = Math.min(W - 10, 230), bx = (W - bw) / 2; r(bx - 3, 5, bw + 6, H * .46 + 8, '#1d2b4a'); r(bx - 2, 6, bw + 4, H * .46 + 6, '#a8683a'); r(bx, 8, bw, H * .46, '#d8a868'); for (let y = 16; y < H * .46; y += 14) r(bx, y, bw, 1, '#c08c48');
          for (const q of holes) { ball(q.x, q.y, q.k + 2, '#8a5a2e', '#8a5a2e'); ball(q.x, q.y, q.k, '#3a2414', '#3a2414'); text(q.v, q.x, q.y, '#ffe07a', 11); }
          const s = o(); if (!p) { const a = stage ? ang : Math.sin(t * 1.5) * .7, len = stage ? (.35 + pw() * .75) * H : H * .5; for (let i = 14; i < len; i += 9) r(s.x + Math.sin(a) * i - 1, s.y - Math.cos(a) * i - 1, 3, 3, stage ? '#d9302e' : '#fff'); ball(s.x, s.y, 4, '#8a4a22', '#c98a5e'); if (!n) return { score }; }
          else { const v = Math.max(40, p.left * 2.2) * dt; p.x += p.vx * v; p.y += p.vy * v; p.left -= v; if (p.x < bx + 4 || p.x > bx + bw - 4) p.vx *= -1; if (p.y < 14) p.vy = Math.abs(p.vy); ball(p.x, p.y, 4, '#8a4a22', '#c98a5e'); const hit = holes.find(q => Math.hypot(q.x - p.x, q.y - p.y) < q.k && p.left < 26); if (hit) { score += hit.v; msg = `${hit.v} נקודות!`; mt = 1; Sound.play('coin'); p = null; } else if (p.left <= 0) { msg = 'כמעט!'; mt = .8; p = null; } if (!p) t = 0; }
          if (mt > 0) { mt -= dt; text(msg, W / 2, H * .62, '#1d2b4a', 20); }
        } }; } },
    dodge: { name: 'מחניים', help: 'שלושים שניות. זזים ימינה ושמאלה: תופסים כדורים צהובים, מתחמקים מאדומים.', coins: s => s, move: 1, make() {
      let T = 30, score = 0, x = W / 2, balls = [], cd = .8, msg = '', mt = 0, hurt = 0, step = 0; const kids = ['kidA', 'kidB', 'kidC'].map((l, i) => ({ l, p: i * 2 }));
      return { get hud() { return `נקודות: ${score} · ${Math.ceil(T)} שניות`; }, press() { }, frame(dt, inp) {
        T -= dt; const sp = 130; if (inp.x) { x += inp.x * sp * dt; step += dt; } else if (inp.px != null) { const d = inp.px - x; if (Math.abs(d) > 3) { x += Math.sign(d) * Math.min(Math.abs(d), sp * dt); step += dt; } } x = Math.max(12, Math.min(W - 12, x));
        for (let j = 0; j < H; j += 8) { r(0, j, W, 8, j % 16 ? '#dca860' : '#d4a058'); } r(0, 0, W, 22, '#6fb0a4'); r(0, 20, W, 3, '#4a7a74'); for (let i = 6; i < W; i += 40) { r(i, 2, 2, 18, '#a87848'); r(i + 24, 2, 2, 18, '#a87848'); for (let j = 4; j < 19; j += 4) r(i, j, 26, 2, '#d8a868'); } r(8, 34, W - 16, 1, '#fff'); r(8, H / 2, W - 16, 2, '#d9302e'); r(8, H - 8, W - 16, 1, '#fff');
        const speed = 75 + (30 - T) * 2.2; cd -= dt; kids.forEach((k, i) => { k.x = W * (.2 + .3 * i) + Math.sin((30 - T) * .9 + k.p) * W * .1; g.drawImage(Art.char(k.l, 'down', Math.floor(T * 5 + i) % 3), Math.round(k.x - 13), 32, 27, 39); });
        if (cd <= 0) { const k = kids[R(0, 2)], good = Math.random() < .45, a = Math.atan2(H - 60, x + R(-50, 50) - k.x); balls.push({ x: k.x, y: 66, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, good }); cd = Math.max(.42, .95 - (30 - T) * .018); Sound.play('throw'); }
        balls = balls.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < 6 || b.x > W - 6) b.vx *= -1; b.good ? ball(b.x, b.y, 5, '#f2c230', '#fff') : ball(b.x, b.y, 6, '#d9302e', '#ff9a8a'); if (Math.abs(b.x - x) < 13 && Math.abs(b.y - (H - 34)) < 20) { if (b.good) { score++; msg = 'תפיסה!'; Sound.play('coin'); } else if (hurt <= 0) { score = Math.max(0, score - 1); hurt = 1; msg = 'אופס!'; Sound.play('bad'); } mt = .7; return false; } return b.y < H + 10; });
        hurt -= dt; if (!(hurt > 0 && Math.floor(hurt * 12) % 2)) g.drawImage(Art.char(cur.S.hero, 'up', inp.x || inp.px != null ? 1 + Math.floor(step * 8) % 2 : 0, cur.S.hat), Math.round(x - 18), H - 64, 36, 56);
        if (mt > 0) { mt -= dt; text(msg, W / 2, H * .6, '#1d2b4a', 20); } if (T <= 0) return { score };
      } }; } }
  };
  const inp = { x: 0, px: null }, keys = new Set(); let stick = 0;
  function play(S, id, started) {
    const def = G[id]; return new Promise(done => {
      root.hidden = false; $('#mname').textContent = def.name; const ov = $('#mover'); let last, live = false; cur = { S, txt: [] }; size(); keys.clear(); inp.x = 0; inp.px = null;
      const finish = () => { cancelAnimationFrame(raf); root.hidden = true; const c = cur; cur = null; done(c); };
      $('#mexit').onclick = finish;
      const begin = () => { started?.(); cur.game = def.make(); cur.resize = () => cur.game.lay?.(); live = true; ov.hidden = true; last = 0; cv.focus(); };
      const card = (title, body, label) => { ov.hidden = false; ov.replaceChildren(h('h3', '', title), h('p', '', body), ...(label ? [btn(label, begin, 'red'), btn('יציאה', finish, 'alt')] : [btn('חוזרים', finish, 'red')])); ov.querySelector('button').focus({ preventScroll: true }); };
      const loop = t => { if (!cur) return; raf = requestAnimationFrame(loop); if (!live) return; const dt = Math.min(.04, (t - (last || t)) / 1000); last = t; cur.txt = []; g.imageSmoothingEnabled = false; const e = cur.game.frame(dt, inp); $('#mhud').textContent = cur.game.hud; $('#mtext').innerHTML = cur.txt.map(([s, x, y, c, z]) => `<span style="left:${x * cur.k}px;top:${y * cur.k}px;color:${c};font-size:${z * cur.k}px">${s}</span>`).join(''); if (e) { live = false; const coins = def.coins(e.score), best = e.score > (S.best[id] || 0); S.coins += coins; if (best) S.best[id] = e.score; Sound.play('win'); $('#mtext').innerHTML = ''; card(best && e.score ? 'שיא חדש!' : 'סיימתם!', `תוצאה: ${e.score}. שיא: ${S.best[id] || 0}. הרווחתם ${coins} מטבעות.`); } };
      $('#mhud').textContent = ''; $('#mtext').innerHTML = ''; r(0, 0, W, H, '#6fb0a4'); card(def.name, def.help, 'מתחילים'); raf = requestAnimationFrame(loop);
    });
  }
  const sx = () => { inp.x = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0) || stick; };
  addEventListener('keydown', e => { if (!cur) return; if (/Arrow|Space|KeyA|KeyD/.test(e.code) && $('#mover').hidden) e.preventDefault(); keys.add(e.code); sx(); if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat && $('#mover').hidden) cur.game?.press(); });
  addEventListener('keyup', e => { keys.delete(e.code); sx(); });
  const mv = e => { inp.px = (e.clientX - cv.getBoundingClientRect().left) / cur.k; };
  cv.addEventListener('pointerdown', e => { if (!cur?.game) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); mv(e); cur.game.press(); }); cv.addEventListener('pointermove', e => { if (cur && inp.px != null) mv(e); }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => inp.px = null);
  addEventListener('resize', () => cur && size());
  return { play, press() { if ($('#mover').hidden) cur?.game?.press(); }, stick(x) { if (x !== stick) { stick = x; sx(); } }, get cur() { return cur; }, ids: Object.keys(G) };
})();
