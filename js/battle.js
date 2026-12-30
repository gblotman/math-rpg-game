/* קרב תורות: בוחרים פעולה, פותרים תרגיל. נכון = פוגעים ביצור. טעות = היצור פוגע בנו. */
const Battle = (() => {
  const cv = $('#bcanvas'), g = cv.getContext('2d'); let W = 200, H = 120;
  /* הזירה מתאימה את עצמה לכל יחס מסך: תמיד לפחות 200×112 פיקסלים של משחק */
  const FX = () => Math.round(W * .74), HX = () => Math.round(W * .23), FY = () => H - 36;
  function fit() { const b = $('#scene').getBoundingClientRect(), k = Math.max(.5, Math.min(b.width / 200, b.height / 112)); W = Math.ceil(b.width / k); H = Math.ceil(b.height / k); cv.width = W; cv.height = H; if (st) bg = backdrop(st.out, st.foe.boss); }
  let st, raf, bg;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const { R, pick } = MathQ;
  function backdrop(out, boss) {
    return Art.make(W, H, ({ g, r: rr, el: ee, w }) => {
      /* ציור הרקע נעשה ביחס לקו האופק, שנמצא 50 פיקסלים מעל התחתית */
      const oy = H - 120, r = (x, y, a, b, c) => rr(x, y + oy, a, b, c), el = (x, y, a, b, c) => ee(x, y + oy, a, b, c), n = Math.ceil(w / 24) + 1; rr(0, 0, w, Math.max(0, oy) + 1, out ? '#6fbce4' : boss ? '#5a3a5a' : '#f4ecd4');
      if (out) { r(0, 0, w, 70, '#8fd0ec'); r(0, 0, w, 16, '#6fbce4'); r(0, 16, w, 14, '#7ec6e8'); el(164, 14, 9, 9, '#ffe07a'); for (const [x, y] of [[20, 14], [78, 24]]) { r(x, y, 26, 6, '#fff'); r(x + 6, y - 4, 14, 4, '#fff'); } for (let i = 0; i < n; i++) { const x = i * 24 - 6, k = 22 + Art.hash(i, 4) * 26; r(x, 70 - k, 20, k, i % 2 ? '#c8dcd8' : '#d8e4dc'); for (let y = 0; y < k - 8; y += 8) { r(x + 4, 74 - k + y, 4, 4, '#a8c8d0'); r(x + 12, 74 - k + y, 4, 4, '#a8c8d0'); } } r(0, 62, w, 10, '#5d9a47'); for (let i = 0; i < w / 9 + 1; i++) el(i * 9, 64, 7, 6, i % 2 ? '#4f8f44' : '#68a850'); r(0, 70, w, 50, '#a4d078'); for (let i = 0; i < 40; i++) r(Art.hash(i, 1) * w, 74 + Art.hash(i, 2) * 44, 4, 2, '#8cc063'); }
      else { r(0, 0, w, 44, boss ? '#5a3a5a' : '#f4ecd4'); r(0, 44, w, 2, boss ? '#f2c230' : '#2f6a68'); r(0, 46, w, 24, boss ? '#3f2a48' : '#6fb0a4'); r(0, 66, w, 4, boss ? '#2c1c34' : '#4a7a74'); if (!boss) { r(12, 8, 70, 30, '#a8713c'); r(14, 10, 66, 26, '#2f6b52'); r(20, 16, 24, 2, '#e8f0e0'); r(20, 22, 16, 2, '#e8f0e0'); r(54, 16, 14, 12, '#f2e080'); r(56, 18, 10, 8, '#2f6b52'); for (let q = 120; q < w; q += 84) { r(q, 6, 60, 32, '#e8e4d8'); r(q + 2, 8, 56, 28, '#5f93b8'); for (let i = 8; i < 20; i += 3) r(q + 2, i, 56, 2, '#e4dcc8'); r(q + 29, 6, 2, 32, '#e8e4d8'); } } else for (let i = 0; i < w / 34; i++) { r(10 + i * 34, 6, 20, 26, '#fffaf0'); r(13 + i * 34, 10, 14, 2, '#8a94a4'); r(13 + i * 34, 16, 10, 2, '#8a94a4'); r(20 + i * 34, 23, 6, 6, '#d9302e'); } r(0, 70, w, 50, boss ? '#7a4a6a' : '#dcd6c8'); for (let i = 0; i < 90; i++) r(Art.hash(i, 1) * w, 71 + Art.hash(i, 2) * 48, 2, 1, boss ? '#8a5a7a' : ['#b0a898', '#f4f0e6', '#c8987c'][i % 3]); }
      const p = out ? ['#7ab054', '#c4e498'] : boss ? ['#4a2c48', '#a87898'] : ['#b0a898', '#f0ece0']; el(FX(), 82, 40, 9, p[0]); el(FX(), 80, 38, 7.5, p[1]); el(HX(), 118, 50, 11, p[0]); el(HX(), 116, 47, 9, p[1]);
    }, null);
  }
  function draw(t) {
    raf = requestAnimationFrame(draw); if (!st) return; const s = st, f = s.fx, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); if (f.shake > 0 && !calm) { f.shake -= .5; g.translate(Math.round(Math.sin(t / 18) * f.shake), 0); g.drawImage(bg, 0, 0); }
    const m = Art.mon(s.foe.m), k = 2, bob = calm ? 0 : Math.round(Math.sin(t / 320) * 1.5);
    if (s.foeAlpha > 0 && !(f.foeHit > 0 && Math.floor(t / 60) % 2)) { g.globalAlpha = s.foeAlpha; const y = FY() - m.height * k + bob + (1 - s.foeAlpha) * 40; g.drawImage(m, Math.round(FX() - m.width * k / 2 + f.foeX), Math.round(y), m.width * k, m.height * k); g.globalAlpha = 1; }
    const p = Art.char(s.S.hero, 'up', f.heroX > 4 ? 1 : 0, s.S.hat); if (!(f.meHit > 0 && Math.floor(t / 60) % 2)) g.drawImage(p, Math.round(HX() - 25 + f.heroX), Math.round(H - 2 - 72 - bob * .6), 50, 72);
    f.foeHit--; f.meHit--;
    s.parts = s.parts.filter(q => q.life-- > 0); for (const q of s.parts) { q.x += q.vx; q.y += q.vy; q.vy += q.g; g.fillStyle = q.c; g.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s); }
  }
  const burst = (x, y, cols, n = 22) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 1 + Math.random() * 2; st.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: .1, life: 24 + R(0, 14), c: pick(cols), s: R(2, 4) }); } };
  async function tween(key, to, ms) { const f = st.fx, from = f[key], t0 = performance.now(); return new Promise(r => { const go = () => { if (!st) return r(); const k = Math.min(1, (performance.now() - t0) / ms); f[key] = from + (to - from) * k; k < 1 ? requestAnimationFrame(go) : r(); }; go(); }); }
  function floatNum(who, txt, cls = '') { const e = h('div', `fnum ${who} ${cls}`, txt); $('#scene').append(e); setTimeout(() => e.remove(), 1100); }
  function bars() {
    const s = st, set = (el, name, lvl, hp, max) => { el.innerHTML = `<b>${name}</b><span>${lvl}</span><div class="bar"><i style="width:${Math.max(0, hp / max * 100)}%" class="${hp / max < .25 ? 'low' : hp / max < .5 ? 'mid' : ''}"></i></div><small dir="ltr">${Math.max(0, hp)} / ${max}</small>`; };
    set($('#hpFoe'), s.foe.name, s.foe.boss ? 'בוס' : '', s.fhp, s.fmax); set($('#hpMe'), SCRIPT.hero, 'רמה ' + s.S.lvl, s.S.hp, Save.maxHp(s.S));
  }
  const panel = (...els) => { const p = $('#bpanel'); p.replaceChildren(...els); p.scrollTop = 0; };
  const msg = async (t, ms = 1100) => { panel(h('p', 'bmsg', t)); await wait(ms); };

  function menu() {
    return new Promise(res => {
      const s = st, d = h('div', 'bmenu'); d.append(h('p', 'bask', s.streak >= 2 ? `רצף של ${s.streak}! הפגיעה הבאה חזקה יותר` : 'מה עושים?'));
      const gr = h('div', 'grid2'), items = ['snack', 'choco', 'icepop'].reduce((n, k) => n + s.S.items[k], 0);
      gr.append(btn('<b>התקפה</b><small>תרגיל רגיל</small>', () => res('hit'), 'red'), btn('<b>מכת על</b><small>תרגיל אתגר, פגיעה כפולה</small>', () => res('strong'), 'gold'), btn(`<b>תיק</b><small>${items ? items + ' חטיפים' : 'ריק'}</small>`, () => items ? bag(res) : UI.toast('אין חטיפים בתיק. אפשר לקנות במכולת'), 'blue'), btn('<b>בריחה</b><small>חוזרים אחר כך</small>', () => res('run'), 'alt'));
      d.append(gr); panel(d); gr.firstChild.focus({ preventScroll: true });
    });
  }
  function bag(res) {
    const d = h('div', 'bmenu'); d.append(h('p', 'bask', 'מה אוכלים?')); const gr = h('div', 'grid2');
    for (const k of ['snack', 'choco', 'icepop']) if (st.S.items[k]) { const b = btn(`<b>${SCRIPT.items[k].name} × ${st.S.items[k]}</b><small>${SCRIPT.items[k].desc}</small>`, () => res('item:' + k), 'blue'); b.prepend(icon(k)); gr.append(b); }
    gr.append(btn('<b>חזרה</b>', () => menu().then(res), 'alt')); d.append(gr); panel(d);
  }

  /* מציג שאלה ומחזיר true / false לכל ניסיון */
  function askView(q) {
    let val = '', hintN = 0, resolve, locked = false; const d = h('div', 'q'), L = h('div', 'qtext'), A = h('div', 'qans');
    L.append(h('div', 'qtop', `<span class="tag">${MathQ.TOPICS[q.topic].name}${q.hard ? ' · אתגר' : ''}</span>`)); L.append(h('p', 'prompt', q.prompt)); if (q.visual) L.append(h('div', 'visual', q.visual));
    const hints = h('div', 'hints'), hb = btn('עזרה', () => hint(), 'help'); L.firstChild.append(hb); L.append(hints);
    const hint = () => { if (hintN < 3) hints.append(h('p', '', `<b>${hintN + 1}.</b> ${q.hints[hintN++]}`)); if (hintN === 3) hb.disabled = true; hints.lastChild?.scrollIntoView({ block: 'nearest' }); };
    let disp, buttons = [];
    const show = () => { disp.innerHTML = q.time ? (val.length > 2 ? val.slice(0, -2) + ':' + val.slice(-2) : val || '<i>_:__</i>') : val || '<i>?</i>'; };
    const give = v => { if (locked) return; locked = true; resolve({ ok: MathQ.isRight(q, v), v }); };
    const key = k => { if (locked) return; if (k === 'del') val = val.slice(0, -1); else if (k === 'ok') { if (val) give(+val); return; } else if (val.length < 4) val = (val === '0' ? '' : val) + k; Sound.play('tap'); show(); };
    if (q.type === 'num') {
      disp = h('output', 'disp'); disp.dir = 'ltr'; A.append(disp); if (q.time) A.append(h('p', 'tip', 'מקלידים שעה ודקות ברצף, למשל 735')); const pad = h('div', 'pad'); pad.dir = 'ltr';
      for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok']) { const b = h('button', 'btn ' + (k === 'ok' ? 'red' : k === 'del' ? 'alt' : 'num'), k === 'ok' ? '✓' : k === 'del' ? '⌫' : k); b.type = 'button'; b.setAttribute('aria-label', k === 'ok' ? 'אישור' : k === 'del' ? 'מחיקה' : k); b.onclick = () => key(k); pad.append(b); } A.append(pad); show();
    } else {
      const c = h('div', 'choices' + (q.c1 ? ' c1' : q.choices.length === 3 ? ' c3' : '')); q.choices.forEach(o => { const b = btn(o.label, () => give(o.value), 'num'); b.dataset.v = o.value; buttons.push(b); c.append(b); }); A.append(c);
    }
    d.append(L, A); panel(d);
    st.key = e => { if (q.type === 'num') { if (/^[0-9]$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('del'); else if (e.key === 'Enter') { key('ok'); e.preventDefault(); } } else { const b = buttons[+e.key - 1]; if (b && !b.disabled) b.click(); } };
    return {
      next: () => new Promise(r => { locked = false; resolve = r; }), hint,
      wrong(v) { if (q.type === 'num') { disp.classList.remove('bad'); void disp.offsetWidth; disp.classList.add('bad'); val = ''; setTimeout(() => { disp.classList.remove('bad'); show(); }, 600); } else { const b = buttons.find(b => b.dataset.v === String(v)); b.disabled = true; b.classList.add('wrong'); } },
      right(v) { if (q.type === 'num') disp.classList.add('good'); else buttons.find(b => b.dataset.v === String(v)).classList.add('right'); hb.disabled = true; }
    };
  }
  const explain = q => new Promise(r => { const d = h('div', 'explain'); d.append(h('p', 'prompt', q.prompt)); if (q.visual) d.append(h('div', 'visual', q.visual)); d.append(h('p', 'ans', `התשובה: <b>${MathQ.answerText(q)}</b>`), h('p', '', 'ככה פותרים: ' + q.explain)); const b = btn('הבנתי, ממשיכים', () => r()); d.append(b); panel(d); b.focus({ preventScroll: true }); });

  async function heroHits(strong) {
    const s = st; let dmg = R(9, 11) + s.S.lvl - 1; if (strong) dmg *= 2; const crit = s.streak >= 3; if (crit) dmg += 5;
    await tween('heroX', 34, 130); Sound.play('hit'); s.fhp -= dmg; s.fx.foeHit = 26; s.fx.shake = strong ? 7 : 4; burst(FX(), FY() - 34, strong ? ['#f2c230', '#fff', '#d9502e'] : ['#fff', '#ffe07a']); floatNum('foe', dmg, crit || strong ? 'crit' : ''); bars(); await tween('heroX', 0, 180);
  }
  async function foeHits(half) {
    const s = st; let dmg = R(s.foe.atk - 1, s.foe.atk + 1); if (half) dmg = Math.ceil(dmg / 2);
    await tween('foeX', -40, 150); Sound.play('bad'); s.S.hp = Math.max(0, s.S.hp - dmg); s.fx.meHit = 26; s.fx.shake = 5; burst(HX(), H - 40, ['#d9302e', '#fff'], 12); floatNum('me', dmg); bars(); await tween('foeX', 0, 200);
  }
  async function turn(strong) {
    const s = st; if (!s.tq?.length) s.tq = MathQ.shuffle(s.foe.topics); const topic = s.tq.pop(), q = MathQ.make(topic, strong), stat = s.S.stats[topic] ||= { n: 0, ok: 0 }, v = askView(q), two = q.choices?.length === 2; s.q = q;
    stat.n++; let a = await v.next();
    if (a.ok) { stat.ok++; s.streak++; v.right(a.v); Sound.play('ok'); await wait(350); await heroHits(strong); await wait(250); if (s.fhp > 0) await msg(pick(SCRIPT.praise), 700); return; }
    s.streak = 0; v.wrong(a.v); await foeHits(); if (s.S.hp <= 0) return explain(q);
    if (!two) { v.hint(); a = await v.next(); if (a.ok) { v.right(a.v); Sound.play('ok'); await wait(350); await heroHits(false); await wait(250); if (s.fhp > 0) await msg('תיקנתם את הטעות. כל הכבוד!', 900); return; } v.wrong(a.v); await foeHits(true); }
    s.key = null; await wait(300); await explain(q);
  }
  /* מחזיר 'win' | 'lose' | 'run' */
  async function start(S, id, out) {
    const foe = SCRIPT.foes[id]; st = { S, foe, out, fhp: 0, fmax: 0, streak: 0, parts: [], foeAlpha: 1, fx: { shake: 0, foeX: 70, heroX: -60, foeHit: 0, meHit: 0 } };
    st.fmax = st.fhp = foe.hp + (S.lvl - 1) * (foe.boss ? 6 : 4); $('#battle').hidden = false; fit(); bars(); panel(); cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); Sound.play('battle'); Sound.music(foe.boss ? 'boss' : 'battle');
    tween('foeX', 0, 500); await tween('heroX', 0, 500); await msg(foe.say, 1700); let r;
    while (!r) {
      const c = await menu();
      if (c === 'run') { if (foe.boss) await msg('יוצאים להתארגן. המבחן מחכה!'); else await msg('ברחתם בשלום!'); r = 'run'; }
      else if (c.startsWith('item:')) { const k = c.slice(5); S.items[k]--; const up = Math.min(SCRIPT.items[k].heal, Save.maxHp(S) - S.hp); S.hp += up; Sound.play('heal'); burst(HX(), H - 40, ['#5fae57', '#fff']); floatNum('me', '+' + up, 'heal'); bars(); await msg(`${SCRIPT.items[k].name}! הכוח עלה.`); }
      else await turn(c === 'strong');
      st.key = null; if (st.fhp <= 0) r = 'win'; else if (S.hp <= 0) r = 'lose';
    }
    if (r === 'win') await reward(id); if (r === 'lose') { Sound.play('lose'); for (const t of SCRIPT.faint) await msg(t, 1900); }
    $('#battle').hidden = true; cancelAnimationFrame(raf); st = null; return r;
  }
  async function reward(id) {
    const s = st, S = s.S, f = s.foe; burst(FX(), FY() - 34, ['#f2c230', '#fff', '#5fb8e0', '#e0578a'], 50); for (let i = 10; i >= 0; i--) { s.foeAlpha = i / 10; await wait(40); }
    Sound.play('win'); const coins = f.boss ? 50 : f.sticker ? 12 : R(5, 8), xp = f.boss ? 40 : f.sticker ? 14 : 8, first = f.sticker && !S.stickers[f.sticker]; S.coins += coins; S.xp += xp; let up = 0; while (S.xp >= S.lvl * 20) { S.xp -= S.lvl * 20; S.lvl++; up = 1; } if (up) S.hp = Save.maxHp(S); if (first) S.stickers[f.sticker] = 1; bars();
    await new Promise(r => { const d = h('div', 'explain win1'); d.append(h('h3', '', 'ניצחתם!')); const c = h('p', 'gain'); c.append(icon('coin'), h('span', '', `${coins} מטבעות, ${xp} נקודות ניסיון`)); d.append(c); if (up) d.append(h('p', 'big', `עליתם לרמה ${S.lvl}! הכוח גדל והתמלא.`)); if (first) { const p = h('p', 'gain big'); p.append(spriteEl(Art.mon(f.m), 1.6), h('span', '', `מדבקה חדשה: ${MathQ.TOPICS[f.sticker].name}`)); d.append(p); } const b = btn('ממשיכים', () => r()); d.append(b); panel(d); b.focus({ preventScroll: true }); });
  }
  addEventListener('keydown', e => { if (st?.key && $('#modal').hidden && !(e.key === 'Enter' && document.activeElement?.classList.contains('help'))) st.key(e); });
  addEventListener('resize', () => st && fit());
  return { start, get state() { return st; } };
})();
