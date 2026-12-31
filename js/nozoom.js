/* זום קבוע: בלי צביטה, בלי הקשה כפולה ובלי Ctrl עם הגלגלת או עם פלוס ומינוס. Ctrl+0 נשאר, כדי שאפשר יהיה לחזור ל-100% */
(() => {
  const stop = e => { if (e.cancelable) e.preventDefault(); }, on = (n, f) => document.addEventListener(n, f, { passive: false, capture: true });
  on('gesturestart', stop); on('gesturechange', stop); // ספארי לא מכבד את ההגדרה שבראש הדף
  on('touchmove', e => { if (e.touches.length > 1 && !e.target.closest?.('#touch')) stop(e); });
  on('wheel', e => { if (e.ctrlKey || e.metaKey) stop(e); });
  on('keydown', e => { if ((e.ctrlKey || e.metaKey) && (/^[-+=_]$/.test(e.key) || /^(Equal|Minus|NumpadAdd|NumpadSubtract)$/.test(e.code))) stop(e); });
  const m = document.querySelector('meta[name=viewport]'); if (m && !/user-scalable/.test(m.content)) m.content += ', minimum-scale=1, maximum-scale=1, user-scalable=no';
  document.documentElement.style.touchAction = 'pan-x pan-y';
})();
