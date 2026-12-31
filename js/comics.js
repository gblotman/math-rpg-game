/* הקומיקסים בספרייה. מסך גדול: כל ארבע הקוביות יחד. טלפון: קובייה אחת בכל פעם, גדולה ככל האפשר. המילים ב-SCRIPT.comics */
const Comics = (() => {
  const MIN = 285, GAP = 10; let fit = null;
  const cell = (c, i) => {
    const f = h('figure', 'cp'), m = h('img'); m.src = `comics/${c.id}-${i + 1}.webp`; m.alt = ''; m.draggable = false; f.append(m);
    for (const [who, t, x, y, tail] of c.panels[i]) { const b = h('p', 'cb'); b.textContent = t; if (t.includes('\n')) b.style.textAlign = 'start'; b.setAttribute('aria-label', `${who}: ${t.replace(/\n/g, ' ')}`); b.style.cssText += `;right:${x}cqw;top:${y}cqw;--t:${tail - x}cqw`; f.append(b); } return f;
  };
  function open(n) {
    return new Promise(done => {
      const all = SCRIPT.comics, d = h('div', 'body comic'), grid = h('div', 'cgrid'), side = h('div', 'cside'), luck = h('p', 'luck'), num = h('p', 'cnum'), nav = h('div', 'row'); let i = 0, one = null;
      const back = btn('הקודם', () => go(-1), 'alt'), next = btn('הבא', () => go(1), 'red');
      const go = s => { if (one) { i += s; if (i > 3) { i = 0; n++; } else if (i < 0) { i = 3; n--; } } else n += s; n = (n + all.length) % all.length; show(); };
      function show() {
        const c = all[n]; $('.comicwin h2').textContent = c.name; grid.replaceChildren(...(one ? [cell(c, i)] : [0, 1, 2, 3].map(k => cell(c, k)))); luck.innerHTML = `<b>רובוטי מנבא:</b> ${c.luck}`; luck.classList.toggle('hid', one && i < 3);
        num.textContent = one ? `קובייה ${i + 1} מתוך 4` : `קומיקס ${n + 1} מתוך ${all.length}`; back.textContent = one && i ? 'אחורה' : 'הקומיקס הקודם'; next.textContent = one && i < 3 ? 'הלאה' : 'הקומיקס הבא';
      }
      /* בוחרים את הסידור שבו הקוביות הכי גדולות. אם גם אז הן קטנות מדי לקריאה, מציגים אחת */
      fit = () => {
        const z = document.documentElement.classList.contains('big') ? +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1 : 1, W = innerWidth / z - 60, low = innerHeight / z < 480, H = innerHeight / z - (low ? 98 : 250), a = Math.min((W - 3 * GAP) / 4, H), b = Math.min((W - GAP) / 2, (H - GAP) / 2), was = one;
        one = Math.max(a, b) * z < MIN; const lone = low ? Math.min(H, W * .56) : Math.min(W, H, 620), s = Math.floor(one ? lone : Math.max(a, b)); d.classList.toggle('low', one && low); d.classList.toggle('one', one); grid.style.setProperty('--s', s + 'px'); grid.style.gridTemplateColumns = `repeat(${one ? 1 : a >= b ? 4 : 2},${s}px)`; if (was !== one) { i = 0; show(); }
      };
      nav.append(next, back); side.append(num, luck, nav); d.append(grid, side); UI.modal(all[n].name, d, () => { removeEventListener('resize', fit); fit = null; done(); }); $('#modal .win').classList.add('comicwin'); fit(); addEventListener('resize', fit); next.focus({ preventScroll: true });
      grid.onclick = () => { if (one) { Sound.play('tap'); go(1); } }; d.onkeydown = e => { const s = { ArrowLeft: 1, ArrowRight: -1 }[e.code]; if (s) { e.preventDefault(); Sound.play('tap'); go(s); } };
    });
  }
  return { open };
})();
