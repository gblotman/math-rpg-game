/* הקומיקסים בספרייה. מסך גדול: כל ארבע הקוביות יחד. טלפון: דף אחד רחב שגוררים הצידה. המילים ב-SCRIPT.comics.
   אין מעבר לקומיקס אחר מכאן: כדי לקרוא עוד אחד הולכים למדף שלו */
const Comics = (() => {
  const MIN = 285, GAP = 10; let fit = null;
  const cell = (c, i) => {
    const f = h('figure', 'cp'), m = h('img'); m.src = `comics/${c.id}-${i + 1}.webp`; m.alt = ''; m.draggable = false; f.append(m);
    for (const [who, t, x, y, tail] of c.panels[i]) { const b = h('p', 'cb'); b.textContent = t; if (t.includes('\n')) b.style.textAlign = 'start'; b.setAttribute('aria-label', `${who}: ${t.replace(/\n/g, ' ')}`); b.style.cssText += `;right:${x}cqw;top:${y}cqw;--t:${tail - x}cqw`; f.append(b); } return f;
  };
  function open(n) {
    return new Promise(done => {
      const all = SCRIPT.comics, c = all[n], d = h('div', 'body comic'), grid = h('div', 'cgrid'), side = h('div', 'cside'), luck = h('p', 'luck', `<b>רובוטי מנבא:</b> ${c.luck}`), num = h('p', 'cnum'), nav = h('div', 'row'), close = btn('סגירה', () => UI.closeModal(), 'red'), cells = [0, 1, 2, 3].map(k => cell(c, k));
      let one = null, goal = null, quiet;
      /* בטלפון כל הקומיקס הוא דף אחד רחב: רואים את הקובייה הראשונה וקצה של הבאה, וגוררים את הדף ימינה */
      /* המקומות שבהם קובייה עומדת באמצע, מתחילת הדף (0) ועד סופו. חצים ומקל עוברים למקום הבא, גם אם גררו באמצע */
      const mid = e => { const r = e.getBoundingClientRect(); return r.left + r.width / 2; };
      const go = s => {
        if (!one) return; const at = goal ?? -grid.scrollLeft, max = grid.scrollWidth - grid.clientWidth, l = [...cells, luck].map(e => Math.max(0, Math.min(max, mid(grid) - mid(e) - grid.scrollLeft)));
        const to = s > 0 ? l.find(x => x > at + 20) ?? max : l.reverse().find(x => x < at - 20) ?? 0; goal = to; grid.scrollTo({ left: -to, behavior: 'smooth' });
      };
      grid.onscroll = () => { if (one && Math.abs(grid.scrollLeft) > 30) num.classList.add('hid'); clearTimeout(quiet); quiet = setTimeout(() => { goal = null; }, 160); };
      grid.addEventListener('step', e => go(e.detail)); d.onkeydown = e => { const s = { ArrowLeft: 1, ArrowRight: -1 }[e.code]; if (s) { e.preventDefault(); go(s); } };
      /* גרירה מעבר לקצה הדף: בלי זה הדפדפן מבין אותה כ"אחורה" ויוצא מהמשחק */
      let tx = 0; grid.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
      grid.addEventListener('touchmove', e => { if (!one || !e.cancelable) return; const dx = e.touches[0].clientX - tx, at = Math.abs(grid.scrollLeft), max = grid.scrollWidth - grid.clientWidth; if (dx > 0 ? at >= max - 12 : at <= 2) e.preventDefault(); }, { passive: false });
      /* עכבר גורר כמו אצבע. האצבע עצמה גוללת לבד */
      let from = null; grid.onpointerdown = e => { if (one && e.pointerType === 'mouse') { from = [e.clientX, grid.scrollLeft]; grid.setPointerCapture(e.pointerId); grid.classList.add('drag'); } }; grid.onpointermove = e => { if (from) grid.scrollLeft = from[1] - (e.clientX - from[0]); }; grid.onpointerup = grid.onpointercancel = () => { if (from) { from = null; grid.classList.remove('drag'); } };
      /* בוחרים את הסידור שבו הקוביות הכי גדולות. אם גם אז הן קטנות מדי לקריאה, עוברים לדף שגוררים */
      fit = () => {
        const z = document.documentElement.classList.contains('big') ? +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1 : 1, W = innerWidth / z - 60, low = innerHeight / z < 480, H = innerHeight / z - (low ? 98 : 250), a = Math.min((W - 3 * GAP) / 4, H), b = Math.min((W - GAP) / 2, (H - GAP) / 2), was = one;
        one = Math.max(a, b) * z < MIN; const s = Math.floor(one ? low ? Math.min(innerHeight / z - 122, W * .7) : Math.min(W * .9, H, 560) : Math.max(a, b)); d.classList.toggle('low', one && low); d.classList.toggle('one', one); grid.style.setProperty('--s', s + 'px'); grid.style.gridTemplateColumns = one ? '' : `repeat(${a >= b ? 4 : 2},${s}px)`;
        if (was !== one) { grid.classList.toggle('strip', one); num.classList.remove('hid'); num.textContent = one ? 'גוררים את הדף ימינה כדי להמשיך' : `קומיקס ${n + 1} מתוך ${all.length}`; if (one) { const page = h('div', 'cpage'); page.append(...cells, luck); grid.replaceChildren(page); } else { grid.replaceChildren(...cells); num.after(luck); } goal = null; grid.scrollLeft = 0; }
      };
      nav.append(close); side.append(num, luck, nav); d.append(grid, side); UI.modal(c.name, d, () => { removeEventListener('resize', fit); clearTimeout(quiet); fit = null; done(); }); $('#modal .win').classList.add('comicwin'); fit(); addEventListener('resize', fit); d.tabIndex = -1; (close.offsetParent ? close : d).focus({ preventScroll: true });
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
