/* המחשבים בחדר המחשבים מפעילים את "פרופסור רובוטי". העותק שלו נמצא בתיקייה gimel-math-t2, והבנייה מעדכנת אותו.
   עוברים לדף שלו, וכשחוזרים ממשיכים מאותו מקום בחדר. הטקסטים נמצאים ב-SCRIPT.computer */
const Computer = (() => {
  const KEY = 'raanana-math-rpg-at-computer', C = () => SCRIPT.computer;
  const flag = v => { try { const old = sessionStorage.getItem(KEY); if (v) sessionStorage.setItem(KEY, '1'); else sessionStorage.removeItem(KEY); return !!old; } catch { return false; } };
  function open() {
    // בקישור של Claude, או כשהדפדפן חוסם שמירה, אי אפשר לעזוב את הדף ולחזור אליו. שם יש קישור לאתר
    if (window.claude || !Save.load()) { const d = h('div', 'body'), a = h('a', 'btn red', C().open); a.href = C().url; a.target = '_blank'; a.rel = 'noopener'; a.style.textDecoration = 'none'; d.append(h('p', '', C().blocked), a); UI.modal(C().name, d); return; }
    flag(true); return new Promise(done => { addEventListener('pageshow', e => { if (e.persisted) { flag(false); done(); } }, { once: true }); const u = 'gimel-math-t2/index.html'; if (App.own) location.replace(u); else location.href = u; /* באפליקציה לא צוברים היסטוריה, אחרת היא לא תוכל לסגור את עצמה */ });
  }
  /* נקרא פעם אחת בטעינה: אמת אם חזרנו עכשיו מהמחשב */
  return { open, back: () => flag(false) };
})();
