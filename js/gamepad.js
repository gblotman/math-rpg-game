/* גיים פד: מקל או חצים לתנועה ולמעבר בין כפתורים. A = בחירה, B = חזרה או מחיקה, X = עזרה, Y = אישור או פינת דף, Start = תפריט, Select = תיק. במשחקון B או Select = יציאה */
const Pad = (() => {
  const B = { A: 0, B: 1, X: 2, Y: 3, SEL: 8, START: 9, U: 12, D: 13, L: 14, R: 15 }; let run = false, old = { SEL: true } /* מי שחזר מהמחשב עם Select עדיין לוחץ עליו */, dir = '', next = 0, last;
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, on = s => !$(s).hidden;
  /* החלון הפעיל, מהעליון לתחתון. null = הולכים בעולם */
  const root = () => $('#film') || (on('#modal') ? $('#modal') : on('#dialog') ? $('#dialog') : on('#mini') ? $('#mini') : on('#battle') ? $('#bpanel') : on('#title') ? $('#title') : null);
  const items = r => [...r.querySelectorAll(r.id === 'mini' ? '#mover:not([hidden]) button' : 'button:not(:disabled)')].filter(vis);
  const first = (r, l) => l.find(b => b.dataset.k === '5') || l.find(b => b.matches('.comic .red,.board .red')) /* הלאה, ולא אחורה */ || l.find(b => b.matches('.choices .btn')) || l.find(b => !b.matches('.x,.help,.cel,.cry,.toolbtn')) || l[0];
  const focus = e => { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest' }); };
  /* הכפתור הקרוב ביותר בכיוון שנלחץ. עובד לפי המיקום על המסך, ולכן מתאים גם לימין ולשמאל */
  function move(r, l, dx, dy) {
    const a = document.activeElement; if (!l.includes(a)) return l.length && focus(first(r, l));
    const c = a.getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2; let best, score = 1e9;
    for (const e of l) { if (e === a) continue; const q = e.getBoundingClientRect(), x = q.left + q.width / 2 - cx, y = q.top + q.height / 2 - cy, along = x * dx + y * dy; if (along < 4) continue;
      /* כמה הכפתור יוצא מהשורה או מהטור. חפיפה = אפס */
      const off = dx ? Math.max(0, q.top - c.bottom + 2, c.top - q.bottom + 2) : Math.max(0, q.left - c.right + 2, c.left - q.right + 2), s = along + off * 3 + Math.abs(dx ? y : x) * .3 + (dx && off ? 1e4 : 0); if (s < score && !(dx && off > 60)) { score = s; best = e; } }
    const strip = dx && r.querySelector('.strip'); if (strip) return strip.dispatchEvent(new CustomEvent('step', { detail: -dx })); /* דף הקומיקס זז עם המקל */
    if (best) { Sound.play('blip'); focus(best); } else if (dy) (r.querySelector('.win') || r).scrollBy({ top: dy * 90 });
  }
  function press(k) {
    const r = root(); if (!r) { if (k === 'A') Game.act(); else if (k === 'START' || k === 'Y') Game.menu(); else if (k === 'SEL') Game.bag(); return; }
    const l = items(r), a = document.activeElement, v = Battle.state?.view;
    if (r.id === 'film') { if (k === 'A') Film.press(); else if (k === 'B' || k === 'START') Film.end(); return; }
    if (r.id === 'dialog') { if (l.length) { if (k === 'A') (l.includes(a) ? a : l[0]).click(); else if (k === 'B') l[l.length - 1].click(); } else if (k === 'A' || k === 'B') UI.act(); return; }
    if (r.id === 'modal') { if (k === 'B' || k === 'START' || k === 'SEL') UI.closeModal(); else if (k === 'A' && l.length) (l.includes(a) ? a : first(r, l)).click(); return; }
    if (r.id === 'mini') { if (!l.length) { if (k === 'A') Mini.press(); else if (k !== 'X' && k !== 'Y') $('#mexit').click(); } else if (k === 'A') (l.includes(a) ? a : l[0]).click(); else if (k === 'B' || k === 'SEL') l[l.length - 1].click(); return; }
    if (r.id === 'bpanel' && k === 'START') { Game.menu(); return; }
    if (r.id === 'bpanel' && v && k !== 'START' && k !== 'SEL' && v.pad(k)) return;
    if (k === 'A' && l.length) (l.includes(a) ? a : first(r, l)).click();
  }
  function step(dx, dy) { const r = root(); if (!r) return; const v = r.id === 'bpanel' && Battle.state?.view; if (v && v.turn(dx, dy)) return; const l = items(r); if (l.length) move(r, l, dx, dy); }
  const pads = () => { try { return [...navigator.getGamepads()].filter(p => p && p.connected); } catch { return []; } };
  /* סמן העכבר מוסתר מרגע שמשתמשים בגיים פד, וחוזר כשמזיזים את העכבר */
  const mouse = on => document.documentElement.classList.toggle('nomouse', !on);
  addEventListener('mousemove', e => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) mouse(true); }, true);
  const use = () => { mouse(false); if (!document.body.classList.contains('gpad')) { document.body.classList.add('gpad'); document.body.classList.remove('touch'); } };
  function poll(t) {
    const all = pads(); if (!all.length) { run = false; old = { SEL: true }; dir = ''; Game.stick(0, 0); Mini.stick(0); return; } requestAnimationFrame(poll); if (document.hidden) return;
    const down = i => all.some(p => p.buttons[i]?.pressed), ax = i => all.map(p => p.axes[i] || 0).reduce((a, b) => Math.abs(b) > Math.abs(a) ? b : a, 0); let x = ax(0), y = ax(1);
    if (Math.hypot(x, y) < .35) x = y = 0; x = down(B.L) ? -1 : down(B.R) ? 1 : x; y = down(B.U) ? -1 : down(B.D) ? 1 : y;
    if (x || y) use();
    /* תנועה רציפה בעולם ובמיני-משחק */
    const r = root(), free = !r, play = r?.id === 'mini' && !items(r).length; if (x || y || last) { Game.stick(free ? x : 0, free ? y : 0); Mini.stick(play && Math.abs(x) > .35 ? Math.sign(x) : 0); } last = x || y;
    /* צעד אחד בין כפתורים, ואז חזרה מהירה אם ממשיכים להחזיק */
    const d = free || play || !(x || y) ? '' : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'r' : 'l') : y > 0 ? 'd' : 'u';
    if (d !== dir) { dir = d; next = t + 380; if (d) step({ r: 1, l: -1 }[d] || 0, { d: 1, u: -1 }[d] || 0); } else if (d && t > next) { next = t + 110; step({ r: 1, l: -1 }[d] || 0, { d: 1, u: -1 }[d] || 0); }
    for (const k of ['A', 'B', 'X', 'Y', 'SEL', 'START']) { const p = down(B[k]); if (p && !old[k]) { use(); Sound.unlock(); press(k); } old[k] = p; }
    /* תמיד יש כפתור מסומן, גם אחרי שהמסך התחלף */
    if (r && document.body.classList.contains('gpad')) { const l = items(r); if (l.length && !l.includes(document.activeElement)) focus(first(r, l)); }
  }
  const go = () => { if (!run && pads().length) { run = true; requestAnimationFrame(poll); } };
  addEventListener('gamepadconnected', () => { go(); mouse(false); UI.toast('הגיים פד מחובר'); });
  for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => document.body.classList.remove('gpad'), true);
  go(); return { go };
})();
