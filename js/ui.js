/* תיבות דו-שיח, תפריטים וחלונות. הכול DOM מעל הקנבס כדי שהעברית תהיה חדה. */
const $ = s => document.querySelector(s);
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const btn = (html, fn, cls = '') => { const b = h('button', 'btn ' + cls, html); b.type = 'button'; b.onclick = () => { Sound.play('tap'); fn(b); }; return b; };
const icon = (n, s = 32) => { const c = Art.icon(n).cloneNode(); c.getContext('2d').drawImage(Art.icon(n), 0, 0); c.style.width = c.style.height = s + 'px'; c.className = 'px'; return c; };
const spriteEl = (src, s) => { const c = src.cloneNode(); c.getContext('2d').drawImage(src, 0, 0); c.style.width = src.width * s + 'px'; c.className = 'px'; return c; };

const UI = (() => {
  let typing, advance;
  const box = $('#dialog'), open = () => !box.hidden || !$('#modal').hidden || !$('#battle').hidden || !$('#mini').hidden || !$('#title').hidden;
  /* מציג שורה אחת. מחזיר Promise שנפתר בלחיצה, או עם אינדקס הכפתור שנבחר */
  function say(name, text, choices) {
    return new Promise(done => {
      box.hidden = false; $('#dname').textContent = name || ''; $('#dname').hidden = !name; const t = $('#dtext'), ch = $('#dchoices'); ch.replaceChildren(); let i = 0; t.textContent = '';
      const show = () => { clearInterval(typing); typing = 0; t.textContent = text; if (choices) { choices.forEach((c, k) => ch.append(btn(c, () => end(k), k ? 'alt' : ''))); ch.firstChild.focus({ preventScroll: true }); } $('#dmore').hidden = !!choices; };
      const end = v => { advance = null; box.hidden = true; done(v); };
      $('#dmore').hidden = true; clearInterval(typing);
      typing = setInterval(() => { i++; t.textContent = text.slice(0, i); if (i % 3 === 0) Sound.play('blip'); if (i >= text.length) show(); }, 22);
      advance = () => { if (typing) show(); else if (!choices) { Sound.play('tap'); end(); } };
    });
  }
  box.addEventListener('click', e => { if (!e.target.closest('button')) advance?.(); });
  const act = () => { if (!box.hidden) { advance?.(); return true; } return false; };
  async function lines(list) { for (const [n, t] of list) await say(n, t); }

  let onClose, prev;
  function modal(title, body, close) { const m = $('#modal'), b = $('#battle'); if (m.hidden) prev = document.activeElement; b.inert = !b.hidden; /* הקרב שמאחור לא לוקח את הסימון */ m.replaceChildren(); const w = h('div', 'win'), hd = h('div', 'whead'); hd.append(h('h2', '', title)); const x = btn('✕', closeModal, 'x'); x.setAttribute('aria-label', 'סגירה'); hd.append(x); w.append(hd, body); m.append(w); m.hidden = false; onClose = close; w.tabIndex = -1; w.focus({ preventScroll: true }); }
  function closeModal() { $('#modal').hidden = true; Sound.hold(false); const b = $('#battle'); b.inert = false; if (!b.hidden) (b.contains(prev) ? prev : $('#bpanel :is(.bmenu, .explain) .btn'))?.focus({ preventScroll: true }); const f = onClose; onClose = null; f?.(); }
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  let tt; function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => e.hidden = true, 2600); }
  /* careful = הסימון מתחיל על ביטול, כדי שלחיצה כפולה לא תמחק */
  const confirmBox = (title, text, yes, fn, back, careful) => { const d = h('div', 'body'); d.append(h('p', '', text)); const r = h('div', 'row'); let done = 0; r.append(btn(yes, () => { done = 1; closeModal(); fn(); }), btn('ביטול', () => closeModal(), 'alt')); d.append(r); modal(title, d, () => { if (!done) back?.(); }); if (careful) r.lastChild.focus({ preventScroll: true }); };
  return { say, lines, act, open, modal, closeModal, toast, confirmBox };
})();
