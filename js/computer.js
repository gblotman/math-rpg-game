/* המחשבים בחדר המחשבים מפעילים את "פרופסור רובוטי". העותק שלו נמצא בתיקייה gimel-math-t2, והבנייה מעדכנת אותו.
   עוברים לדף שלו, וכשחוזרים ממשיכים מאותו מקום בחדר. הטקסטים נמצאים ב-SCRIPT.computer */
const Computer = (() => {
  const KEY = 'raanana-math-rpg-at-computer', C = () => SCRIPT.computer;
  const flag = v => { try { const old = sessionStorage.getItem(KEY); if (v) sessionStorage.setItem(KEY, '1'); else sessionStorage.removeItem(KEY); return !!old; } catch { return false; } };
  /* בקישור של Claude, או כשהדפדפן חוסם שמירה, אי אפשר לעזוב את הדף ולחזור אליו. שם אותו עותק נפתח בחלון מלא מעל המשחק */
  function over() {
    return new Promise(done => {
      const f = h('iframe'); f.id = 'pc'; f.name = 'rpg-computer'; f.title = C().name; f.allow = "autoplay; gamepad; fullscreen 'none'"; f.src = 'gimel-math-t2/index.html';
      const end = () => { clearTimeout(late); removeEventListener('message', hear); f.remove(); window.focus(); done(); };
      const hear = e => { if (e.source !== f.contentWindow) return; if (e.data === 'rpg-ready') { clearTimeout(late); f.focus(); } else if (e.data === 'rpg-back') setTimeout(end, 120); /* כדי שאותה לחיצה על Select לא תפתח גם את התיק */ };
      const late = setTimeout(() => { end(); note(); }, 12000); // העותק לא נטען: מציעים את האתר
      addEventListener('message', hear); document.body.append(f);
    });
  }
  function note() { const d = h('div', 'body'), a = h('a', 'btn red', C().open); a.href = C().url; a.target = '_blank'; a.rel = 'noopener'; a.style.textDecoration = 'none'; d.append(h('p', '', C().blocked), a); UI.modal(C().name, d); }
  function open() {
    if (window.claude || !Save.load()) return over();
    flag(true); return new Promise(done => { addEventListener('pageshow', e => { if (e.persisted) { flag(false); done(); } }, { once: true }); const u = 'gimel-math-t2/index.html'; if (App.own) location.replace(u); else location.href = u; /* באפליקציה לא צוברים היסטוריה, אחרת היא לא תוכל לסגור את עצמה */ });
  }
  /* נקרא פעם אחת בטעינה: אמת אם חזרנו עכשיו מהמחשב */
  return { open, back: () => flag(false) };
})();
