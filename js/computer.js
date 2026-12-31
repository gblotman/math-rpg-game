/* המחשבים בחדר המחשבים: פותחים אתר אחר בתוך המשחק. האתר נטען מהרשת בכל פעם, ולכן הוא תמיד בגרסה האחרונה שלו.
   הכתובת והטקסטים נמצאים ב-SCRIPT.computer */
const Computer = (() => {
  const root = $('#pc'), box = $('#pcbox'); let done;
  const close = () => { if (!done) return; const f = done; done = null; box.replaceChildren(); root.hidden = true; focus(); f(); };
  /* הודעה עם קישור רגיל, כשאי אפשר להציג את האתר בפנים */
  function note(t, link) { const d = h('div', 'pcnote'); d.append(h('p', '', t)); if (link) { const a = h('a', 'btn red', C().open); a.href = C().url; a.target = '_blank'; a.rel = 'noopener'; d.append(a); } d.append(btn('חזרה', close, 'alt')); box.replaceChildren(d); }
  const C = () => SCRIPT.computer;
  function open() {
    return new Promise(r => {
      done = r; root.hidden = false; $('#pcname').textContent = C().name;
      if (window.claude) return note(C().blocked, true); // בקישור של Claude אסור להציג אתרים אחרים
      if (!navigator.onLine) return note(C().offline);
      const f = h('iframe'); f.title = C().name; /* בלי מסך מלא: הוא היה מסתיר את כפתור היציאה */ f.allow = "gamepad; autoplay; fullscreen 'none'"; f.src = C().url; f.onload = () => { if (done) f.focus(); }; box.replaceChildren(h('p', 'pcload', C().loading), f);
    });
  }
  $('#pcexit').onclick = close; addEventListener('keydown', e => { if (e.code === 'Escape' && done) { e.stopImmediatePropagation(); close(); } }, true);
  return { open, close };
})();
