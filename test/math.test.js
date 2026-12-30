/* מריץ כל מחולל אלפי פעמים ובודק את התשובה בחישוב נפרד. הרצה: node test/math.test.js */
const M = require('../js/math.js');
const strip = s => String(s).replace(/<br>/g, ' ; ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const ev = s => { if (!/^[\d\s+−×:()]+$/.test(s)) throw Error('expr ' + s); return Function('return ' + s.replace(/−/g, '-').replace(/×/g, '*').replace(/:/g, '/'))(); };
const probs = new Map(); let total = 0, types = 0, solved = 0;
for (const [t, T] of Object.entries(M.TOPICS)) for (const sub of Object.keys(T.gen)) {
  types++; const seen = new Set();
  for (let i = 0; i < 1500; i++) {
    let q; try { q = M.make(t, T.hard.includes(sub), sub); } catch (e) { probs.set(`${t}.${sub} throws`, e.message); break; }
    total++; seen.add(q.key);
    const bad = w => probs.has(`${t}.${sub} ${w}`) || probs.set(`${t}.${sub} ${w}`, `${strip(q.prompt)} | ${strip(q.visual).slice(0, 80)} | ${q.answer} | ${strip(q.explain)} | ${JSON.stringify(q.choices?.map(c => c.value))}`);
    if (/undefined|NaN|null|\[object/.test(JSON.stringify(q))) bad('broken text');
    if (q.hints.length !== 3 || !q.explain) bad('hints');
    if (q.type === 'num') { if (!Number.isInteger(q.answer) || q.answer < 0 || (!q.time && q.answer > 1000)) bad('answer range'); if (!M.isRight(q, q.answer)) bad('own answer rejected'); }
    else { const v = q.choices.map(c => c.value), l = q.choices.map(c => strip(c.label)); if (new Set(v).size !== v.length || new Set(l).size !== l.length) bad('dup choices'); if (v.filter(x => x === q.answer).length !== 1) bad('one right'); if (v.length < 2 || (v.length < 3 && !['yes', 'no', 'g', 's'].includes(q.answer))) bad('few choices'); }
    // כל שוויון בהסבר חייב להיות נכון
    for (const m of strip(q.explain).replace(/(\d): /g, '$1 | ').matchAll(/(\d[\d\s+−×:()]*[+−×:][\d\s+−×:()]*\d\)?) = (\d+)/g)) if (!/\d:\d\d/.test(m[1]) && ev(m[1]) !== +m[2]) bad('false equation');
    // פתרון עצמאי של תרגיל שורה
    const vis = strip(q.visual).trim(); let m;
    if (q.type === 'num' && !q.time && (m = vis.match(/^([\d\s+−×:()]+) = \?$/))) { solved++; if (ev(m[1]) !== q.answer) bad('wrong answer'); }
    if (q.type === 'num' && !q.time && (m = vis.match(/^([\d\s+−×:()?]+) = (\d+)$/)) && m[1].includes('?')) { solved++; if (ev(m[1].replace('?', q.answer)) !== +m[2]) bad('wrong missing'); }
    if (['<', '>', '='].includes(q.answer) && t !== 'x') { const [a, b] = vis.replace(/ ; /g, ' ').split('?').map(ev); solved++; if ((a < b ? '<' : a > b ? '>' : '=') !== q.answer) bad('wrong cmp'); }
    if (q.answer === 'yes' || q.answer === 'no') { const [a, b] = vis.split(' = '); solved++; if ((ev(a) === +b) !== (q.answer === 'yes')) bad('wrong yes/no'); }
    // שאלה מילולית: ההסבר מסתיים בתשובה
    if (t === 'word' && q.type === 'num') { solved++; const e = strip(q.explain).match(/= (\d+)$/); if (!e || +e[1] !== q.answer) bad('story answer'); const nums = strip(q.prompt).match(/\d+/g).map(Number); for (const n of strip(q.explain).split(', ')[0].match(/\d+/g).slice(0, 2)) if (!nums.includes(+n)) bad('story number'); }
    // רק אפשרות אחת נכונה
    const target = strip(q.prompt).match(/שווה ל-(\d+)|לקבל (\d+)/); if (q.type === 'choice' && target) { solved++; const n = +(target[1] || target[2]); if (q.choices.filter(c => ev(c.value) === n).length !== 1) bad('not unique'); }
    if (sub === 'same' && q.choices.filter(c => ev(c.value) === ev(vis)).length !== 1) bad('not unique');
    if (sub === 'over') { const lim = +strip(q.prompt).match(/\d+/)[0], up = /גדולה/.test(q.prompt); if (q.choices.filter(c => up ? ev(c.value) > lim : ev(c.value) < lim).length !== 1) bad('not unique'); }
    if (/ultiple/.test(sub)) { const a = +strip(q.prompt).match(/\d+/)[0]; if (q.choices.filter(c => (c.value % a === 0) === (sub === 'multipleOf')).length !== 1) bad('not unique'); }
    if (sub === 'desc') { const n = +strip(q.prompt).match(/\d+/)[0], w = { מאות: 100, עשרות: 10, יחידות: 1 }; if (q.choices.filter(c => [...c.value.matchAll(/(\d+) (מאות|עשרות|יחידות)/g)].reduce((s, x) => s + x[1] * w[x[2]], 0) === n).length !== 1) bad('not unique'); }
    if (sub === 'ineqMul') { const [a, l] = vis.match(/\d+/g).map(Number); if (!(a * q.answer < l && a * (q.answer + 1) >= l)) bad('wrong ineq'); }
    // הרמז לא מגלה את התשובה כ"= תשובה"
    if (q.type === 'num' && q.answer > 10 && q.hints.some(h => strip(h).includes(`= ${q.answer}.`))) bad('hint leaks');
  }
  if (seen.size < 10 && !['shape', 'relation', 'clock', 'units'].includes(sub)) probs.set(`${t}.${sub} variety`, seen.size);
}
console.log(`${types} types, ${total} questions, ${solved} re-solved independently`);
for (const [k, v] of probs) console.log('PROBLEM', k, '→', v);
process.exit(probs.size ? 1 : 0);
