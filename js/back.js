/* נטען בתוך העותק של "פרופסור רובוטי" (gimel-math-t2/), ומוסיף לו כפתור חזרה למשחק הזה.
   Select בגיים פד עושה את אותו הדבר. הבנייה מוסיפה את השורה שטוענת את הקובץ */
(() => {
  const over = window.name === 'rpg-computer' && parent !== window; // נפתח מעל המשחק, ולא במקומו
  const back = () => { if (over) parent.postMessage('rpg-back', '*'); else location.replace('../index.html'); };
  const b = document.createElement('button'); b.type = 'button'; b.id = 'rpgBack'; b.textContent = 'יציאה מהמחשב';
  const css = document.createElement('style');
  /* לאורך: בצד שמאל, מול כפתור האישור. לרוחב: בצד ימין, כי המקלדת בצד שמאל. הריווח שומר שהכפתור לא יכסה את סוף הדף */
  css.textContent = `#rpgBack{position:fixed;z-index:10000;left:calc(8px + env(safe-area-inset-left));bottom:calc(6px + env(safe-area-inset-bottom));min-height:44px;padding:4px 14px;border:3px solid #1b2856;border-radius:0;background:#fff7e0;color:#1b2856;font-weight:700;font-size:16px;font-family:inherit;cursor:pointer}
@media(orientation:landscape){#rpgBack{left:auto;right:calc(8px + env(safe-area-inset-right))}}body{padding-bottom:58px}`;
  document.head.append(css); b.onclick = back; document.body.append(b); if (over) parent.postMessage('rpg-ready', '*');
  let held = true; // Select שעוד לחוץ מהמסך הקודם לא נחשב
  setInterval(() => { let d = false; try { d = [...navigator.getGamepads()].some(p => p && p.buttons[8]?.pressed); } catch { } if (d && !held) back(); held = d; }, 60);
})();
