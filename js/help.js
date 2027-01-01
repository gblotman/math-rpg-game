/* חלון העזרה, ממסך הפתיחה ומהתפריט: מטרת המשחק, המקשים, ומה מתרגלים עם כל יצור. המילים של המטרה ושל המקשים ב-SCRIPT.help.
   היצורים והנושאים נלקחים מ-SCRIPT.foes ומ-MathQ.TOPICS, ולכן שינוי שם מופיע גם כאן */
const Help = (() => {
  /* המכשיר שמשחקים בו עכשיו ראשון */
  const order = () => { const c = document.body.classList, me = c.contains('gpad') ? 'pad' : c.contains('touch') ? 'touch' : 'keys'; return [me, ...['keys', 'pad', 'touch'].filter(k => k !== me)]; };
  const keys = () => order().map(k => { const g = SCRIPT.help[k], s = h('section', 'hkeys'), l = h('dl'); s.append(h('h3', '', g.name), l); for (const [what, ...how] of g.rows) l.append(h('dt', '', what), h('dd', '', how.map(x => `<kbd>${x}</kbd>`).join(' '))); return s; });
  const goal = () => {
    const l = h('div', 'list hgoal'); SCRIPT.help.goal.forEach(([art, t, s], i) => { const r = h('div', 'item'), pic = h('span', 'hpic'); pic.append(art === 'star' ? icon('star', 44) : spriteEl(Art.mon(art), art === 'test' ? 1.2 : 1.5)); r.append(pic, h('div', '', `<b>${i + 1}. ${t}</b><p>${s}</p>`)); l.append(r); });
    return [l, h('p', 'hend', SCRIPT.help.goalEnd)];
  };
  const foes = () => {
    const l = h('div', 'list'), all = Object.keys(MathQ.TOPICS).length;
    for (const f of Object.values(SCRIPT.foes).sort((a, b) => a.topics.length - b.topics.length || !!a.boss - !!b.boss)) {
      const T = f.topics.map(t => MathQ.TOPICS[t]), r = h('div', 'item'), pic = h('span', 'hpic'); pic.append(spriteEl(Art.mon(f.m), 1.5));
      r.append(pic, h('div', '', `<b>${f.name}</b><span>${T.length === all ? SCRIPT.help.all : T.map(t => t.name).join(', ')}</span>${T.length === 1 ? `<small>${T[0].sub}</small>` : ''}`)); l.append(r);
    }
    return [h('p', '', SCRIPT.help.foes), l];
  };
  function open(done) {
    const d = h('div', 'body help2'), tabs = h('div', 'btabs three'), page = h('div', 'hpage'), P = [['מטרה', goal], ['מקשים', keys], ['מפלצות', foes]];
    const show = n => { page.replaceChildren(...P[n][1]()); [...tabs.children].forEach((b, k) => { b.className = 'btn ' + (k === n ? 'gold' : 'alt'); b.setAttribute('aria-pressed', k === n); }); };
    tabs.append(...P.map(([t], n) => btn(t, () => show(n)))); d.append(tabs, page); UI.modal('עזרה', d, done); $('#modal .win').classList.add('helpwin'); show(0); tabs.firstChild.focus({ preventScroll: true });
  }
  return { open };
})();
