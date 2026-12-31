/* מריץ כל סוג שאלה אלפי פעמים ובודק מבנה, תשובה וניסוח. הרצה: node test/math.test.js */
const M = require('../js/math.js');
const strip = s => String(s).replace(/<br>/g, ' ; ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/(\d),(\d{3})/g, '$1$2');
const ev = s => { if (!/^[\d\s+−×:()]+$/.test(s)) throw Error('expr ' + s); return Function('return ' + s.replace(/−/g, '-').replace(/×/g, '*').replace(/:/g, '/').replace(/\b0+(\d)/g, '$1'))(); };
const probs = new Map(), kinds = {}; let total = 0, types = 0, solved = 0;
for (const [t, T] of Object.entries(M.TOPICS)) for (const [hard, list] of [[false, T.subs], [true, T.hard]]) for (const sub of new Set(list)) {
  types++; const seen = new Set();
  for (let i = 0; i < 1000; i++) {
    let q; try { q = M.make(t, hard, sub); } catch (e) { probs.set(`${t}.${sub} throws`, e.message); break; }
    total++; seen.add(q.key); kinds[q.type] = (kinds[q.type] || 0) + 1;
    const bad = w => probs.has(`${t}.${sub} ${w}`) || probs.set(`${t}.${sub} ${w}`, `${strip(q.prompt)} | ${strip(q.visual || '').slice(0, 90)} | ${q.answer} | ${strip(q.explain)} | ${JSON.stringify(q.choices?.map(c => c.value))}`);
    if (/undefined|NaN|\[object/.test(JSON.stringify(q) + M.answerText(q))) bad('broken text');
    if (!q.hints.length || !q.explain) bad('no hint or explanation');
    if (q.type === 'num') { if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 9999) bad('answer range'); if (!M.isRight(q, q.answer)) bad('own answer rejected'); if (!q.ok && M.isRight(q, q.answer + 1)) bad('wrong answer accepted'); }
    if (q.type === 'choice') { const v = q.choices.map(c => c.value), l = q.choices.map(c => strip(c.label)); if (new Set(v).size !== v.length || new Set(l).size !== l.length) bad('duplicate choices'); if (v.length < 2 || v.filter(x => M.isRight(q, x)).length !== 1) bad('needs one right choice'); }
    if (q.type === 'table') { const w = M.tblWant(q), k = Object.keys(w).find(k => w[k]); if (!M.isRight(q, w)) bad('own table rejected'); if (M.isRight(q, { ...w, [k]: w[k] === '1' ? '2' : '1' }) || M.isRight(q, {})) bad('wrong table accepted'); if (!q.board && q.a + q.b !== q.answer) bad('wrong sum'); }
    if (q.type === 'clock') { if (!M.isRight(q, q.answer) || M.isRight(q, (q.answer + 5) % 720)) bad('clock check'); if (M.isRight(q, q.start)) bad('starts solved'); }
    if (q.type === 'draw') { const v = { acute: 45, right: 90, obtuse: 130 }; for (const k in v) if (M.isRight(q, v[k]) !== (k === q.target)) bad('draw check'); if (M.isRight(q, q.start)) bad('starts solved'); }
    // כל שוויון בהסבר חייב להיות נכון
    for (const m of strip(q.explain).replace(/(\d): /g, '$1 | ').matchAll(/(\(?\d[\d\s+−×:()]*[+−×:][\d\s+−×:()]*\d\)?) = (\d+)(?!\d|\s*[+−×:]\s*[\d(])/g)) if (!/\d:\d\d/.test(m[1])) { let v; try { v = ev(m[1]); } catch { continue; } if (v !== +m[2]) bad('false equation'); }
    // פתרון עצמאי של תרגיל שורה
    const vis = strip(q.visual || '').trim(); let m;
    if (q.type === 'num' && !q.time && (m = vis.match(/^([\d\s+−×:()]+) = \?$/))) { solved++; if (ev(m[1]) !== q.answer) bad('wrong answer'); }
    if (q.type === 'num' && !q.time && (m = vis.match(/^([\d\s+−×:()?]+) = (\d+)$/)) && m[1].split('?').length === 2) { solved++; if (ev(m[1].replace('?', q.answer)) !== +m[2]) bad('wrong missing'); }
    if (['<', '>', '='].includes(q.answer) && (m = vis.match(/^([\d\s+−×:()]+)\?([\d\s+−×:()]+)$/))) { solved++; const a = ev(m[1]), b = ev(m[2]); if ((a < b ? '<' : a > b ? '>' : '=') !== q.answer) bad('wrong comparison'); }
  }
  if (seen.size < 6) probs.set(`${t}.${sub} variety`, seen.size);
}
console.log(`${types} types, ${total} questions, ${solved} re-solved independently`, JSON.stringify(kinds));
for (const [k, v] of probs) console.log('PROBLEM', k, '→', v);
process.exit(probs.size ? 1 : 0);
