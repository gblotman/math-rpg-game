/* נטען בתוך העותק של "פרופסור רובוטי" (gimel-math-t2/), ומוסיף לו כפתור חזרה למשחק הזה.
   Select בגיים פד עושה את אותו הדבר, ובמסך הראשי גם B. הבנייה מוסיפה את השורה שטוענת את הקובץ */
(() => {
  document.head.append(Object.assign(document.createElement('script'), { src: '../js/nozoom.js' })); // גם כאן הזום קבוע
  const over = window.name === 'rpg-computer' && parent !== window; // נפתח מעל המשחק, ולא במקומו
  const back = () => { if (over) parent.postMessage('rpg-back', '*'); else location.replace('../index.html'); };
  const b = document.createElement('button'); b.type = 'button'; b.id = 'rpgBack'; b.innerHTML = 'יציאה מהמחשב<small> (Select)</small>';
  /* הניווט של פרופסור רובוטי בגיים פד ובחצים מכיר כפתורים שנמצאים בתוך audioctl, בכל המסכים */
  const box = document.createElement('div'); box.className = 'audioctl rpg'; box.append(b);
  const css = document.createElement('style');
  /* לאורך: בצד שמאל, מול כפתור האישור. לרוחב: בצד ימין, כי המקלדת בצד שמאל. הריווח שומר שהכפתור לא יכסה את סוף הדף */
  css.textContent = `body{padding-bottom:58px}#rpgBack{position:fixed;z-index:10000;left:calc(8px + env(safe-area-inset-left));bottom:calc(6px + env(safe-area-inset-bottom));min-height:44px;width:auto;height:auto;display:block;padding:4px 14px;border:3px solid #1b2856;border-radius:0;background:#fff7e0;color:#1b2856;font-weight:700;font-size:16px;font-family:inherit;cursor:pointer}
@media(orientation:landscape){#rpgBack{left:auto;right:calc(8px + env(safe-area-inset-right))}}
/* בזמן תרגיל הכפתור בא אחרי המקלדת, בסוף הדף, כדי שלא יכסה מקשים */
body:has(#game.active){padding-bottom:calc(8px + env(safe-area-inset-bottom))}body:has(#game.active) #rpgBack{position:static;margin:0 auto}
.rpg{display:contents!important}#rpgBack small{display:none}.pad #rpgBack small{display:inline;font-size:.85em}.nomouse,.nomouse *{cursor:none!important}`;
  document.head.append(css); b.onclick = back; document.body.append(box); if (over) parent.postMessage('rpg-ready', '*');
  let held = true, heldB = true, home = false; // כפתור שעוד לחוץ מהמסך הקודם לא נחשב
  /* המסך הראשי, בלי חלון או סרטון מעליו */
  const atHome = () => { const q = s => document.querySelector(s); return !!q('#home.active') && !!q('#splash[hidden]') && !!q('#modal.hidden') && !q('.rov'); }, tip = b.querySelector('small');
  const mouse = on => document.documentElement.classList.toggle('nomouse', !on); // הסמן מוסתר כשמשחקים בגיים פד
  addEventListener('mousemove', e => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) mouse(true); }, true);
  setInterval(() => { let d = false, e = false; try { const l = [...navigator.getGamepads()].filter(Boolean); d = l.some(p => p.buttons[8]?.pressed); e = l.some(p => p.buttons[1]?.pressed); if (l.some(p => p.buttons.some(b => b.pressed) || p.axes.slice(0, 2).some(a => Math.abs(a) > .35))) mouse(false); } catch { } 
    /* home = היינו במסך הראשי עוד לפני הלחיצה. כך B שרק מחזיר אליו, או סוגר חלון, לא יוצא גם מהמחשב */
    if (d && !held || e && !heldB && home) back(); held = d; heldB = e; if (!e) home = atHome(); const t = home ? ' (B)' : ' (Select)'; if (tip.textContent !== t) tip.textContent = t; }, 60);
})();
