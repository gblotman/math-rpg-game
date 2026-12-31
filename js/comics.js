/* הקומיקסים בספרייה. מסך גדול: כל ארבע הקוביות יחד. טלפון: קובייה אחת בכל פעם, גדולה ככל האפשר. המילים ב-SCRIPT.comics.
   אין מעבר לקומיקס אחר מכאן: כדי לקרוא עוד אחד הולכים למדף שלו */
const Comics = (() => {
  const MIN = 285, GAP = 10; let fit = null;
  const cell = (c, i) => {
    const f = h('figure', 'cp'), m = h('img'); m.src = `comics/${c.id}-${i + 1}.webp`; m.alt = ''; m.draggable = false; f.append(m);
    for (const [who, t, x, y, tail] of c.panels[i]) { const b = h('p', 'cb'); b.textContent = t; if (t.includes('\n')) b.style.textAlign = 'start'; b.setAttribute('aria-label', `${who}: ${t.replace(/\n/g, ' ')}`); b.style.cssText += `;right:${x}cqw;top:${y}cqw;--t:${tail - x}cqw`; f.append(b); } return f;
  };
  function open(n) {
    return new Promise(done => {
      const all = SCRIPT.comics, d = h('div', 'body comic'), grid = h('div', 'cgrid'), side = h('div', 'cside'), luck = h('p', 'luck'), num = h('p', 'cnum'), nav = h('div', 'row'); let i = 0, one = null;
      const last = () => !one || i === 3, back = btn('אחורה', () => go(-1), 'alt'), next = btn('', () => last() ? UI.closeModal() : go(1), 'red');
      const go = s => { const to = i + s; if (!one || to < 0 || to > 3) return; i = to; show(); };
      function show() {
        const c = all[n]; $('.comicwin h2').textContent = c.name; grid.replaceChildren(...(one ? [cell(c, i)] : [0, 1, 2, 3].map(k => cell(c, k)))); luck.innerHTML = `<b>רובוטי מנבא:</b> ${c.luck}`; luck.classList.toggle('hid', one && i < 3);
        num.textContent = one ? `קובייה ${i + 1} מתוך 4` : `קומיקס ${n + 1} מתוך ${all.length}`; back.hidden = !one; back.disabled = !i; if (back.disabled && document.activeElement === back) next.focus({ preventScroll: true }); next.textContent = last() ? 'סגירה' : 'הלאה';
      }
      /* בוחרים את הסידור שבו הקוביות הכי גדולות. אם גם אז הן קטנות מדי לקריאה, מציגים אחת */
      fit = () => {
        const z = document.documentElement.classList.contains('big') ? +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1 : 1, W = innerWidth / z - 60, low = innerHeight / z < 480, H = innerHeight / z - (low ? 98 : 250), a = Math.min((W - 3 * GAP) / 4, H), b = Math.min((W - GAP) / 2, (H - GAP) / 2), was = one;
        one = Math.max(a, b) * z < MIN; const lone = low ? Math.min(H, W * .56) : Math.min(W, H, 620), s = Math.floor(one ? lone : Math.max(a, b)); d.classList.toggle('low', one && low); d.classList.toggle('one', one); grid.style.setProperty('--s', s + 'px'); grid.style.gridTemplateColumns = `repeat(${one ? 1 : a >= b ? 4 : 2},${s}px)`; if (was !== one) { i = 0; show(); }
      };
      nav.append(next, back); side.append(num, luck, nav); d.append(grid, side); UI.modal(all[n].name, d, () => { removeEventListener('resize', fit); fit = null; done(); }); $('#modal .win').classList.add('comicwin'); fit(); addEventListener('resize', fit); next.focus({ preventScroll: true });
      grid.onclick = () => { if (!last()) { Sound.play('tap'); go(1); } }; d.onkeydown = e => { const s = { ArrowLeft: 1, ArrowRight: -1 }[e.code]; if (s) { e.preventDefault(); go(s); } };
    });
  }
  /* הספרייה בבית: אחרי הסיום כל הקומיקסים על מדף אחד, ובוחרים לפי הכריכה */
  function shelf() {
    return new Promise(done => {
      const d = h('div', 'body covers'); let pick = -1;
      SCRIPT.comics.forEach((c, i) => { const b = btn(`<img src="comics/${c.id}-1.webp" alt="" draggable="false"><b>${c.name}</b>`, () => { pick = i; UI.closeModal(); }, 'alt cover'); d.append(b); });
      UI.modal('הספרייה של רובוטי', d, async () => { if (pick >= 0) { await open(pick); await shelf(); } done(); }); d.firstChild.focus({ preventScroll: true });
    });
  }
  return { open, shelf };
})();
