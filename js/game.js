/* העולם: מפה, תנועה, שיחות, תפריט ושמירה */
const Game = (() => {
  const cv = $('#world'), g = cv.getContext('2d'); let S, map, P, floor, scale = 3, VW, VH, last = 0, busy = false, grace = 0, saveT = 0, cam = { x: 0, y: 0 }, time = 0;
  const keys = new Set(), pad = { x: 0, y: 0 };
  /* טקסטים גדולים יותר במסך מחשב או טלוויזיה: ‎--z מגדיל את חלונות הממשק (סוף style.css). .75 = כמה מהמקום הפנוי מנצלים.
     דפדפן שמודד zoom אחרת נשאר בגודל הרגיל, כדי שהגרירה בשעון ובזוויות תישאר מדויקת */
  const zooms = (() => { const e = h('div'); e.style.cssText = 'position:absolute;width:10px;height:1px;zoom:2'; document.body.append(e); const ok = Math.round(e.getBoundingClientRect().width) === 20; e.remove(); return ok; })();
  function textSize() { const w = innerWidth, H = innerHeight, big = zooms && w >= 960 && H >= 600 && (w >= 1600 || !matchMedia('(pointer: coarse)').matches), z = big ? Math.min(3.2, 1 + (Math.min(w / 960, H / 560) - 1) * .75) : 1; document.documentElement.style.setProperty('--z', z.toFixed(3)); document.documentElement.classList.toggle('big', z > 1); }
  function resize() { textSize();  const d = Math.min(3, devicePixelRatio || 1), w = innerWidth * d, H = innerHeight * d; const low = w > H && innerHeight <= 560; /* טלפון לרוחב: קצת יותר קרוב */ scale = Math.max(2, Math.round(Math.min(w / 11.5, H / (low ? 12.2 : 14.5)) / 16)); cv.width = w; cv.height = H; VW = Math.ceil(w / scale); VH = Math.ceil(H / scale); }
  const need = () => 7 - Object.keys(S.stickers).length;
  const fill = t => t.replace('{n}', need());

  function loadMap(id, x, y, dir) {
    map = Maps.get(id, S); if (S.flags.won) S.hp = Save.maxHp(S); const c = document.createElement('canvas'); c.width = map.w * 16; c.height = map.h * 16; const f = c.getContext('2d');
    map.g.forEach((row, y) => row.forEach((n, x) => { f.setTransform(1, 0, 0, 1, x * 16, y * 16); Art.ground[n]((a, b, w, h, col) => { f.fillStyle = col; f.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); }, x, y); })); f.setTransform(1, 0, 0, 1, 0, 0);
    map.paint?.((a, b, w, h, col) => { f.fillStyle = col; f.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); });
    floor = c; map.objs.sort((a, b) => a.base - b.base); P = { x, y, dir: dir || 'down', step: 0, moving: false }; map.foes.forEach(e => Object.assign(e, { t: Math.random() * 6, dir: 1, vx: 0, vy: 0, wait: 0 })); map.npcs.forEach(n => map.solids.push([n.x - 6, n.y - 8, 12, 9]));
    S.map = id; S.x = x; S.y = y; grace = 1.6; Sound.music(map.music); hud(); if (hits(P.x, P.y)) rescue();
  }
  /* שמירה ישנה או ערוכה יכולה להציב אותנו בתוך קיר: חוזרים הביתה */
  function rescue() { if (map.id !== 'home' || P.x !== 104 || P.y !== 124) loadMap('home', 104, 124, 'down'); }
  const hits = (x, y) => map.solids.some(([a, b, w, h]) => x + 5 > a && x - 5 < a + w && y > b && y - 6 < b + h);

  function hud() {
    if (!S) return; $('#hud').hidden = false; const m = Save.maxHp(S); $('#hHp').style.width = S.hp / m * 100 + '%'; $('#hHpT').textContent = `${S.hp}/${m}`; $('#hCoin').textContent = S.coins; $('#hStar').textContent = `${7 - need()}/7`; $('#hPlace').textContent = map.name;
    $('#hGoal').textContent = S.flags.won ? SCRIPT.goal.end : !need() ? SCRIPT.goal.boss : ['town', 'home', 'shop'].includes(map.id) && need() === 7 ? SCRIPT.goal.start : SCRIPT.goal.hunt;
  }
  const save = () => { if (!S || !P) return; S.x = P.x; S.y = P.y; if (!Save.store(S) && !save.warned) { save.warned = 1; UI.toast('הדפדפן חוסם שמירה. אפשר לייצא קובץ מהתפריט'); } };
  const fade = async fn => { busy = true; $('#fade').classList.add('on'); await new Promise(r => setTimeout(r, 220)); fn(); $('#fade').classList.remove('on'); await new Promise(r => setTimeout(r, 160)); busy = false; };

  async function doExit(e) {
    if (e.lock === 'boss' && need() > 0 && !S.flags.won) { busy = true; P.y += 5; await UI.say('', fill(SCRIPT.acts.locked[0])); busy = false; return; }
    Sound.play('door'); await fade(() => loadMap(e.to, e.tx, e.ty, e.dir)); save();
  }
  async function fight(e) {
    busy = true; keys.clear(); pad.x = pad.y = 0; save(); const f = SCRIPT.foes[e.id]; Sound.music('battle'); $('#flash').classList.add('on'); await new Promise(r => setTimeout(r, 500)); $('#flash').classList.remove('on');
    const r = await Battle.start(S, e.id, map.out); grace = 2.5; e.x = e.hx; e.y = e.hy; Sound.music(map.music);
    if (r === 'win') { S.play = 1; if (!f.sticker || f.boss) { map.foes = map.foes.filter(x => x !== e); if (f.boss && !S.flags.won) { S.flags.won = 1; if (!S.hats.includes('hat_crown')) S.hats.push('hat_crown'); S.hat = 'hat_crown'; hud(); save(); await UI.lines(SCRIPT.ending); await party(); } } else { grace = 4; if (!need() && !S.flags.won) await UI.say('', 'יש לכם את כל שבע המדבקות! חדר המנהלת פתוח.'); } }
    if (r === 'lose') { S.hp = Save.maxHp(S); await fade(() => loadMap('nurse', 96, 132, 'up')); hud(); await tip('faint'); }
    hud(); save(); busy = false;
  }
  const party = () => Party.run({ S, fade, loadMap, home: () => loadMap('home', 104, 112, 'down'), shot: s => { shot = s; }, busy: v => { busy = v; } });
  const heal = () => { S.hp = Save.maxHp(S); Sound.play('heal'); hud(); };
  /* ניצחון על יצור = מיני-משחק אחד. התור נגמר כשהמשחק מתחיל, לא כשרק מציצים בהוראות */
  async function mini(id) { await Mini.play(S, id, () => { S.play = 0; save(); }); Sound.music(map.music); hud(); save(); }
  async function run(what) { if (what === 'heal') { heal(); UI.toast('הכוח מלא!'); } else if (what === 'shop') shop(); else await mini(what); }
  /* הרבי שר: בכל שיחה השיר הבא, עם מנגינת היפ הופ מתחילת השיחה ועד סופה */
  async function rap(n) {
    const K = SCRIPT.rap, song = K.songs[S.rap % K.songs.length], who = SCRIPT.npc[n.id].name; S.rap++; save();
    n.dance = true; Sound.music('rap', true); await UI.say(who, K.hello.replace('{name}', song.name));
    for (const t of song.lines) await UI.say(who, t); await UI.say(who, K.bye); n.dance = false; Sound.music(map.music);
  }
  /* הכביש בעיר: מי שיורד אליו לא במעבר החציה מקבל תזכורת, פעם אחת בכל חצייה */
  let warned = false;
  function road() {
    if (map.id !== 'town') { warned = false; return; } const x = Math.floor(P.x / 16), t = map.g[Math.floor((P.y - 3) / 16)]?.[x];
    if (t !== 'road' && t !== 'dash') { if (t !== 'zebra') warned = false; return; } if (warned) return;
    warned = true; busy = true; Sound.play('no'); UI.say('', SCRIPT.acts.road[0]).then(() => { busy = false; });
  }
  /* אחרי הסיום: כל מי שפוגשים מוכן לתרגל. מי שיש לו גם חנות, שיר או משחק, מציע גם אותם */
  async function practice(n) { keys.clear(); pad.x = pad.y = 0; save(); let p; await fade(() => { p = Battle.practice(S, n.id, n.look || n.id, map.out); }); busy = true; await p; hud(); save(); }
  /* יצור שכבר חבר: קרב שמח, בלי לאבד כוח */
  async function duel(e) {
    const p = SCRIPT.foes[e.id].pal; if (await UI.say(p.name, p.hi, ['קרב שמח', 'להתראות'])) return; pad.x = pad.y = 0; save(); Sound.music('happy'); $('#flash').classList.add('on'); await new Promise(r => setTimeout(r, 500)); $('#flash').classList.remove('on');
    await Battle.happy(S, e.id, map.out); Sound.music(map.music); hud(); save();
  }
  /* אחרי הסיום: מי שיש לו topics מציע לתרגל. במכולת רק קונים, הרבי רק שר, ואצל מארחי המשחקונים רק משחקים */
  async function chat(n) {
    const d = SCRIPT.npc[n.id]; if (await UI.say(d.name, d.won, ['לתרגל', 'להתראות']) === 0) await practice(n);
  }
  async function talk(n) {
    busy = true; keys.clear(); if (n.pal) n.dir = P.x > n.x ? 1 : -1; else if (n.look) { const dx = P.x - n.x, dy = P.y - n.y; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }
    if (n.pal) { await duel(n); busy = false; return; }
    if (S.flags.won && SCRIPT.npc[n.id].topics) { await chat(n); n.dir = n.home; busy = false; return; }
    if (SCRIPT.npc[n.id].do === 'rap') { await rap(n); n.dir = n.home; busy = false; return; }
    const d = SCRIPT.npc[n.id]; if (d.wait && !S.play) { await UI.say(d.name, S.flags.won ? SCRIPT.practice.wait : d.wait); n.dir = n.home; busy = false; return; }
    const L = (!need() && d.done) || d.lines;
    for (let i = 0; i < L.length; i++) { const lastLine = i === L.length - 1; if (lastLine && d.do && d.do !== 'shop') { if (await UI.say(d.name, fill(L[i]), ['כן', 'לא']) === 0) await run(d.do); } else await UI.say(d.name, fill(L[i])); }
    if (d.do === 'shop') shop(); n.dir = n.home; busy = false;
  }
  /* מה יקרה בלחיצה: מי שעומד מול רובוטי, אחר כך חפץ שמולו, ואז מי שממש לידו. גם הבועה וגם הכפתור נקבעים מכאן */
  function target() {
    const o = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[P.dir], x = P.x + o[0] * 14, y = P.y - 4 + o[1] * 14, all = [...map.npcs, ...map.foes.filter(e => e.pal)];
    const best = (f, r) => all.map(n => [n, f(n)]).filter(a => a[1] < r(a[0])).sort((a, b) => a[1] - b[1])[0]?.[0];
    const n = best(n => Math.hypot(n.x - x, n.y - 4 - y), n => n.pal ? 21 : 17); if (n) return { n }; const a = near(x, y); return a ? { a } : { n: best(n => Math.hypot(n.x - P.x, n.y - P.y), () => 26) };
  }
  const abtn = $('#abtn'); let word = '';
  function button() {
    const B = SCRIPT.button; let k = 'none';
    if (!$('#dialog').hidden) k = $('#dchoices').firstChild ? 'choose' : 'next';
    else if (!busy && !UI.open()) { const { n, a } = target(); if (n) k = n.pal ? 'pal' : 'talk'; else if (a) { k = SCRIPT.npc[a.do] || SCRIPT.turns[a.do] ? 'talk' : a.do === 'homebooks' ? (S.flags.won ? 'comic' : 'look') : a.do.replace(/^lesson:hall.*/, 'board').replace(/^(comic|lesson).*/, '$1'); if (!B[k]) k = 'look'; } }
    if (k !== word) { word = k; abtn.textContent = B[k]; abtn.classList.toggle('idle', k === 'none' || k === 'choose'); }
  }
  async function act() {
    if (busy || UI.open()) return; const { n, a } = target();
    if (n) { const dx = n.x - P.x, dy = n.y - P.y; P.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); return talk(n); }
    if (!a) return; if (SCRIPT.npc[a.do]) return talk({ id: a.do, x: P.x, y: P.y }); busy = true; if (a.do === 'hoops' || a.do === 'pits') { const who = Object.values(SCRIPT.npc).find(d => d.do === a.do); if (!S.play) await UI.say(who.name, S.flags.won ? SCRIPT.practice.wait : who.wait); else if (await UI.say('', a.do === 'hoops' ? 'לקלוע לסל?' : 'לשחק גוגואים?', ['כן', 'לא']) === 0) await mini(a.do); } else if (SCRIPT.turns[a.do]) { const t = SCRIPT.turns[a.do]; await UI.say(t.name, t.lines[turn(a.do, t.lines)]); } else if (a.do.startsWith('comic')) await Comics.open(+a.do.slice(5)); else if (a.do.startsWith('lesson:')) await Boards.open(a.do.slice(7)); else if (a.do === 'homebooks' && S.flags.won) await Comics.shelf(); else if (a.do === 'tv') { if (S.flags.won) await TV.open(); else for (const t of SCRIPT.tv.wait) await UI.say(SCRIPT.npc.grandma.name, t); } else if (a.do === 'pc') { if (await UI.say('', SCRIPT.computer.ask, ['כן', 'לא']) === 0) { save(); Sound.music(null); await Computer.open(); Sound.music(map.music); } } else { if (a.do === 'taps' || a.do === 'meds' || a.do === 'cooler') heal(); for (const t of SCRIPT.acts[a.do] || []) await (Array.isArray(t) ? UI.say(...t) : UI.say('', fill(t))); await tip(a.do); } busy = false;
  }
  /* הטיפ הבא של החפץ הזה */
  const seen = {}, turn = (k, l) => seen[k] = ((seen[k] ?? -1) + 1) % l.length; async function tip(k) { const l = SCRIPT.tips[k]; if (l) await UI.say(SCRIPT.tips.name, l[turn(k, l)]); }
  const near = (x, y) => map.acts.find(a => x > a.x - 3 && x < a.x + a.w + 3 && y > a.y - 4 && y < a.y + a.h + 4);

  function update(dt) {
    time += dt; if (busy || UI.open()) return; grace -= dt;
    let dx = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0) + pad.x, dy = (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0) + pad.y;
    P.moving = !!(dx || dy);
    if (P.moving) { const k = 88 * dt / Math.max(1, Math.hypot(dx, dy)); if (Math.abs(dx) > Math.abs(dy)) P.dir = dx > 0 ? 'right' : 'left'; else P.dir = dy > 0 ? 'down' : 'up'; if (!hits(P.x + dx * k, P.y)) P.x += dx * k; if (!hits(P.x, P.y + dy * k)) P.y += dy * k; P.step += dt; saveT += dt; if (saveT > 4) { saveT = 0; save(); } const e = map.exits.find(e => P.x > e.x && P.x < e.x + e.w && P.y > e.y && P.y < e.y + e.h); if (e) return doExit(e); road(); if (busy) return; }
    for (const e of map.foes) {
      e.t += dt; const d = Math.hypot(P.x - e.x, P.y - e.y), own = SCRIPT.foes[e.id].sticker && S.stickers[SCRIPT.foes[e.id].sticker];
      if (!e.pal && grace <= 0 && d < 15) return fight(e);
      let vx = 0, vy = 0; const go = (x, y, v) => { const l = Math.hypot(x - e.x, y - e.y) || 1; vx = (x - e.x) / l * v; vy = (y - e.y) / l * v; };
      /* רודפים אחרי רובוטי מרחק 60, ומוותרים רק במרחק 78, כדי לא להתלבט על הגבול */
      e.chase = !e.pal && grace <= 0 && !own && e.r > 10 && d < (e.chase ? 78 : 60);
      if (e.pal && d < 30) { e.to = null; e.wait = .5; if (Math.abs(P.x - e.x) > 4) e.dir = Math.sign(P.x - e.x); } /* חבר מחכה לנו במקום */
      else if (e.chase) { go(P.x, P.y, 30); e.to = null; }
      else if (e.to) { if (Math.hypot(e.to[0] - e.x, e.to[1] - e.y) < 1.5 || (e.left -= dt) < 0) { e.to = null; e.wait = .6 + Math.random() * 1.6; } else go(...e.to, 18); }
      /* טיול: בוחרים נקודה ליד הבית, הולכים עד אליה ונחים */
      else if ((e.wait -= dt) < 0) { const a = Math.random() * 6.28, q = e.r * (.3 + Math.random() * .7); e.to = [e.hx + Math.cos(a) * q, e.hy + Math.sin(a) * q]; e.left = 6; }
      const ok = (x, y) => !map.solids.some(([a, b, w, h]) => x + 11 > a && x - 11 < a + w && y > b && y - 8 < b + h), ox = e.x, oy = e.y; if (ok(e.x + vx * dt, e.y)) e.x += vx * dt; if (ok(e.x, e.y + vy * dt)) e.y += vy * dt;
      const moved = Math.hypot(e.x - ox, e.y - oy) / dt; if (e.to && (vx || vy) && moved < 6) { e.to = null; e.wait = .4 + Math.random(); } // נתקע בקיר: נחים ובוחרים נקודה אחרת
      /* פונים לצד השני רק כשבאמת הולכים אליו, ולא יותר מפעם בחצי שנייה */
      e.turn = (e.turn || 0) - dt; if (Math.abs(vx) > 6 && Math.sign(vx) !== e.dir && e.turn <= 0) { e.dir = Math.sign(vx); e.turn = .5; } e.mv = moved > 6;
    }
  }
  /* צילום מיוחד, כמו בחגיגה: המצלמה על x,y בהגדלה z, ועוד ציורים בין הדמויות (list) ומעל הכול (over) */
  let shot = null;
  function draw() { if (!shot) return paint(); const o = [scale, VW, VH]; scale *= shot.z; VW = Math.ceil(cv.width / scale); VH = Math.ceil(cv.height / scale); paint(); [scale, VW, VH] = o; }
  function paint() {
    if (!map) return; const at = shot || { x: P.x, y: P.y - 10 }, mw = map.w * 16, mh = map.h * 16; const cx = mw < VW ? (mw - VW) / 2 : Math.max(0, Math.min(mw - VW, at.x - VW / 2)), cy = mh < VH ? (mh - VH) / 2 : Math.max(0, Math.min(mh - VH, at.y - VH / 2)); cam = { x: Math.round(cx * scale) / scale, y: Math.round(cy * scale) / scale };
    g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#141c30'; g.fillRect(0, 0, cv.width, cv.height); g.setTransform(scale, 0, 0, scale, -cam.x * scale, -cam.y * scale); g.drawImage(floor, 0, 0);
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, vis = (x, y, w, h) => x < cam.x + VW && x + w > cam.x && y < cam.y + VH && y + h > cam.y;
    if (map.id === 'town') for (let y = 24; y < 32; y++) for (let x = 40; x < 54; x++) if (map.g[y][x] === 'water' && vis(x * 16, y * 16, 16, 16)) { const k = Math.floor(Art.hash(x, y) * 16 + time * 3) % 14; R(x * 16 + k, y * 16 + 7, 3, 1, '#c8ecf8'); }
    const L = map.objs.filter(o => vis(o.x, o.y, o.a.c.width, o.a.c.height)).map(o => ({ b: o.base, f: () => { g.drawImage(o.a.c, o.x, o.y); label(o); } }));
    const shadow = (x, y, w) => { g.fillStyle = 'rgba(29,43,74,.25)'; g.fillRect(Math.round(x - w / 2), Math.round(y - 2), w, 3); g.fillRect(Math.round(x - w / 2 + 2), Math.round(y - 3), w - 4, 5); };
    const label = o => { for (const [t, x, y, s, c] of o.a.labels) txt(t, o.x + x, o.y + y, s, c); };
    for (const n of map.npcs) L.push({ b: n.y, f: () => { shadow(n.x, n.y, 12); g.drawImage(Art.char(n.look, n.dir, n.f || 0), Math.round(n.x - 9), Math.round(n.y - 25 - (n.dance ? Math.abs(Math.sin(time * 9 + (n.ph || 0))) * 4 : 0))); } });
    for (const e of map.foes) L.push({ b: e.y, f: () => { const m = Art.mon(SCRIPT.foes[e.id].m, e.pal ? 1 : 0), hop = e.mv ? Math.abs(Math.sin(e.t * 9)) * 3 : Math.abs(Math.sin(e.t * 2.4)); shadow(e.x, e.y, 20); g.save(); g.translate(Math.round(e.x), Math.round(e.y - hop)); g.scale(-e.dir, 1); g.drawImage(m, -Math.round(m.width / 2), -m.height + 1); g.restore(); const own = !e.pal && S.stickers[SCRIPT.foes[e.id].sticker]; if (own) g.drawImage(Art.icon('star'), Math.round(e.x - 6), Math.round(e.y - m.height - 12), 12, 12); } });
    L.push({ b: P.y, f: () => { shadow(P.x, P.y, 12); const f = P.moving ? [1, 0, 2, 0][Math.floor(P.step * 9) % 4] : 0; g.drawImage(Art.char(S.hero, P.dir, f, S.hat), Math.round(P.x - 9), Math.round(P.y - 27)); } });
    shot?.list(L, g, shadow, time); L.sort((a, b) => a.b - b.b).forEach(o => o.f());
    for (const [t, x, y, s, c] of map.labels) txt(t, x, y, s, c);
    shot?.over(g, cam, VW, VH, time);
    // בועה מעל מה שאפשר לדבר איתו
    if (!busy) { const { n, a } = target(); if (n || a) { const x = n ? n.x : P.x, y = (n ? n.y - (n.pal ? 12 : 0) : P.y) - 34 + Math.sin(time * 5); R(x - 6, y - 8, 12, 10, '#1d2b4a'); R(x - 5, y - 7, 10, 8, '#fff'); R(x - 1, y + 2, 3, 2, '#1d2b4a'); R(x - 1, y + 1, 2, 2, '#fff'); for (let i = -1; i < 2; i++) R(x - 1 + i * 3, y - 4, 2, 2, '#1d2b4a'); } }
  }
  /* טקסט חד על שלטים: מצויר ברזולוציה מלאה */
  function txt(t, x, y, s, c) { g.save(); g.font = `700 ${s}px Rubik, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = c; g.fillText(t, x, y + .5); g.restore(); }
  function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (S && $('#battle').hidden && $('#mini').hidden) { update(dt); draw(); button(); } else if (!S) titleScene(t); }
  let demo; function titleScene(t) { if (!demo) { S = Save.fresh(); loadMap('town', 460, 232, 'down'); map.npcs = []; demo = { map, floor }; S = null; $('#hud').hidden = true; } S = Save.fresh(); map = demo.map; floor = demo.floor; P = { x: 430 + Math.sin(t / 9000) * 190, y: 236, dir: Math.cos(t / 9000) > 0 ? 'right' : 'left', moving: true, step: t / 1000 }; time = t / 1000; grace = 0; draw(); S = null; }

  /* ---------- חלונות ---------- */
  function shop() {
    const d = h('div', 'body'), draw = () => { d.replaceChildren(); const p = h('p', 'gain'); p.append(icon('coin', 26), h('span', '', `יש לכם ${S.coins} מטבעות`)); d.append(p); const l = h('div', 'list'); let kind = ''; for (const [k, i] of Object.entries(SCRIPT.items)) { if (!i.price) continue; const t = i.hat ? 'כובעים' : i.home ? 'לבית של רובוטי' : 'חטיפים'; if (t !== kind) l.append(h('h3', '', kind = t)); const own = i.hat ? S.hats.includes(k) : i.home && S.home.includes(k), r = h('div', 'item'); r.append(icon(k, 40), h('div', '', `<b>${i.name}</b><small>${i.desc}${i.heal ? ` · יש לכם ${S.items[k]}` : ''}</small>`)); const b = btn(own ? 'יש לכם' : `${i.price} מטבעות`, () => { S.coins -= i.price; if (i.hat) { S.hats.push(k); S.hat = k; } else if (i.home) { S.home.push(k); UI.toast('זה מחכה לכם בבית!'); } else S.items[k]++; Sound.play('coin'); hud(); save(); const m = $('#modal .win'), y = m.scrollTop; draw(); m.scrollTop = y; const e = d.querySelector(`[data-k=${k}]`); (e.disabled ? m : e).focus({ preventScroll: true }); });  b.dataset.k = k; b.disabled = own || S.coins < i.price; r.append(b); l.append(r); } d.append(l); }; draw(); UI.modal('המכולת', d);
  }
  function report() {
    const d = h('div', 'body'); d.append(h('p', '', `${SCRIPT.hero}, רמה ${S.lvl}. כאן רואים כמה תרגילים פתרתם נכון בניסיון הראשון.`)); const l = h('div', 'list');
    for (const t of Save.TOP) { const s = S.stats[t], p = s ? Math.round(s.ok / s.n * 100) : 0, f = Object.values(SCRIPT.foes).find(f => f.sticker === t), r = h('div', 'item'), m = spriteEl(Art.mon(f.m), 1.2); if (!S.stickers[t]) m.classList.add('ghost'); r.append(m, h('div', 'grow', `<b>${MathQ.TOPICS[t].name}</b><small>${s ? `${s.ok} מתוך ${s.n}` : 'עוד לא תרגלתם'}${S.stickers[t] ? ' · מדבקה נאספה' : ''}</small><div class="bar"><i style="width:${p}%"></i></div>`)); l.append(r); }
    d.append(l); UI.modal('התעודה', d);
  }
  function bagWin() {
    const d = h('div', 'body'), draw = () => { d.replaceChildren(); const l = h('div', 'list'); for (const [k, i] of Object.entries(SCRIPT.items)) { if (i.home || (i.hat ? !S.hats.includes(k) : !S.items[k])) continue; const r = h('div', 'item'); r.append(icon(k, 40), h('div', '', `<b>${i.name}${i.hat ? '' : ' × ' + S.items[k]}</b><small>${i.desc}</small>`)); const b = btn(i.hat ? (S.hat === k ? 'להוריד' : 'ללבוש') : 'לאכול', () => { if (i.hat) S.hat = S.hat === k ? null : k; else { S.items[k]--; S.hp = Math.min(Save.maxHp(S), S.hp + i.heal); Sound.play('heal'); } hud(); save(); draw(); }); if (!i.hat) b.disabled = S.hp >= Save.maxHp(S); r.append(b); l.append(r); } if (!l.children.length) l.append(h('p', '', 'התיק ריק. אפשר לקנות חטיפים במכולת.')); d.append(l); }; draw(); UI.modal('התיק', d);
  }
  const bag = () => { if (S && !busy && !UI.open()) bagWin(); };
  /* ---------- מקומות שמירה ---------- */
  const leave = () => { UI.closeModal(); S = null; demo = null; title(); };
  const play = n => { Save.use(n); UI.closeModal(); enter(Save.load(n)); };
  function create(n) { Save.use(n); UI.closeModal(); enter(Save.fresh()); save(); busy = true; UI.lines(SCRIPT.intro).then(() => { S.flags.intro = 1; save(); busy = false; }); }
  const when = t => t ? new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(t) : 'נשמר בגרסה קודמת';
  const sure = (t, p, yes, fn) => UI.confirmBox(t, p, yes, () => setTimeout(fn), () => setTimeout(slots), true);
  const brief = s => `רמה ${s.lvl}, ${Object.keys(s.stickers).length} מדבקות`;
  function slots() {
    save(); const d = h('div', 'body slots'); const cur = S && Save.slot;
    const put = (n, s) => { Save.store(s, n); UI.toast(`השמירה נטענה למקום ${n}`); if (cur === n) play(n); else slots(); };
    /* המשחק האחרון למעלה ומסומן, אחריו השאר מהחדש לישן, ובסוף המקומות הפנויים */
    const list = Save.all().map((s, i) => ({ s, n: i + 1, v: s ? (i + 1 === Save.slot ? 9e15 : s.at + 1) : 0 })).sort((a, b) => b.v - a.v || a.n - b.n);
    list.forEach(({ s, n }, i) => {
      const c = h('section', 'slot'), row = h('div', 'srow'), file = h('input'); file.type = 'file'; file.accept = '.json,application/json'; file.hidden = true; if (!i && s) c.classList.add('now');
      file.onchange = async () => { const f = file.files[0], x = f && f.size < 2e5 ? Save.parse(await f.text()) : null; file.value = ''; if (!f) return; if (!x) return UI.toast('זה לא קובץ שמירה של המשחק'); if (s) sure('להחליף את המשחק?', `המשחק במקום ${n} (${brief(s)}) יימחק, ובמקומו ייכנס המשחק מהקובץ (${brief(x)}). בטוחים?`, 'להחליף', () => put(n, x)); else put(n, x); };
      const go = btn('', () => s ? cur === n ? UI.closeModal() : play(n) : create(n), 'sgo ' + (s ? '' : 'empty'));
      if (s) { const k = Object.keys(s.stickers).length; go.append(spriteEl(Art.char('robot', 'down', 0, s.hat), 2.4), h('span', 'sinfo', `<b>משחק ${n}${i ? '' : ' · האחרון'}${s.flags.won ? ' · הסתיים!' : ''}</b><small>${when(s.at)}</small><span>רמה ${s.lvl} · ${s.coins} מטבעות · ${Maps.name(s.map)}</span><span class="stars"></span>`), h('span', 'splay', cur === n ? 'חזרה' : i ? 'המשך' : 'ממשיכים')); for (let q = 0; q < 7; q++) { const e = icon('star', 20); if (q >= k) e.classList.add('off'); go.querySelector('.stars').append(e); } go.setAttribute('aria-label', `משחק ${n}, ${brief(s)}, ${when(s.at)}`); }
      else go.innerHTML = `<span class="sinfo"><b>מקום ${n} פנוי</b><small>להתחיל כאן משחק חדש</small></span><span class="splay">חדש</span>`;
      const small = (t, f, cls = 'alt') => { const b = btn(t, f, cls); b.setAttribute('aria-label', `${t}, מקום ${n}`); row.append(b); };
      if (s) small('ייצוא', () => exp(s, n)); small('ייבוא', () => file.click());
      if (s) small('מחיקה', () => sure('למחוק את המשחק?', `משחק ${n} (${brief(s)}) יימחק ואי אפשר יהיה להחזיר אותו. בטוחים?`, 'למחוק', () => { if (cur === n) { S = null; Save.remove(n); leave(); } else Save.remove(n); if (!S) title(); slots(); }), 'del');
      c.append(go, row, file); d.append(c);
    });
    d.append(h('p', 'fine', 'המשחק נשמר לבד בדפדפן הזה. כדי לעבור למכשיר אחר מייצאים קובץ, ומייבאים אותו שם.')); UI.modal(S ? 'משחקים שמורים' : 'בוחרים משחק', d); $('#modal .win').classList.add('slotwin'); d.querySelector('.sgo').focus({ preventScroll: true });
  }
  async function exp(s, n) {
    try { if (await Save.exportFile(s, n)) return UI.toast('הקובץ נשמר'); } catch { return UI.toast('הקובץ לא נשמר'); }
    try { await navigator.clipboard.writeText(Save.text(s)); UI.toast('כאן אי אפשר להוריד קבצים, אז השמירה הועתקה כטקסט'); } catch { UI.toast('כאן אי אפשר להוריד קבצים'); }
  }
  /* שורה לכל ערוץ: כפתור הפעלה, ועוצמה בקפיצות של 10. k = פועל או כבוי, l = העוצמה. mini = בלי הפס, למסך הפתיחה */
  const vol = (k, l, name, mini) => {
    const o = Sound.opt, r = h('div', 'vol' + (mini ? ' mini' : '')), bar = h('input'); Object.assign(bar, { type: 'range', min: 0, max: 100, step: 10 }); bar.setAttribute('aria-label', 'עוצמת ' + name);
    const put = (on, v) => {
      o[k] = on; o[l] = v; Sound.level(l, v); show(); Save.storeSound(o); if (S) { Object.assign(S.opts, o); save(); }
      if (k === 'music') { Sound.hold(!!S && !on); Sound.refresh(); } /* מי שמדליק את המוזיקה שומע אותה מיד */ else Sound.play('coin');
    };
    const set = v => { v = Math.max(0, Math.min(100, v)); put(v > 0, v); }, step = d => set(o[k] ? o[l] + d : d > 0 ? o[l] || 10 : 0); // פלוס על ערוץ כבוי מחזיר את העוצמה הקודמת
    const on = btn('', () => o[k] ? put(false, o[l]) : put(true, o[l] || 70), 'alt'), less = btn('−', () => step(-10), 'blue'), more = btn('+', () => step(10), 'blue');
    const show = () => { const v = o[k] ? o[l] : 0; on.innerHTML = `<b>${name}</b><small>${v ? v + '%' : 'כבוי'}</small>`; on.setAttribute('aria-pressed', !!v); bar.value = v; bar.style.setProperty('--v', v + '%'); };
    less.setAttribute('aria-label', name + ' חלש יותר'); more.setAttribute('aria-label', name + ' חזק יותר'); bar.oninput = () => set(+bar.value); show(); if (mini) r.append(less, on, more); else r.append(on, less, bar, more); return r;
  };
  const vols = mini => [vol('music', 'mv', 'מוזיקה', mini), vol('sfx', 'sv', 'צלילים', mini)];
  function menu() {
    const inB = !$('#battle').hidden; if (inB ? !$('#modal').hidden || !$('#mini').hidden : busy || UI.open()) return; Sound.hold(true); const d = h('div', 'body'), gr = h('div', 'grid2');
    /* בזמן קרב אין שמירה, ייבוא ומסך פתיחה, כי הם היו קוטעים אותו */
    gr.append(btn('<b>תעודה</b><small>מדבקות והתקדמות</small>', report, 'gold'), btn('<b>עזרה</b><small>מקשים ומפלצות</small>', () => Help.open(menu), 'blue')); if (!inB) gr.append(btn('<b>משחקים שמורים</b><small>החלפה, ייצוא וייבוא</small>', () => slots(), 'red'), btn('<b>מסך פתיחה</b><small>המשחק נשמר</small>', () => { save(); leave(); }, 'alt')); if (App.own) gr.append(btn('<b>יציאה מהמשחק</b><small>המשחק נשמר</small>', () => { save(); App.quit(); }, 'alt')); const snd = h('section', 'sound'); snd.append(h('h3', '', 'צלילים ומוזיקה'), ...vols()); d.append(gr, snd, h('p', 'fine note', SCRIPT.notice), h('p', 'fine ver', 'גרסה 0.38.2')); UI.modal('תפריט', d);
  }
  function enter(s) { S = s; Object.assign(S.opts, Save.loadSound()); Sound.setup(S.opts); $('#title').hidden = true;
    if (!S.flags.won) return loadMap(S.map, S.x, S.y, 'down');
    /* מי שניצח ועוד לא ראה את החגיגה עד הסוף, רואה אותה עכשיו */
    if (S.flags.party || S.map === 'home') loadMap(S.map, S.x, S.y, 'down'); else loadMap('home', 104, 112, 'down'); if (!S.flags.party) { busy = true; party().then(() => { hud(); save(); busy = false; }); }
  }
  function title() {
    $('#tnote').textContent = SCRIPT.notice; $('#hud').hidden = true; $('#title').hidden = false; Sound.music(SCRIPT.titleSound ? 'town' : null); const c = $('#tbtns'); c.replaceChildren();
    /* המוזיקה והצלילים במסך הפתיחה. כדי לבטל: titleSound: false ב-script.js */
    $('#tsnd')?.remove(); if (SCRIPT.titleSound) { const t = h('div'); t.id = 'tsnd'; t.append(...vols(true)); c.after(t); }
    const l = Save.all();
    c.append(btn('<b>התחל משחק</b>', () => slots(), 'red'), btn('<b>עזרה</b>', () => Help.open(), 'gold'), btn('<b>סרטון הפתיחה</b>', () => Film.play('intro'), 'alt')); if (l.some(s => s?.flags.won)) c.append(btn('<b>סרטון הסיום</b>', () => Film.play('ending'), 'alt'));
    /* הדפדפן מודיע שאפשר להתקין רק אחרי שהדף נטען, ולכן הכפתור מתווסף או נעלם גם באמצע */
    const ins = btn('<b>התקנת המשחק</b>', App.install, 'blue'), quit = App.own && btn('<b>יציאה מהמשחק</b>', App.quit, 'alt'), show = () => { if (App.canInstall) c.insertBefore(ins, quit || null); else ins.remove(); }; if (quit) c.append(quit); App.onChange = show; show(); c.firstChild.focus({ preventScroll: true });
  }

  addEventListener('keydown', e => { Sound.unlock(); if (e.code === 'Escape' && !$('#battle').hidden) { if (!$('#modal').hidden) UI.closeModal(); else menu(); return; } if (e.code === 'Escape' && !$('#title').hidden && !$('#modal').hidden) return UI.closeModal(); if (!$('#battle').hidden || !$('#mini').hidden || !$('#title').hidden) return; if (e.code === 'Escape') { if (!$('#modal').hidden) UI.closeModal(); else menu(); return; } if (!$('#modal').hidden) return; const a = e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE'; if (/^Arrow/.test(e.code)) e.preventDefault(); if (a) { if (e.target.closest?.('button') && !$('#dialog').hidden && $('#dchoices').children.length) return; e.preventDefault(); if (!e.repeat && !UI.act()) act(); return; } keys.add(e.code); });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); pad.x = pad.y = 0; });
  /* on = משחקים במגע. מי שעבר למשהו אחר באמצע החזקה של העיגול לא ממשיך ללכת לבד */
  let held = null; function hands(on) {
    const c = document.body.classList; if (c.contains('touch') === on) return; c.toggle('touch', on);
    if (!on && held !== null) { const d = $('#dpad'); if (d.hasPointerCapture(held)) d.releasePointerCapture(held); held = null; pad.x = pad.y = 0; $('#nub').style.transform = ''; }
  }
  addEventListener('pointerdown', e => { Sound.unlock(); if (e.pointerType !== 'pen') hands(e.pointerType === 'touch'); }, true); if (matchMedia('(pointer: coarse)').matches) hands(true);
  /* כפתורי המגע נעלמים כשעוברים למקלדת או לעכבר, וחוזרים בנגיעה במסך. בגיים פד זה קורה ב-gamepad.js */
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && Math.abs(e.movementX) + Math.abs(e.movementY) > 2) hands(false); }, true);
  addEventListener('keydown', e => { if (/^(Arrow\w+|Enter|Escape|Tab|Backspace|.)$/u.test(e.key)) hands(false); }, true);
  const dp = $('#dpad'), nub = $('#nub'); const mv = e => { const b = dp.getBoundingClientRect(), x = (e.clientX - b.left - b.width / 2) / (b.width / 2), y = (e.clientY - b.top - b.height / 2) / (b.height / 2), l = Math.hypot(x, y); if (l < .2) pad.x = pad.y = 0; else { pad.x = x / Math.max(1, l); pad.y = y / Math.max(1, l); const n = Math.hypot(pad.x, pad.y); pad.x /= n; pad.y /= n; } nub.style.transform = `translate(${pad.x * 26}px,${pad.y * 26}px)`; };
  dp.addEventListener('pointerdown', e => { e.preventDefault(); dp.setPointerCapture(held = e.pointerId); mv(e); }); dp.addEventListener('pointermove', e => { if (dp.hasPointerCapture(e.pointerId)) mv(e); }); for (const n of ['pointerup', 'pointercancel']) dp.addEventListener(n, () => { if (held === null) return; held = null; pad.x = pad.y = 0; nub.style.transform = ''; });
  $('#abtn').addEventListener('click', () => { if (!UI.act()) act(); }); $('#menuBtn').addEventListener('click', menu); $('#bmenuBtn').addEventListener('click', () => { Sound.play('tap'); menu(); }); $('#bagBtn').prepend(icon('bag', 30)); $('#bagBtn').addEventListener('click', () => { Sound.play('tap'); bag(); }); $('#hud').addEventListener('click', e => { if (e.target.closest('#hStars')) { if (!busy && !UI.open()) report(); } });
  addEventListener('resize', resize); addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); }); document.addEventListener('contextmenu', e => { if (e.target.closest('#dpad,#abtn,canvas')) e.preventDefault(); });
  Sound.setup(Save.loadSound() || Save.load()?.opts); resize(); { const s = Computer.back() && Save.load(); if (s) { enter(s); P.dir = 'up'; } else { title(); if (!Film.seen('intro')) Film.play('intro'); } } requestAnimationFrame(loop);
  return { get S() { return S; }, get P() { return P; }, get map() { return map; }, get busy() { return busy; }, loadMap, fight, mini, hits, hud, title, enter, act, menu, bag, hands, stick(x, y) { pad.x = x; pad.y = y; } };
})();
