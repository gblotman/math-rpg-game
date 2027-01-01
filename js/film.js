/* סרטונים במסך מלא: video/<שם>-wide.mp4 לרוחב ו-video/<שם>-tall.mp4 לאורך. הקוד שמצייר אותם נמצא ב-tools/intro */
const Film = (() => {
  const KEY = 'raanana-math-rpg-seen-'; let now;
  const seen = n => { try { return !!localStorage.getItem(KEY + n); } catch { return false; } }, mark = n => { try { localStorage.setItem(KEY + n, '1'); } catch { } };
  /* מחזיר Promise שנפתר כשהסרטון נגמר, או כשמדלגים עליו. src = סרטון שיש לו רק גרסה אחת. סרטון הסיום מוקרן על מסך של טלוויזיה ישנה */
  function play(name, src) {
    if (now) return now.done; let finish; const done = new Promise(r => { finish = r; }), box = h('div'), v = h('video'); box.id = 'film'; box.tabIndex = -1; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'סרטון');
    const set = name === 'ending' ? h('div', 'tvset', '<i class="ant"></i><div class="tube"></div><div class="knobs"><i></i><i></i><b></b><u></u></div>') : null; if (set) box.classList.add('room');
    /* הטלוויזיה גדולה ככל האפשר, והמסך שלה תמיד ביחס של הסרטון */
    const frame = t => { const W = innerWidth, H = innerHeight, b = Math.round(Math.max(10, Math.min(W, H) * .032)), k = t ? 9 / 16 : 16 / 9, top = Math.max(b * 2.3, t ? 58 : 0) /* האנטנה, ובטלפון לאורך גם הכפתור דלג */, w = Math.floor(Math.min(W - 2 * b - 20, (H - b * 4.6 - 16 - top) * k)); set.style.cssText = `--b:${b}px;--w:${w}px;--h:${Math.floor(w / k)}px;--top:${top}px`; };
   
    const o = Save.load()?.opts || Sound.opt; v.playsInline = true; v.setAttribute('playsinline', ''); v.muted = !o.sfx && !o.music; v.volume = Math.max(o.sfx ? o.sv : 0, o.music ? o.mv : 0) / 100; let tall = null;
    const end = () => { if (!now) return; now = null; mark(name); removeEventListener('resize', fit); box.classList.add('out'); v.pause(); for (const e of [$('#title'), $('#battle')]) e.inert = false; setTimeout(() => { box.remove(); v.removeAttribute('src'); v.load(); Sound.hold(false); finish(); }, 250); };
    const go = btn('▶', () => start(), 'gold play'), skip = btn('דלג', end, 'skip'); go.setAttribute('aria-label', 'לנגן את הסרטון'); go.hidden = true;
    const start = () => { go.hidden = true; v.play().catch(e => { if (now && e.name === 'NotAllowedError') { go.hidden = false; go.focus({ preventScroll: true }); } }); }; // הדפדפן לא מרשה צליל לפני לחיצה ראשונה
    /* כשמסובבים את הטלפון עוברים לסרטון השני, מאותה נקודה. חותכים קצת מהקצוות כדי למלא את המסך, ואם צריך לחתוך יותר מדי משאירים שוליים */
    const fit = () => { const W = innerWidth, H = innerHeight, t = H > W, r = W / H / (t ? 9 / 16 : 16 / 9); v.style.objectFit = Math.min(r, 1 / r) > .79 ? 'cover' : 'contain'; if (src) v.style.objectFit = 'contain'; if (set) { v.style.objectFit = 'cover'; frame(t); } if (t === tall || src && tall !== null) return; const at = tall === null ? 0 : v.currentTime, was = tall === null || !v.paused; tall = t; const f = src || `video/${name}-${t ? 'tall' : 'wide'}`; v.poster = f + (src ? '-poster.jpg' : '.jpg'); v.src = f + '.mp4'; if (at) v.addEventListener('loadedmetadata', () => { v.currentTime = at; }, { once: true }); if (was) start(); };
    now = { done, end, press: () => go.hidden ? end() : start() }; Sound.hold(true); for (const e of [$('#title'), $('#battle')]) e.inert = true; v.onended = end; v.onerror = () => { if (v.error) end(); }; if (set) { set.querySelector('.tube').append(v); box.append(set, go, skip); } else box.append(v, go, skip); document.body.append(box); box.focus({ preventScroll: true }); addEventListener('resize', fit); fit(); return done;
  }
  addEventListener('keydown', e => { if (!now) return; e.stopImmediatePropagation(); if (['Escape', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); if (e.repeat) return; if (e.code === 'Escape') now.end(); else now.press(); } }, true);
  return { play, seen, get on() { return !!now; }, end: () => now?.end(), press: () => now?.press() };
})();
