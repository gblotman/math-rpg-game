/* מסך השאלה: מציג תרגיל ואת דרך התשובה שלו (לוח מקשים, אפשרויות, טבלה, שעון, סרטוט זווית).
   ההתנהגות של הטבלה, השעון והסרטוט הועברה מ-gimel-math-t2. */
const Ask = (() => {
  const PAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'], again = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
  /* תרגיל ארוך נשאר בשורה אחת: מקטינים את הגופן עד שהוא נכנס */
  const fit = root => root.querySelectorAll('.bignum').forEach(e => { e.style.fontSize = ''; const w = e.parentElement.clientWidth; if (!w || e.offsetWidth <= w) return; let s = parseFloat(getComputedStyle(e).fontSize); while (e.offsetWidth > w && s > 14) e.style.fontSize = --s + 'px'; });
  /* הכפתורים שבתוך הציור: פינת דף, וסימון פינות של מצולע */
  function tools(root) {
    root.querySelectorAll('[data-corner]').forEach(b => b.onclick = () => { b.closest('.corner-scope').classList.toggle('show-corner'); b.classList.toggle('on'); Sound.play('tap'); });
    root.querySelectorAll('.cdot').forEach(c => c.onclick = () => { c.classList.toggle('m'); Sound.play('tap'); });
  }
  const pointer = (svg, e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  const set = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); };

  /* טבלה: v = {משבצת: ספרה}. לוח מספרים (board) מקבל מספרים שלמים, וטבלת המאות-עשרות-יחידות ספרה בכל משבצת */
  function table(root, q, off, submit) {
    const box = root.querySelector('#tbl'), res = root.querySelector('#tres'), want = MathQ.tblWant(q), v = {}, cry = {}; let fresh = false, todo = []; // todo = משבצות שגויות שעוד לא תוקנו
    /* קודם מעתיקים משמאל לימין, ואז פותרים מהיחידות. מדלגים על משבצות שנשארות ריקות */
    const order = (q.ord || ['0,0', '0,1', '0,2', '1,0', '1,1', '1,2', '2,2', '2,1', '2,0']).filter(k => want[k]); let cur = order[0];
    /* המרה: אחרי ספרת התוצאה של טור שסכומו 10 או יותר עוברים למשבצת ההמרה של הטור הבא (cur = 'c0' או 'c1'), ומשם לתוצאה שלו */
    const dig = n => [...String(n).padStart(3, '0')].map(Number), over = [];
    if (box.querySelector('.cry')) { const A = dig(q.a), B = dig(q.b); let c = 0; for (const i of [2, 1, 0]) { c = A[i] + B[i] + c > 9 ? 1 : 0; over[i] = c; } }
    const carry = k => { const c = +k[2]; return k[0] === '2' && over[c] && c && !cry[c - 1] ? 'c' + (c - 1) : null; };
    const leave = () => { const r = '2,' + cur[1]; cur = !v[r] && want[r] ? r : empty(order.indexOf(r)) || r; };
    const at = b => b.dataset.r + ',' + b.dataset.c;
    const draw = (bad = todo, end) => {
      box.querySelectorAll('.cel').forEach(b => { const k = at(b); b.textContent = v[k] || ''; b.classList.toggle('cur', !end && k === cur); b.classList.toggle('bad', bad.includes(k)); });
      box.querySelectorAll('.cry').forEach(b => { const on = !!cry[b.dataset.cry]; b.textContent = on ? '1' : ''; b.classList.toggle('on', on); b.classList.toggle('cur', !end && cur === 'c' + b.dataset.cry); });
      if (res) res.textContent = [0, 1, 2].map(c => v['2,' + c] || ' ').join('');
    };
    box.querySelectorAll('.cel').forEach(b => b.onclick = () => { if (off()) return; Sound.play('tap'); cur = at(b); fresh = true; draw(); });
    box.querySelectorAll('.cry').forEach(b => b.onclick = () => { if (off()) return; Sound.play('tap'); const c = b.dataset.cry; cry[c] = !cry[c]; if (cry[c] && cur === 'c' + c) leave(); draw(); });
    const empty = i => order.slice(i + 1).find(x => !v[x]) || order.find(x => !v[x]) || todo[0];
    draw();
    return {
      key(k) {
        if (cur[0] === 'c' && k !== 'ok') { const c = cur[1]; if (k === '1') { cry[c] = true; leave(); } else if (k === '0') leave(); else if (k === 'del') cur = '2,' + (+c + 1); else again(box.querySelector('.cur'), 'shake'); return draw(); }
        const i = order.indexOf(cur); if (k !== 'del') todo = todo.filter(x => x !== cur);
        if (k === 'ok') { const miss = empty(i); if (!miss) return submit(v); const stay = q.board && v[cur]; cur = miss; fresh = todo.includes(miss); draw(); if (!stay && !fresh) again(box.querySelector('.cur'), 'shake'); return; }
        if (q.board) { const o = v[cur] || ''; v[cur] = k === 'del' ? o.slice(0, -1) : fresh || o === '0' ? k : o.length < 3 ? o + k : o; fresh = false; }
        else if (k === 'del') { if (!v[cur] && i > 0) cur = order[i - 1]; delete v[cur]; }
        else { v[cur] = k; cur = carry(cur) || empty(i) || cur; }
        draw();
      },
      wrong() { const bad = MathQ.tblBad(q, v); todo = order.filter(k => bad.includes(k)); cur = todo[0] || bad[0]; fresh = true; draw(bad); },
      right() { todo = []; draw([], true); box.classList.add('good'); }
    };
  }
  /* שעון: גוררים מחוגים, או לוחצים על הכפתורים. מחוג השעות הולך אחרי הדקות */
  function clock(root, q, off) {
    const svg = root.querySelector('.setclock svg'), mh = svg.querySelector('.mh'), hh = svg.querySelector('.hh'); let t = 0, which = null;
    const go = x => { t = (x % 720 + 720) % 720; const m = MathQ.pt(51, 90 - t % 60 * 6), a = MathQ.pt(27, 90 - t / 2); set(mh, { x2: m[0], y2: m[1] }); set(hh, { x2: a[0], y2: a[1] }); };
    const at = e => { const s = pointer(svg, e); return { a: (Math.atan2(s.x, -s.y) * 180 / Math.PI + 360) % 360, r: Math.hypot(s.x, s.y) }; }, gap = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
    const move = a => { const o = t % 60; if (which === 'm') { const m = Math.round(a / 30) % 12 * 5; go(t - o + m + (m - o > 30 ? -60 : o - m > 30 ? 60 : 0)); } else go(Math.round((a * 2 - o) / 60) * 60 + o); };
    svg.onpointerdown = e => { if (off()) return; const p = at(e), dm = gap(p.a, t % 60 * 6), dh = gap(p.a, t / 2); which = p.r > 36 && dm < 20 || dm < dh ? 'm' : dh < dm || p.r <= 36 ? 'h' : 'm'; svg.setPointerCapture(e.pointerId); move(p.a); };
    svg.onpointermove = e => { if (which && !off()) move(at(e).a); }; svg.onpointerup = svg.onpointercancel = () => which = null;
    root.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { if (!off()) { Sound.play('tap'); go(t + +b.dataset.add); } });
    go(q.start); return { get: () => t, turn(dx, dy) { go(t + dx * 5 - dy * 60); } };
  }
  /* סרטוט: מסובבים את הקרן הכחולה */
  function angle(root, q, off) {
    const $$ = id => root.querySelector('#' + id), svg = $$('drawsvg'), rng = $$('drawRange'); let d = 0, drag = false;
    const go = x => { d = Math.max(5, Math.min(175, Math.round(x))); if (d >= 86 && d <= 94) d = 90; rng.value = d; const p = MathQ.pt(112, d); set($$('dArm'), { x2: p[0], y2: p[1] }); for (const i of ['dHandle', 'dRing']) set($$(i), { cx: p[0], cy: p[1] }); set($$('dArc'), { d: `M0 0 L32 0 A32 32 0 0 0 ${MathQ.pt(32, d)} Z`, 'fill-opacity': d === 90 ? 0 : .22 }); set($$('dSq'), { opacity: d === 90 ? 1 : 0 }); };
    const from = e => { const s = pointer(svg, e); go(s.y > 0 ? (s.x > 0 ? 5 : 175) : Math.atan2(-s.y, s.x) * 180 / Math.PI); };
    svg.onpointerdown = e => { if (off()) return; drag = true; svg.setPointerCapture(e.pointerId); from(e); $$('dRing').style.display = 'none'; };
    svg.onpointermove = e => { if (drag && !off()) from(e); }; svg.onpointerup = svg.onpointercancel = () => drag = false;
    rng.oninput = () => off() ? go(d) : go(+rng.value); go(q.start); return { get: () => d, turn(dx, dy) { const n = Math.round(d / 5) * 5 - (dx || dy) * 5; go(n); } };
  }

  /* מחזיר { el, next() → {ok, v}, hint, wrong, right, key } */
  function view(q) {
    let val = '', hintN = 0, resolve, locked = true, disp, tb, read, check; const off = () => locked, buttons = [];
    const el = h('div', 'q mq t-' + q.type), L = h('div', 'qtext'), A = h('div', 'qans'), hints = h('div', 'hints'), hb = btn('עזרה', () => hint(), 'help');
    const top = h('div', 'qtop', `<span class="tag">${MathQ.TOPICS[q.topic].name}${q.hard ? ' · אתגר' : ''}</span>`); top.append(hb); L.append(top, h('p', 'prompt', q.prompt)); if (q.visual) L.append(h('div', 'visual', q.visual)); L.append(hints); el.append(L, A);
    const hint = () => { if (hintN < q.hints.length) hints.append(h('div', 'hint', `<b>${hintN + 1}.</b><span>${q.hints[hintN++]}</span>`)); if (hintN >= q.hints.length) hb.disabled = true; hints.lastChild?.scrollIntoView({ block: 'nearest' }); };
    const give = v => { if (locked) return; locked = true; resolve({ ok: MathQ.isRight(q, v), v }); };
    const show = () => { disp.innerHTML = q.time ? (val.length > 2 ? val.slice(0, -2) + ':' + val.slice(-2) : val || '<i>_:__</i>') : val || '<i>?</i>'; };
    const press = k => {
      if (locked) return; if (k !== 'ok') Sound.play('tap'); if (tb) return tb.key(k);
      if (k === 'ok') { if (val) give(+val); else again(disp, 'bad'); return; } if (k === 'del') val = val.slice(0, -1); else if (val.length < 4) val = (val === '0' && !q.time ? '' : val) + k; disp.classList.remove('bad'); show();
    };
    tools(L);
    if (q.type === 'num' || q.type === 'table') {
      if (q.type === 'table') tb = table(L, q, off, give); else { disp = h('output', 'disp'); disp.dir = 'ltr'; A.append(disp); if (q.time) A.append(h('p', 'tip', q.tip || 'מקלידים שעה ודקות ברצף, למשל 735')); show(); }
      const pad = h('div', 'pad'); pad.dir = 'ltr';
      for (const k of PAD) { const b = h('button', 'btn ' + (k === 'ok' ? 'red' : k === 'del' ? 'alt' : 'num'), k === 'ok' ? '✓' : k === 'del' ? '⌫' : k); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-label', k === 'ok' ? 'אישור' : k === 'del' ? 'מחיקה' : k); b.onclick = () => press(k); pad.append(b); } A.append(pad);
    } else if (q.type === 'choice') {
      const c = h('div', 'choices' + (q.c1 ? ' c1' : q.c3 || q.choices.length === 3 ? ' c3' : '')); q.choices.forEach(o => { const b = btn(o.label, () => give(o.value), 'num' + (o.big ? ' bigc' : '')); b.dataset.v = o.value; buttons.push(b); c.append(b); }); A.append(c);
    } else { read = (q.type === 'clock' ? clock : angle)(L, q, off); check = btn('בדיקה', () => give(read.get()), 'red check'); A.append(check, h('p', 'tip padtip', q.type === 'clock' ? 'גיים פד: למעלה ולמטה = שעות, ימינה ושמאלה = דקות, A = בדיקה' : 'גיים פד: ימינה ושמאלה = סיבוב, Y = פינת דף, A = בדיקה')); }
    const of = v => buttons[q.choices.findIndex(c => c.value === v)];
    return {
      el, hint, next: () => new Promise(r => { locked = false; resolve = r; }), shown() { fit(L); },
      key(e) {
        if (q.type === 'num' || q.type === 'table') { if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter') { if (e.target.closest?.('.pad .btn,.toolbtn')) return; press('ok'); e.preventDefault(); } }
        else if (q.type === 'choice') { const b = buttons[+e.key - 1]; if (b && !b.disabled) b.click(); }
      },
      /* גיים פד: כפתור שיש לו תפקיד מיוחד בשאלה הזו. מחזיר true אם טופל */
      pad(k) {
        if (k === 'X') { if (!hb.disabled) hb.click(); return true; }
        if (read) { if (k === 'A') { check.click(); return true; } if (k === 'Y') L.querySelector('[data-corner]')?.click(); return k !== 'START'; }
        if (q.type === 'choice') return k !== 'A'; if (k === 'B') { press('del'); return true; } if (k === 'Y') { press('ok'); return true; } return false;
      },
      turn(dx, dy) { if (!read) return false; if (!locked) read.turn(dx, dy); return true; },
      /* מסמנים את הטעות. clear() מכין את המסך לניסיון השני */
      wrong(v) { if (disp) again(disp, 'bad'); else if (tb) tb.wrong(); else if (check) again(check, 'shake'); else { of(v).disabled = true; of(v).classList.add('wrong'); } },
      clear() { if (disp) { val = ''; disp.classList.remove('bad'); show(); } },
      right(v) { if (disp) disp.classList.add('good'); else if (tb) tb.right(); else if (check) check.classList.add('right'); else of(v).classList.add('right'); hb.disabled = true; }
    };
  }
  /* הפתרון המלא, אחרי שנגמרו הניסיונות */
  function solution(q, done) {
    const d = h('div', 'explain mq'), own = !['table', 'clock', 'draw'].includes(q.type); d.append(h('p', 'prompt', q.prompt)); if (q.visual && own) { const v = h('div', 'visual', q.visual); d.append(v); tools(v); }
    d.append(h('div', 'ans', MathQ.answerText(q)), h('div', 'why', 'ככה פותרים: ' + q.explain)); const b = btn('הבנתי, ממשיכים', done); d.append(b); return { el: d, btn: b, shown: () => fit(d) };
  }
  return { view, solution, fit };
})();
