/* קרב תורות: בוחרים פעולה, פותרים תרגיל. נכון = פוגעים ביצור, והוא מחטיא. טעות = היצור מתחמק ופוגע בנו. */
const Battle = (() => {
  const cv = $('#bcanvas'), g = cv.getContext('2d'); let W = 200, H = 120;
  /* הזירה מתאימה את עצמה לכל יחס מסך: תמיד לפחות 200×134 פיקסלים של משחק, ובזמן התקפה 152 לגובה */
  const flat = matchMedia('(orientation:landscape) and (max-height:560px)'); // טלפון לרוחב: הדמויות קרובות זו לזו באמצע
  const FX = () => Math.round(flat.matches ? W / 2 + 52 : W * .74), HX = () => Math.round(flat.matches ? W / 2 - 72 : W * .23), FY = () => H - 36;
  function fit() { const b = $('#scene').getBoundingClientRect(); if (b.height < 20) return; const k = Math.max(.5, Math.min(b.width / 200, b.height / ($('#battle').classList.contains('act') ? 152 : flat.matches && b.height > 150 ? 164 : 134))); W = Math.ceil(b.width / k); H = Math.ceil(b.height / k); cv.width = W; cv.height = H; if (st) { bg = backdrop(st.out, st.foe.boss); draw(performance.now()); } }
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
  function loop(t) { raf = requestAnimationFrame(loop); draw(t); }
  function draw(t) {
    if (!st || !bg) return; const s = st, f = s.fx, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); if (f.shake > 0 && !calm) { f.shake -= .5; g.translate(Math.round(Math.sin(t / 18) * f.shake), 0); g.drawImage(bg, 0, 0); }
    const m = s.sprite ? s.sprite(f.mood || 0) : Art.mon(s.foe.m), k = s.npc && !s.pal ? 3 : 2, bob = calm ? 0 : Math.round(Math.sin(t / 320) * 1.5), blink = n => n > 0 && !calm && Math.floor(t / 70) % 2;
    const drawFoe = () => { if (s.foeAlpha <= 0 || blink(f.foeHit)) return; g.globalAlpha = s.foeAlpha; g.save(); g.translate(Math.round(FX() + f.foeX), Math.round(FY() + bob + f.foeY + (1 - s.foeAlpha) * 40)); g.rotate(f.foeTilt); g.drawImage(m, -m.width * k / 2, -m.height * k, m.width * k, m.height * k); g.restore(); g.globalAlpha = 1; };
    const drawMe = () => { if (blink(f.meHit)) return; const p = Art.robot(f.pose, s.S.hat); g.save(); g.translate(Math.round(HX() + f.heroX), Math.round(H - 3 - bob * .6 + f.heroY)); g.rotate(f.heroTilt); g.drawImage(p, -p.width, -p.height * 2, p.width * 2, p.height * 2); g.restore(); };
    /* מי שמתקיף מצויר מלפנים */
    if (f.foeFront) { drawMe(); drawFoe(); } else { drawFoe(); drawMe(); }
    f.foeHit--; f.meHit--;
    s.parts = s.parts.filter(q => q.life-- > 0); for (const q of s.parts) { q.x += q.vx; q.y += q.vy; q.vy += q.g; g.fillStyle = q.c; g.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s); }
  }
  const burst = (x, y, cols, n = 22) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 1 + Math.random() * 2; st.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: .1, life: 24 + R(0, 14), c: pick(cols), s: R(2, 4) }); } };
  /* מזיז כמה ערכים יחד, למשל tween({ heroX: 40, heroY: -20 }, 200) */
  async function tween(to, ms) { const f = st.fx, from = { ...f }, t0 = performance.now(); return new Promise(r => { const go = () => { if (!st) return r(); const k = Math.min(1, (performance.now() - t0) / ms), e = k * (2 - k); for (const n in to) f[n] = from[n] + (to[n] - from[n]) * e; k < 1 ? requestAnimationFrame(go) : r(); }; go(); }); }
  /* קצב ההתקפות: קטן יותר = מהיר יותר. 1 = הקצב של גרסאות 0.5 עד 0.8 */
  const PACE = .65, beat = ms => wait(ms * PACE), move = (to, ms) => tween(to, ms * PACE);
  /* מיקום באחוזים מעל הראש של אחת הדמויות. up = כמה פיקסלים מעליו */
  function above(e, who, up) { const f = st.fx, foe = who === 'foe'; $('#scene').append(e); const half = e.offsetWidth * (+getComputedStyle(e).zoom || 1) / 2 / $('#scene').clientWidth * 100 + 1, x = (foe ? FX() + f.foeX : HX() + f.heroX) / W * 100, y = (foe ? FY() + f.foeY - (st.npc && !st.pal ? 98 : 74) : H + f.heroY - 94) - up; e.style.left = Math.max(half, Math.min(100 - half, x)) + '%'; e.style.top = Math.max(up > 12 ? 13 : 20, y / H * 100) + '%'; }
  function floatNum(who, txt, cls = '') { const e = h('div', `fnum ${cls}`, txt); e.dir = 'ltr'; above(e, who, 30); setTimeout(() => e.remove(), 1100); }
  function bars() {
    if (st.npc) return tally(); const s = st, set = (el, name, lvl, hp, max) => { el.innerHTML = `<b>${name}</b><span>${lvl}</span><div class="bar"><i style="width:${Math.max(0, hp / max * 100)}%" class="${hp / max < .25 ? 'low' : hp / max < .5 ? 'mid' : ''}"></i></div><small dir="ltr">${Math.max(0, hp)} / ${max}</small>`; };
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

  /* ---------- מהלך ההתקפה ----------
     נכון: רובוטי פוגע, היצור נפגע, ואז היצור מתקיף ומחטיא.
     טעות: רובוטי מתקיף, היצור מתחמק, ואז היצור פוגע ברובוטי. */
  /* הטקסט שלמטה: משפט קצר אחד בשני חלקים. החלק השני מופיע כשהיצור מתקיף, והמקום שלו שמור מראש כדי שהראשון לא יזוז */
  function tell(ok) {
    const n = st.foe.name, t = ok ? [`${SCRIPT.hero} פגע`, 'והתחמק מהמכה!'] : [`${n} ${vb('התחמק', 'התחמקה')}`, `${vb('ופגע', 'ופגעה')} ב${SCRIPT.hero}!`];
    const d = h('div', 'log ' + (ok ? 'ok' : 'no')), [a, b] = t.map(x => h('p', '', x)); d.setAttribute('aria-live', 'polite'); b.style.visibility = 'hidden'; d.append(a, b); panel(d); return () => { b.style.visibility = ''; b.classList.add('in'); };
  }
  /* תווית מעל דמות: "התחמק!", "פגיעה!" */
  function pop(who, txt, cls) { const e = h('div', 'pop ' + cls, txt); above(e, who, 6); setTimeout(() => e.remove(), 900); }
  const puff = (x, y) => burst(x, y, ['#fff', '#d8e0ec'], 8), foeMid = () => FY() - 34, vb = (m, f) => st.foe.f ? f : m;
  const reach = () => ({ heroX: FX() - HX() - 46, heroY: FY() - H + 6 }), pounce = () => ({ foeX: HX() - FX() + 44, foeY: H - FY() - 4 });
  async function heroAttack(hit, strong) {
    const s = st, f = s.fx; f.foeFront = 0; f.pose = 'ready'; await move({ heroX: -10, heroTilt: -.08 }, 260); f.pose = 'hit'; Sound.play('swing');
    if (hit) {
      let dmg = R(9, 11) + s.S.lvl - 1; if (strong) dmg *= 2; const crit = s.streak >= 3; if (crit) dmg += 5;
      await move({ ...reach(), heroTilt: .1 }, 210); Sound.play('hit'); s.fhp -= dmg; f.foeHit = 34; f.shake = strong ? 9 : 6; burst(FX() - 6, foeMid(), strong ? ['#f2c230', '#fff', '#d9502e'] : ['#fff', '#ffe07a'], 30); floatNum('foe', '−' + dmg, crit || strong ? 'crit' : ''); pop('foe', 'פגיעה!', 'hit'); bars();
      await move({ foeX: 22, foeTilt: .22 }, 130); await beat(300); f.pose = 'idle'; await Promise.all([move({ heroX: 0, heroY: 0, heroTilt: 0 }, 260), beat(160).then(() => move({ foeX: 0, foeTilt: 0 }, 300))]);
    } else {
      /* היצור קופץ הצידה רגע לפני המכה */
      const side = Math.min(34, W - FX() - 38); const go = move({ heroX: reach().heroX + 8, heroY: reach().heroY, heroTilt: .1 }, 240); await beat(90); Sound.play('dodge'); await Promise.all([go, move({ foeX: side, foeY: -42, foeTilt: .3 }, 190)]); puff(FX() - 10, FY() - 6); pop('foe', vb('התחמק!', 'התחמקה!'), 'miss'); await beat(620);
      f.pose = 'idle'; await Promise.all([move({ heroX: 0, heroY: 0, heroTilt: 0 }, 260), move({ foeX: 0, foeY: 0, foeTilt: 0 }, 260)]);
    }
  }
  async function foeAttack(hit, half) {
    const s = st, f = s.fx; await beat(240); f.foeFront = 1; await move({ foeX: 14, foeTilt: .14 }, 280); Sound.play('swing');
    if (hit) {
      let dmg = R(s.foe.atk - 1, s.foe.atk + 1); if (half) dmg = Math.ceil(dmg / 2);
      await move({ ...pounce(), foeTilt: -.14 }, 230); Sound.play('bad'); s.S.hp = Math.max(0, s.S.hp - dmg); f.pose = 'hurt'; f.meHit = 34; f.shake = 7; burst(HX() + 14, H - 40, ['#d9302e', '#fff', '#ffcb2e'], 24); floatNum('me', '−' + dmg); pop('me', 'אאוץ׳!', 'hit'); bars();
      await move({ heroX: -16, heroTilt: -.2 }, 130); await beat(420); await Promise.all([move({ foeX: 0, foeY: 0, foeTilt: 0 }, 280), move({ heroX: 0, heroTilt: 0 }, 320)]); await beat(250);
    } else {
      /* רובוטי קופץ אחורה, והיצור מפספס */
      const go = move({ ...pounce(), foeX: HX() - FX() + 26, foeTilt: -.2 }, 260); await beat(90); Sound.play('dodge'); f.pose = 'jump'; await Promise.all([go, move({ heroX: -4, heroY: -Math.min(58, Math.max(30, H - 100)), heroTilt: -.1 }, 200)]); puff(HX() + 6, H - 6); pop('me', vb('החטיא!', 'החטיאה!'), 'miss'); await beat(620);
      f.pose = 'idle'; await Promise.all([move({ foeX: 0, foeY: 0, foeTilt: 0 }, 280), move({ heroX: 0, heroY: 0, heroTilt: 0 }, 240)]);
    }
    f.foeFront = 0;
  }
  const act = on => { $('#battle').classList.toggle('act', on); fit(); };
  /* מהלך שלם אחרי תשובה */
  async function exchange(ok, strong, half) {
    const s = st; act(true); const more = tell(ok); await beat(250); await heroAttack(ok, strong);
    if (s.fhp > 0) { more(); await foeAttack(!ok, half); } await beat(450); act(false);
  }
  const explain = q => new Promise(r => { const x = Ask.solution(q, r); panel(x.el); x.shown(); x.btn.focus({ preventScroll: true }); });
  async function turn(strong) {
    const s = st; if (!s.tq?.length) s.tq = MathQ.shuffle(s.foe.topics); const topic = s.tq.pop(), q = MathQ.make(topic, strong), stat = s.S.stats[topic] ||= { n: 0, ok: 0 }, v = Ask.view(q), two = q.choices?.length === 2; s.q = q;
    const ask = () => { panel(v.el); fit(); v.shown(); s.key = v.key; s.view = v; return v.next(); }; stat.n++;
    let a = await ask(); s.key = s.view = null;
    if (a.ok) { stat.ok++; s.streak++; v.right(a.v); Sound.play('ok'); await beat(550); return exchange(true, strong, false); }
    s.streak = 0; v.wrong(a.v); Sound.play('no'); await beat(700); await exchange(false, false, false); if (s.S.hp <= 0) return explain(q);
    if (!two) {
      v.clear(); v.hint(); a = await ask(); s.key = s.view = null;
      if (a.ok) { v.right(a.v); Sound.play('ok'); await beat(550); return exchange(true, false, false); }
      v.wrong(a.v); Sound.play('no'); await beat(700); await exchange(false, false, true);
    }
    await explain(q);
  }
  /* ---------- תרגול עם אנשי העיירה ----------
     אותו מסך כמו בקרב, בלי קרב: מצליחים והם שמחים, טועים והם מעודדים. הטקסטים ב-SCRIPT.practice */
  const GIFT = 5, FUN = 5;
  function tally() {
    const S = st.S; $('#hpFoe').innerHTML = st.pal ? `<b>${st.npc.name}</b><span></span><div class="bar"><i style="width:${st.fun / FUN * 100}%"></i></div><small>מד צחוק</small>` : `<b>${st.npc.name}</b><span></span><div class="bar"><i style="width:${S.prac / GIFT * 100}%"></i></div><small>${S.prac} מתוך ${GIFT} עד המתנה</small>`;
    $('#hpMe').innerHTML = `<b>${SCRIPT.hero}</b><span>רמה ${S.lvl}</span><div class="bar"><i style="width:${Math.min(100, S.xp / (S.lvl * 20) * 100)}%"></i></div><small class="cash"></small>`; $('#hpMe .cash').append(icon('coin', 18), `${S.coins} מטבעות`);
  }
  const speak = (t, cls) => { const d = h('div', 'log talk ' + cls); d.setAttribute('aria-live', 'polite'); d.append(h('small', '', st.npc.name), h('p', '', t)); panel(d); };
  /* שורה אחרת בכל פעם, עד שכולן נאמרו */
  const line = k => { const b = st.bag[k]; if (!b?.length) st.bag[k] = MathQ.shuffle([...(st.npc[k] || []), ...SCRIPT.practice[k]]); return st.bag[k].pop(); };
  async function cheer(coins, xp, big) {
    if (st.pal) return tickle(coins, xp, big); const s = st, f = s.fx; act(true); speak(line('yes'), 'ok'); f.mood = 3; f.pose = 'jump'; Sound.play('coin'); const up = earn(coins, xp); s.S.prac++; bars(); floatNum('me', '+' + coins, 'gold'); pop('foe', 'יש!', 'miss'); burst(FX(), FY() - 50, ['#f2c230', '#e0578a', '#fff', '#5fb8e0'], 34);
    for (let i = 0; i < 2; i++) { await Promise.all([move({ foeY: -20 }, 200), move({ heroY: -16 }, 200)]); await Promise.all([move({ foeY: 0 }, 200), move({ heroY: 0 }, 200)]); }
    f.pose = 'idle'; await beat(900); f.mood = 0; act(false); if (up) { Sound.play('win'); await msg(`עליתם לרמה ${s.S.lvl}!`, 1500); }
  }
  async function comfort(again) {
    if (st.pal) return tickled(again); const s = st, f = s.fx; act(true); speak(line('no') + (again ? ' ' + SCRIPT.practice.again : ''), 'kind'); f.mood = 4; burst(FX(), FY() - 60, ['#e0578a', '#ffb0c8'], 10);
    await move({ foeX: -10 }, 300); await beat(again ? 2300 : 1900); await move({ foeX: 0 }, 300); f.mood = 0; act(false);
  }
  async function drill(strong) {
    const s = st; if (!s.tq?.length) s.tq = MathQ.shuffle(s.npc.topics); const topic = s.tq.pop(), q = MathQ.make(topic, strong), stat = s.S.stats[topic] ||= { n: 0, ok: 0 }, v = Ask.view(q); s.q = q; stat.n++;
    const ask = async () => { panel(v.el); fit(); v.shown(); s.key = v.key; s.view = v; const a = await v.next(); s.key = s.view = null; if (a.ok) { v.right(a.v); Sound.play('ok'); await beat(550); } else { v.wrong(a.v); await beat(700); } return a.ok; };
    if (await ask()) { stat.ok++; return cheer(strong ? 6 : 3, strong ? 4 : 2, strong); }
    if (q.choices?.length === 2) { await comfort(false); return explain(q); }
    await comfort(true); v.clear(); v.hint(); if (await ask()) return cheer(2, 1); await comfort(false); await explain(q);
  }
  /* ---------- קרב שמח ----------
     קרב דגדוגים עם יצור שכבר חבר, אחרי הסיום: תשובה נכונה מדגדגת אותו, טעות והוא מדגדג את רובוטי. אף אחד לא מאבד כוח */
  async function tickle(coins, xp, big) {
    const s = st, f = s.fx; act(true); speak(line('yes'), 'ok'); f.foeFront = 0; f.pose = 'ready'; await move({ heroX: -10, heroTilt: -.08 }, 240); f.pose = 'hit'; Sound.play('swing'); await move({ ...reach(), heroTilt: .06 }, 240);
    f.mood = 3; Sound.play('coin'); s.fun = Math.min(FUN, s.fun + (big ? 2 : 1)); const up = earn(coins, xp); bars(); floatNum('me', '+' + coins, 'gold'); pop('foe', big ? 'חה חה חה!' : 'חי חי!', 'miss');
    for (let i = 0; i < (big ? 6 : 4); i++) { burst(FX(), foeMid(), ['#ffe07a', '#ff9ec0', '#fff'], 6); await move({ foeTilt: i % 2 ? -.16 : .16, foeY: i % 2 ? 0 : -8, heroX: reach().heroX + (i % 2 ? 4 : -2) }, 170); }
    f.pose = 'jump'; await Promise.all([move({ heroX: 0, heroY: 0, heroTilt: 0 }, 280), move({ foeTilt: 0, foeY: 0 }, 280)]); f.pose = 'idle'; await beat(600); f.mood = 0; act(false); if (up) { Sound.play('win'); await msg(`עליתם לרמה ${s.S.lvl}!`, 1500); }
  }
  async function tickled(again) {
    const s = st, f = s.fx; act(true); speak(line('no') + (again ? ' ' + SCRIPT.practice.again : ''), 'kind'); await beat(350); f.foeFront = 1; Sound.play('swing'); await move({ ...pounce(), foeX: HX() - FX() + 50 }, 320); f.pose = 'jump'; pop('me', 'היי, זה מדגדג!', 'miss');
    for (let i = 0; i < 4; i++) { burst(HX() + 16, H - 40, ['#ffe07a', '#ff9ec0', '#fff'], 5); await move({ heroTilt: i % 2 ? -.12 : .12, foeTilt: i % 2 ? .1 : -.1 }, 170); }
    await Promise.all([move({ foeX: 0, foeY: 0, foeTilt: 0 }, 300), move({ heroTilt: 0 }, 200)]); f.pose = 'idle'; f.foeFront = 0; await beat(again ? 1100 : 800); act(false);
  }
  async function happy(S, id, out) {
    const foe = SCRIPT.foes[id], n = { ...foe.pal, topics: foe.topics }; st = { S, npc: n, foe: n, pal: 1, fun: 0, sprite: f => Art.mon(foe.m, f === 3 ? 2 : 1), bag: {}, out, streak: 0, parts: [], foeAlpha: 1, fx: { shake: 0, foeX: 70, foeY: 0, foeTilt: 0, heroX: -60, heroY: 0, heroTilt: 0, foeHit: 0, meHit: 0, foeFront: 0, pose: 'idle', mood: 0 } };
    $('#battle').hidden = false; fit(); bars(); panel(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); Sound.play('battle'); await tween({ foeX: 0, heroX: 0 }, 500); await msg('קרב דגדוגים! מי יצחק ראשון?', 1700);
    while (st.fun < FUN) {
      const c = await new Promise(r => { const d = h('div', 'bmenu'), gr = h('div', 'grid2'); gr.append(btn('<b>דגדוג</b><small>תרגיל רגיל, 3 מטבעות</small>', () => r('hit'), 'red'), btn('<b>דגדוג ענק</b><small>תרגיל אתגר, 6 מטבעות</small>', () => r('strong'), 'gold'), btn('<b>מספיק להיום</b><small>חוזרים לטייל</small>', () => r(''), 'alt wide')); d.append(h('p', 'bask', 'מה עושים?'), gr); panel(d); gr.firstChild.focus({ preventScroll: true }); });
      if (!c) { speak(SCRIPT.practice.bye, 'ok'); await wait(1300); break; } await drill(c === 'strong');
    }
    if (st.fun >= FUN) {
      const f = st.fx; f.mood = 3; f.pose = 'jump'; S.play = 1; earn(10, 0); bars(); Sound.play('win'); burst(FX(), FY() - 40, ['#f2c230', '#fff', '#5fb8e0', '#e0578a'], 60); let on = true; (async () => { while (on && st) { await tween({ foeTilt: .3, foeY: -10, heroY: -12 }, 180); if (!on || !st) break; await tween({ foeTilt: -.3, foeY: 0, heroY: 0 }, 180); } })();
      await new Promise(r => { const d = h('div', 'explain win1'), c = h('p', 'gain'), b = btn('ממשיכים', () => r()); c.append(icon('coin'), h('span', '', 'קיבלתם עוד 10 מטבעות')); d.append(h('h3', '', 'ניצחתם בצחוק!'), h('p', '', n.gift), c, b); panel(d); b.focus({ preventScroll: true }); }); on = false;
    }
    $('#battle').hidden = true; cancelAnimationFrame(raf); st = null;
  }
  async function gift() {
    const s = st; s.S.prac = 0; s.S.play = 1; earn(10, 0); bars(); s.fx.mood = 3; Sound.play('win'); burst(FX(), FY() - 40, ['#f2c230', '#fff', '#5fb8e0', '#e0578a'], 50);
    await new Promise(r => { const d = h('div', 'explain win1'), c = h('p', 'gain'), b = btn('ממשיכים', () => r()); c.append(icon('coin'), h('span', '', 'קיבלתם עוד 10 מטבעות')); d.append(h('h3', '', 'חמישה תרגילים!'), h('p', '', s.npc.gift), c, b); panel(d); b.focus({ preventScroll: true }); }); s.fx.mood = 0;
  }
  async function practice(S, id, look, out) {
    const n = SCRIPT.npc[id], K = SCRIPT.practice; st = { S, npc: n, foe: n, sprite: f => Art.char(look, 'down', f), bag: {}, out, streak: 0, parts: [], foeAlpha: 1, fx: { shake: 0, foeX: 70, foeY: 0, foeTilt: 0, heroX: -60, heroY: 0, heroTilt: 0, foeHit: 0, meHit: 0, foeFront: 0, pose: 'idle', mood: 0 } };
    $('#battle').hidden = false; fit(); bars(); panel(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); await tween({ foeX: 0, heroX: 0 }, 500);
    for (;;) {
      const c = await new Promise(r => { const d = h('div', 'bmenu'), gr = h('div', 'grid2'); gr.append(btn('<b>תרגיל</b><small>3 מטבעות</small>', () => r('hit'), 'red'), btn('<b>תרגיל אתגר</b><small>6 מטבעות</small>', () => r('strong'), 'gold'), btn('<b>מספיק להיום</b><small>חוזרים לטייל</small>', () => r(''), 'alt wide')); d.append(h('p', 'bask', K.ask), gr); panel(d); gr.firstChild.focus({ preventScroll: true }); });
      if (!c) break; await drill(c === 'strong'); if (S.prac >= GIFT) await gift();
    }
    st.fx.mood = 4; speak(K.bye, 'ok'); await wait(1300); $('#battle').hidden = true; cancelAnimationFrame(raf); st = null;
  }
  /* מטבעות וניסיון. מחזיר אם עלינו רמה */
  function earn(coins, xp) { const S = st.S; let up = false; S.coins += coins; S.xp += xp; while (S.xp >= S.lvl * 20) { S.xp -= S.lvl * 20; S.lvl++; up = true; } if (up) S.hp = Save.maxHp(S); return up; }
  /* מחזיר 'win' | 'lose' | 'run' */
  async function start(S, id, out) {
    const foe = SCRIPT.foes[id]; st = { S, foe, out, fhp: 0, fmax: 0, streak: 0, parts: [], foeAlpha: 1, fx: { shake: 0, foeX: 70, foeY: 0, foeTilt: 0, heroX: -60, heroY: 0, heroTilt: 0, foeHit: 0, meHit: 0, foeFront: 0, pose: 'idle' } };
    st.fmax = st.fhp = foe.hp + (S.lvl - 1) * (foe.boss ? 6 : 4); $('#battle').hidden = false; fit(); bars(); panel(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); Sound.play('battle'); Sound.music(foe.boss ? 'boss' : 'battle');
    await tween({ foeX: 0, heroX: 0 }, 500); await msg(foe.say, 1700); let r;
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
    Sound.play('win'); const coins = f.boss ? 50 : f.sticker ? 12 : R(5, 8), xp = f.boss ? 40 : f.sticker ? 14 : 8, first = f.sticker && !S.stickers[f.sticker]; up = earn(coins, xp); if (first) S.stickers[f.sticker] = 1; bars();
    await new Promise(r => { const d = h('div', 'explain win1'); d.append(h('h3', '', 'ניצחתם!')); const c = h('p', 'gain'); c.append(icon('coin'), h('span', '', `${coins} מטבעות, ${xp} נקודות ניסיון`)); d.append(c); if (up) d.append(h('p', 'big', `עליתם לרמה ${S.lvl}! הכוח גדל והתמלא.`)); if (first) { const p = h('p', 'gain big'); p.append(spriteEl(Art.mon(f.m), 1.6), h('span', '', `מדבקה חדשה: ${MathQ.TOPICS[f.sticker].name}`)); d.append(p); } const b = btn('ממשיכים', () => r()); d.append(b); panel(d); b.focus({ preventScroll: true }); });
  }
  addEventListener('keydown', e => { if (st?.key && $('#modal').hidden && !(e.key === 'Enter' && document.activeElement?.classList.contains('help'))) st.key(e); });
  new ResizeObserver(() => { if (st && $('#scene').clientHeight) fit(); }).observe($('#scene'));
  return { start, practice, happy, get state() { return st; } };
})();
