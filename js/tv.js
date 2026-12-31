/* הטלוויזיה בבית: כל הסרטונים, אחרי שמסיימים את המשחק. השמות והתיאורים ב-SCRIPT.tv */
const TV = (() => {
  const pic = f => f.src ? f.src + '-poster.jpg' : `video/${f.id}-wide.jpg`;
  const open = () => new Promise(done => {
    const K = SCRIPT.tv, d = h('div', 'tv'), hero = h('div', 'thero'), img = h('div', 'timg'), name = h('h3'), text = h('p'), info = h('div', 'tinfo'); let now;
    const play = async f => { const b = document.activeElement; await Film.play(f.id, f.src); if ($('#modal').hidden) return; Sound.hold(true); b?.focus({ preventScroll: true }); };
    const go = btn('▶ לנגן', () => play(now), 'red'); const show = f => { now = f; img.style.backgroundImage = `url(${pic(f)})`; name.textContent = f.name; text.textContent = f.text; };
    info.append(name, text, go); hero.append(img, info); d.append(hero);
    for (const r of K.rows) { const l = h('div', 'tline'); for (const f of r.films) { const b = btn(`<span class="tpic" style="background-image:url(${pic(f)})"><i>${f.time}</i></span><b>${f.name}</b>`, () => { show(f); play(f); }, 'tcard'); b.onfocus = b.onmouseenter = () => show(f); l.append(b); } d.append(h('h4', '', r.name), l); }
    show(K.rows[0].films[0]); Sound.hold(true); UI.modal(K.name, d, done); $('#modal .win').classList.add('tvwin'); go.focus({ preventScroll: true });
  });
  return { open };
})();
