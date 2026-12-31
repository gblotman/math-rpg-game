/* המשחק כאפליקציה: התקנה מהדפדפן, ויציאה כשהוא מותקן (PWA) או בגרסת המחשב (Electron) */
const App = (() => {
  const KEY = 'raanana-math-rpg-app', electron = /Electron/.test(navigator.userAgent); let prompt, onChange;
  /* start_url במניפסט מוסיף ‎?app. לא בודקים מסך מלא, כי גם דפדפן רגיל יכול להיות במסך מלא. הסימון נשמר כדי לשרוד מעבר למחשבים וחזרה */
  const installed = () => { let s = null; try { if (new URLSearchParams(location.search).has('app')) sessionStorage.setItem(KEY, '1'); s = sessionStorage.getItem(KEY); } catch { } return !!s || new URLSearchParams(location.search).has('app') || navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; };
  const own = electron || installed();
  function quit() { window.close(); setTimeout(() => UI.toast('המשחק נשמר. אפשר לסגור את החלון'), 500); } // יש מכשירים שלא מרשים לאפליקציה לסגור את עצמה
  async function install() { const p = prompt; if (!p) return; prompt = null; try { await p.prompt(); await p.userChoice; } catch { } onChange?.(); }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; onChange?.(); });
  addEventListener('appinstalled', () => { prompt = null; onChange?.(); UI.toast('המשחק הותקן'); });
  return { own, quit, install, get canInstall() { return !!prompt && !own; }, set onChange(f) { onChange = f; } };
})();
