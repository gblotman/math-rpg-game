/* מנוע השאלות. כל מחולל מחזיר אובייקט שאלה לפי החומר ב-gimel-math-material.md:
   {type:'num'|'choice', key, prompt, visual, answer, hints[3], explain, topic, sub, hard}
   שאלת שעה: time:true, answer = שעה*100+דקות, exact = חייב להתאים בדיוק לשעון 24.  */
const MathQ = (() => {
  const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = a => a[R(0, a.length - 1)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uniq = a => [...new Set(a)];
  /* מגריל שוב ושוב עד שהתנאי מתקיים */
  const until = (make, ok) => { for (let i = 0; i < 5000; i++) { const v = make(); if (ok(v)) return v; } throw new Error('until: ' + make); };

  const eq = s => `<span class="eq" dir="ltr">${s}</span>`;
  const big = v => { const s = String(v); return `<div class="bignum${s.replace(/<[^>]+>/g, '').length > 13 ? ' long' : ''}" dir="ltr">${s}</div>`; };
  const Q = '<span class="slot">?</span>';
  const hl = s => `<span class="hl">${s}</span>`;

  const num = o => ({ type: 'num', visual: '', ...o });
  const opt = v => typeof v === 'object' ? v : { label: typeof v === 'number' || /^[\d\s×:+−<>=?()]+$/.test(v) ? eq(String(v).replace(/</g, '&lt;').replace(/>/g, '&gt;')) : v, value: v };
  const choice = (o, right, wrong, n = 4) => {
    const w = shuffle(uniq(wrong).filter(x => x !== right)).slice(0, n - 1);
    return { type: 'choice', visual: '', ...o, answer: right, choices: shuffle([right, ...w]).map(opt) };
  };
  /* אפשרויות בסדר קבוע */
  const fixed = (o, right, list) => ({ type: 'choice', visual: '', ...o, answer: right, choices: list.map(opt) });
  const yesNo = (o, isYes, yes = 'כן', no = 'לא') => fixed(o, isYes ? 'yes' : 'no', [{ label: yes, value: 'yes' }, { label: no, value: 'no' }]);
  const cmpQ = (o, a, b) => fixed(o, a < b ? '<' : a > b ? '>' : '=', ['<', '=', '>']);

  /* ---------- מספרים במילים ---------- */
  const ONES = ['אפס', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר', 'אחת עשרה', 'שתים עשרה', 'שלוש עשרה', 'ארבע עשרה', 'חמש עשרה', 'שש עשרה', 'שבע עשרה', 'שמונה עשרה', 'תשע עשרה'];
  const TENS = ['', '', 'עשרים', 'שלושים', 'ארבעים', 'חמישים', 'שישים', 'שבעים', 'שמונים', 'תשעים'];
  const HUND = ['', 'מאה', 'מאתיים', 'שלוש מאות', 'ארבע מאות', 'חמש מאות', 'שש מאות', 'שבע מאות', 'שמונה מאות', 'תשע מאות'];
  function words(n) {
    const h = Math.floor(n / 100), r = n % 100, p = [];
    if (h) p.push(HUND[h]);
    if (r && r < 20) p.push(ONES[r]);
    else if (r) { p.push(TENS[Math.floor(r / 10)]); if (r % 10) p.push(ONES[r % 10]); }
    if (!p.length) return 'אפס';
    return p.length === 1 ? p[0] : p.slice(0, -1).join(' ') + ' ו' + p[p.length - 1];
  }
  const D = n => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
  const PL = ['מאות', 'עשרות', 'יחידות'];
  const amount = (n, i) => n === 1 ? ['מאה אחת', 'עשרת אחת', 'יחידה אחת'][i] : `${n} ${PL[i]}`;
  const vav = s => (/^\d/.test(s) ? 'ו-' : 'ו') + s;
  const listHe = a => a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ' ' + vav(a[a.length - 1]);

  /* ---------- המבנה העשרוני ---------- */
  const digits3 = () => until(() => R(123, 987), n => { const d = D(n); return !d.includes(0) && new Set(d).size === 3; });
  const PVH = 'מימין לשמאל: יחידות, עשרות, מאות.';
  const swaps = n => { const [a, b, c] = D(n); return uniq([a * 100 + c * 10 + b, b * 100 + a * 10 + c, c * 100 + b * 10 + a, n + 10, n - 10, n + 100, n - 1].filter(x => x > 0 && x < 1000 && x !== n)); };
  const pmQ = (n, d, up) => num({
    key: `pm${n}${up ? '+' : '-'}${d}`, visual: big(n),
    prompt: d === 1 ? `איזה מספר בא מיד ${hl(up ? 'אחרי' : 'לפני')} המספר הזה?` : `איזה מספר ${hl((up ? 'גדול' : 'קטן') + ' ב-' + d)} מהמספר הזה?`,
    answer: up ? n + d : n - d,
    hints: [up ? 'המספר גדל, אז מוסיפים.' : 'המספר קטן, אז מורידים.', `מה משתנה: ${d === 1 ? 'היחידות' : d === 10 ? 'העשרות' : 'המאות'}. אם אין מקום, עוברים לטור הבא.`, `פתרו: ${eq(`${n} ${up ? '+' : '−'} ${d}`)}`],
    explain: eq(`${n} ${up ? '+' : '−'} ${d} = ${up ? n + d : n - d}`)
  });
  const composeQ = (n, order) => {
    const d = D(n), parts = order.filter(i => d[i]).map(i => amount(d[i], i));
    return num({
      key: 'co' + n + order, prompt: `איזה מספר בנוי מ: ${hl(listHe(parts))}?`, answer: n,
      hints: ['כותבים קודם מאות, אחר כך עשרות ובסוף יחידות.', 'שימו לב! הסדר בשאלה לא תמיד מסודר, ולפעמים חסר מקום. במקום ריק כותבים 0.', `מתחילים מהמאות: ${amount(d[0], 0)}.`],
      explain: `${eq([d[0] * 100, d[1] * 10, d[2]].join(' + ') + ' = ' + n)}`
    });
  };
  const pv = {
    digit() { const n = R(101, 999), i = R(0, 2); return num({ key: 'di' + n + i, prompt: `מהי ${hl('ספרת ה' + PL[i])} במספר?`, visual: big(n), answer: D(n)[i], hints: ['לכל ספרה יש מקום משלה במספר.', PVH, `מתחילים מימין וסופרים: ${['המקום השלישי', 'המקום השני', 'המקום הראשון'][i]}.`], explain: `במספר ${n} ספרת ה${PL[i]} היא ${D(n)[i]}.` }); },
    compose() { const n = until(() => R(101, 989), n => D(n).filter(x => x).length > 1); return composeQ(n, Math.random() < .5 ? [0, 1, 2] : shuffle([0, 1, 2])); },
    value() { const n = digits3(), i = R(0, 2), d = D(n)[i], m = [100, 10, 1][i]; return num({ key: 'va' + n + i, prompt: `מה ${hl('הערך')} של הספרה ${d} במספר?`, visual: big(n), answer: d * m, hints: ['ספרה היא הסימן. ערך הוא כמה היא שווה במקום שלה.', `הספרה ${d} נמצאת במקום של ה${PL[i]}.`, `כמה הן ${amount(d, i)}?`], explain: `${amount(d, i)}: ${eq(`${d} × ${m} = ${d * m}`)}` }); },
    expand() { const n = digits3(), d = D(n), p = [d[0] * 100, d[1] * 10, d[2]], s = (Math.random() < .5 ? p : shuffle(p)).join(' + '); return num({ key: 'ex' + s, prompt: 'איזה מספר מתקבל?', visual: big(`${s} = ${Q}`), answer: n, hints: ['כל חלק מספר לנו על מקום אחר במספר.', 'מחפשים את המאות, אחר כך את העשרות ואחר כך את היחידות.', `המאות הן ${p[0]}. עכשיו מוסיפים את העשרות.`], explain: eq(`${p.join(' + ')} = ${n}`) }); },
    blocks() { const h = R(1, 3), t = R(0, 9), u = R(1, 9), n = h * 100 + t * 10 + u; return num({ key: 'bl' + n, prompt: 'איזה מספר מוצג בקוביות?', visual: blocks(h, t, u), answer: n, hints: ['ריבוע גדול הוא 100, עמודה היא 10, קובייה קטנה היא 1.', 'סופרים כל סוג בנפרד. אם אין עמודות, ספרת העשרות היא 0.', `יש ${amount(h, 0)}. עכשיו סופרים עמודות.`], explain: eq(`${h * 100} + ${t * 10} + ${u} = ${n}`) }); },
    compare() { const a = digits3(), b = Math.random() < .15 ? a : pick(swaps(a)); return cmpQ({ key: `cp${a}_${b}`, prompt: 'איזה סימן מתאים?', visual: big(`${a} ${Q} ${b}`), hints: ['קודם משווים מאות. אם הן שוות, עוברים לעשרות, ואז ליחידות.', 'הפה הפתוח של הסימן פונה למספר הגדול.', `המאות: ${D(a)[0]} מול ${D(b)[0]}.`], explain: a === b ? `המספרים שווים: ${eq(`${a} = ${b}`)}` : eq(`${a} ${a < b ? '&lt;' : '&gt;'} ${b}`) }, a, b); },
    plusminus() { const d = pick([1, 10, 100]), up = Math.random() < .5, n = d === 1 ? R(11, 98) * 10 + (up ? 9 : 0) : d === 10 ? R(2, 8) * 100 + (up ? 90 : 0) + R(0, 9) : R(201, 889); return pmQ(n, d, up); },
    build() { const ds = until(() => [R(0, 9), R(0, 9), R(0, 9)], a => new Set(a).size === 3), g = Math.random() < .5, all = []; for (const a of ds) for (const b of ds) for (const c of ds) if (a && a !== b && b !== c && a !== c) all.push(a * 100 + b * 10 + c); const n = g ? Math.max(...all) : Math.min(...all); return num({ key: 'bu' + ds + g, prompt: `מהו המספר התלת-ספרתי ${hl(g ? 'הגדול' : 'הקטן')} ביותר שאפשר לבנות מהספרות? (כל ספרה פעם אחת)`, visual: big(ds.map(x => `<span class="card">${x}</span>`).join(' ')), answer: n, hints: ['ספרת המאות משפיעה הכי הרבה.', g ? 'כדי לקבל מספר גדול, שמים את הספרה הגדולה במאות.' : 'כדי לקבל מספר קטן, שמים ספרה קטנה במאות. אבל 0 לא יכול להיות ראשון!', `ספרת המאות היא ${D(n)[0]}.`], explain: `מסדרים מ${g ? 'הגדולה לקטנה' : 'הקטנה לגדולה'}${!g && ds.includes(0) ? ', ורק 0 לא יכול להיות ראשון' : ''}: ${eq(n)}` }); },
    words() { const n = R(101, 999); return num({ key: 'wd' + n, prompt: `כתבו בספרות: ${hl(words(n))}`, answer: n, hints: ['מקשיבים למילים: מה אומרות המאות?', 'אם לא שומעים עשרות, כותבים 0 במקום שלהן.', `ספרת המאות היא ${D(n)[0]}.`], explain: `${words(n)} = ${eq(n)}` }); },
    toWords() { const n = R(101, 999), w = swaps(n).concat(D(n)[2] && !D(n)[1] ? [D(n)[0] * 100 + D(n)[2] * 10] : []).map(words); return choice({ key: 'tw' + n, prompt: 'איך כותבים את המספר במילים?', visual: big(n), hints: ['מתחילים מהמאות.', 'עכשיו העשרות והיחידות.', 'בודקים כל תשובה מילה אחרי מילה. יש תשובות דומות מאוד!'], explain: `${n} = ${words(n)}`, c1: true }, words(n), w); },
    valueWhich() { const d = R(1, 9), i = R(0, 2), m = [100, 10, 1][i]; const mk = p => until(() => [R(1, 9), R(0, 9), R(0, 9)], a => a[p] === d && a.filter(x => x === d).length === 1); const n = a => a[0] * 100 + a[1] * 10 + a[2]; const o = [0, 1, 2].filter(x => x !== i); return choice({ key: `vw${d}${i}${R(0, 99)}`, prompt: `באיזה מספר הערך של ${d} הוא ${hl(d * m)}?`, hints: ['הערך תלוי במקום של הספרה.', `${d * m} הן ${amount(d, i)}.`, `מחפשים את ${d} במקום של ה${PL[i]}.`], explain: `מחפשים מספר שבו ${d} היא ספרת ה${PL[i]}, ואז הערך שלה ${d * m}.` }, n(mk(i)), [n(mk(o[0])), n(mk(o[1])), n(mk(o[0])), n(mk(o[1])), n(mk(o[0]))]); },
    between() { const a = R(12, 95) * 10, b = a + 10; return choice({ key: 'bt' + a, prompt: 'איזה מספר מתאים במקום סימן השאלה?', visual: big(`${a} &lt; ${Q} &lt; ${b}`), hints: ['המספר צריך להיות גדול מהראשון וקטן מהשני.', 'הקצוות עצמם לא מתאימים.', `מחפשים מספר שמתחיל ב-${a / 10}, אבל לא ${a} עצמו.`], explain: `המספרים שבין ${a} ל-${b} הם ${a + 1} עד ${b - 1}.` }, a + R(1, 9), [a, b, a - R(1, 9), b + R(1, 9)]); },
    hundreds() { const n = until(() => R(110, 890), x => x % 100), up = Math.random() < .5, f = Math.floor(n / 100) * 100, ans = up ? f + 100 : f; return num({ key: 'hu' + n + up, prompt: `מהי המאה השלמה שבאה ${hl(up ? 'אחרי' : 'לפני')} המספר?`, visual: big(n), answer: ans, hints: ['מאה שלמה נגמרת בשני אפסים.', `המספר ${n} נמצא בין שתי מאות שלמות.`, up ? 'מחפשים את המאה הגדולה יותר.' : 'מחפשים את המאה הקטנה יותר.'], explain: `${n} נמצא בין ${f} ל-${f + 100}, ולכן התשובה ${eq(ans)}.` }); },
    money() { const c = until(() => [R(0, 4), R(0, 1), R(0, 2), R(0, 1), R(0, 1), R(0, 1), R(0, 2)], a => a.filter(x => x).length > 2 && a[0]), v = [100, 50, 20, 10, 5, 2, 1], n = v.reduce((s, x, i) => s + x * c[i], 0), items = v.flatMap((x, i) => Array(c[i]).fill(x)); return num({ key: 'mo' + c, prompt: 'כמה שקלים יש בארנק?', visual: `<div class="wallet" dir="ltr">${items.map(x => `<span class="${x >= 20 ? 'bill b' + x : 'coin'}">${x}</span>`).join('')}</div>`, answer: n, hints: ['מתחילים מהשטרות הגדולים.', 'אחר כך מוסיפים שטרות קטנים, ובסוף מטבעות.', `בשטרות של 100 יש ${c[0] * 100} שקלים.`], explain: eq(`${items.join(' + ')} = ${n}`) }); },
    regroup() { const h = R(1, 8), t = R(11, 19), u = R(0, 9), n = h * 100 + t * 10 + u; return num({ key: `rg${h}_${t}_${u}`, prompt: `איזה מספר זה? ${hl(listHe([amount(h, 0), `${t} עשרות`, ...(u ? [amount(u, 2)] : [])]))}`, answer: n, hints: ['10 עשרות הן מאה אחת. צריך להמיר!', `${t} עשרות הן ${eq(`${t} × 10`)}.`, `${t} עשרות = מאה אחת ועוד ${t - 10} עשרות.`], explain: eq(`${h * 100} + ${t * 10} + ${u} = ${n}`) }); },
    to1000() { if (Math.random() < .5) { const n = pick([R(1, 9) * 100, R(11, 99) * 10]); return num({ key: 'tt' + n, prompt: 'כמה חסר כדי להגיע ל-1,000?', visual: big(`${n} + ${Q} = 1000`), answer: 1000 - n, hints: ['1,000 הם 10 מאות.', 'קופצים קודם למאה השלמה, ואז ל-1,000.', `פתרו: ${eq(`1000 − ${n}`)}`], explain: eq(`${n} + ${1000 - n} = 1000`) }); } const h = R(1, 10); return num({ key: 'th' + h, prompt: `כמה ${hl('עשרות')} יש ב-${h * 100}?`, answer: h * 10, hints: ['במאה אחת יש 10 עשרות.', `כמה מאות יש ב-${h * 100}?`, `פתרו: ${eq(`${h} × 10`)}`], explain: `${h * 100}: ${eq(`${h} × 10 = ${h * 10}`)} עשרות` }); },
    packs() { const h = R(1, 5), t = R(1, 14), u = R(1, 9), n = h * 100 + t * 10 + u; return num({ key: `pk${h}_${t}_${u}`, prompt: `במחסן הספורט יש ${listHe([h === 1 ? 'ארגז אחד' : `${h} ארגזים`, t === 1 ? 'קופסה אחת' : `${t} קופסאות`, u === 1 ? 'כדור אחד' : `${u} כדורים בודדים`])}. כמה כדורים יש ביחד?`, visual: '<div class="note">ארגז = 100 כדורים, קופסה = 10 כדורים</div>', answer: n, isWord: true, hints: ['ארגז הוא כמו מאה, קופסה היא כמו עשרת.', t > 9 ? '10 קופסאות ממלאות ארגז שלם. צריך להמיר!' : 'כותבים מאות, עשרות ויחידות.', `בארגזים יש ${h * 100} כדורים.`], explain: eq(`${h * 100} + ${t * 10} + ${u} = ${n}`) }); },
    desc() { const n = digits3(), [h, t, u] = D(n), A = [`${h * 10 + t} עשרות ו-${u} יחידות`, `${h} מאות ו-${t * 10 + u} יחידות`], B = [`${h * 10 + t} מאות ו-${u} יחידות`, `${h * 10 + t} יחידות ו-${u} עשרות`, `${h} עשרות ו-${t * 10 + u} יחידות`, `${h} מאות ו-${t * 10 + u} עשרות`]; const r = R(0, 1); return choice({ key: 'de' + n + r, c1: true, prompt: `איזה תיאור מתאים למספר ${hl(n)}?`, hints: ['אפשר לתאר אותו מספר בכמה דרכים.', '10 יחידות = עשרת אחת. 10 עשרות = מאה אחת.', 'מחשבים כל תיאור: מאות כפול 100, עשרות כפול 10, ומוסיפים יחידות.'], explain: r ? eq(`${h * 100} + ${t * 10 + u} = ${n}`) : eq(`${(h * 10 + t) * 10} + ${u} = ${n}`) }, A[r], B); },
    composeH() { const [a, b] = [R(1, 9), R(1, 9)], n = Math.random() < .5 ? a * 100 + b : a * 100 + b * 10; return composeQ(n, [2, 1, 0]); },
    plusminusH() { const d = pick([1, 10]), up = Math.random() < .5, h = R(2, 8) * 100; return pmQ(d === 1 ? (up ? h + 99 : h) : (up ? h + 90 + R(0, 9) : h + R(0, 9)), d, up); },
    compareExp() { const a = digits3(), b = Math.random() < .3 ? a : pick(swaps(a)), d = D(a), s = shuffle([d[0] * 100, d[1] * 10, d[2]]).join(' + '); return cmpQ({ key: `ce${s}_${b}`, prompt: 'איזה סימן מתאים?', visual: big(`${s} ${Q} ${b}`), hints: ['קודם מגלים איזה מספר יש בצד שמאל.', 'מסדרים: מאות, עשרות, יחידות.', `ספרת המאות משמאל היא ${d[0]}.`], explain: `${eq(`${s} = ${a}`)}, ולכן ${eq(`${a} ${a < b ? '&lt;' : a > b ? '&gt;' : '='} ${b}`)}` }, a, b); },
    props() { const t = R(1, 9), s = until(() => R(6, 16), x => x > t), ok = n => { const d = D(n); return n % 2 === 0 && d[1] === t && d[0] + d[1] + d[2] === s; }, all = []; for (let i = 101; i < 999; i++) all.push(i); const good = all.filter(ok); if (!good.length) return pv.props(); const bad = [n => n % 2 && D(n)[1] === t && D(n)[0] + D(n)[1] + D(n)[2] === s, n => n % 2 === 0 && D(n)[1] === t && !ok(n), n => n % 2 === 0 && D(n)[1] !== t && D(n)[0] + D(n)[1] + D(n)[2] === s].map(f => all.filter(f)).filter(a => a.length).map(pick); return choice({ key: `pr${t}_${s}${R(0, 99)}`, prompt: `איזה מספר מתאים? הוא ${hl('זוגי')}, ספרת העשרות שלו ${hl(t)}, וסכום הספרות ${hl(s)}.`, hints: ['בודקים כל תנאי בנפרד, ופוסלים מי שלא מתאים.', 'מספר זוגי נגמר ב-0, 2, 4, 6 או 8.', 'סכום הספרות: מחברים את שלוש הספרות.'], explain: 'המספר היחיד שמקיים את שלושת התנאים מסומן בירוק.' }, pick(good), bad); }
  };
  function blocks(h, t, u) {
    let s = '', x = 0;
    for (let i = 0; i < h; i++, x += 46) { s += `<rect x="${x}" y="2" width="42" height="42" fill="#3f8f8a" stroke="#1d2b4a"/>`; for (let k = 1; k < 10; k++) s += `<path d="M${x + k * 4.2} 2v42M${x} ${2 + k * 4.2}h42" stroke="#1d2b4a" stroke-width=".5"/>`; }
    x += 4;
    for (let i = 0; i < t; i++, x += 8) { s += `<rect x="${x}" y="2" width="5" height="42" fill="#e8a33d" stroke="#1d2b4a" stroke-width=".8"/>`; for (let k = 1; k < 10; k++) s += `<path d="M${x} ${2 + k * 4.2}h5" stroke="#1d2b4a" stroke-width=".6"/>`; }
    x += 6;
    for (let i = 0; i < u; i++) s += `<rect x="${x + (i % 3) * 10}" y="${34 - Math.floor(i / 3) * 10}" width="7" height="7" fill="#d9502e" stroke="#1d2b4a" stroke-width=".8"/>`;
    return `<svg class="pic" viewBox="-2 0 ${x + 34} 46" role="img" aria-label="קוביות מאות, עשרות ויחידות">${s}</svg>`;
  }

  /* ---------- חיבור וחיסור ---------- */
  const carries = (a, b) => { let c = 0, k = 0; for (let m = 1; m < 1000; m *= 10) { c = (Math.floor(a / m) % 10 + Math.floor(b / m) % 10 + c) > 9 ? 1 : 0; k += c; } return k; };
  const carryAdd = () => until(() => [R(105, 880), Math.random() < .25 ? R(15, 99) : R(105, 880)], ([a, b]) => a + b < 1000 && carries(a, b) > 0);
  const okSub = (a, b) => { const x = D(a), y = D(b); let br = 0, any = false; for (let i = 2; i >= 0; i--) { if (br && x[i] === 0) return false; const v = x[i] - br - y[i]; br = v < 0 ? 1 : 0; if (br) any = true; } return any && !br; };
  const carrySub = () => until(() => [R(210, 989), Math.random() < .25 ? R(15, 99) : R(105, 880)], ([a, b]) => a - b > 9 && okSub(a, b));
  const noCarry = (a, b) => { const x = D(a), y = D(b); return ((x[0] + y[0]) % 10) * 100 + ((x[1] + y[1]) % 10) * 10 + (x[2] + y[2]) % 10; };
  const bigSmall = (a, b) => { const x = D(a), y = D(b); return Math.abs(x[0] - y[0]) * 100 + Math.abs(x[1] - y[1]) * 10 + Math.abs(x[2] - y[2]); };
  const wrongRes = (a, b, op) => (op === '+' ? [noCarry(a, b), a + b - 10, a + b + 10, a + b - 100, a + b + 1] : [bigSmall(a, b), a - b + 10, a - b - 10, a - b + 100, a - b - 1]).filter(x => x > 0 && x < 1100);
  const col = (a, b, op) => { const c = n => String(n).padStart(3, ' ').split('').map(x => `<td>${x === ' ' ? '' : x}</td>`).join(''); return `<table class="colx" dir="ltr"><tr class="h"><th></th><th>מאות</th><th>עשרות</th><th>יחידות</th></tr><tr><th></th>${c(a)}</tr><tr><th>${op}</th>${c(b)}</tr></table>`; };
  const addHints = (a, b, op, row) => {
    const u = [a % 10, b % 10];
    return op === '+'
      ? [row ? 'כדאי לכתוב את התרגיל במחברת במאונך, יחידות מתחת ליחידות.' : 'פותרים מהיחידות, אחר כך עשרות ובסוף מאות.', 'אם בטור יצא 10 או יותר, כותבים את היחידות ומעבירים 1 לטור הבא משמאל.', `טור היחידות: ${eq(`${u[0]} + ${u[1]}`)}. ${u[0] + u[1] > 9 ? 'יש כאן המרה!' : 'כאן אין המרה, אבל בטור אחר יש.'}`]
      : [row ? 'כדאי לכתוב את התרגיל במחברת במאונך, יחידות מתחת ליחידות.' : 'פותרים מהיחידות, אחר כך עשרות ובסוף מאות.', 'אם הספרה למעלה קטנה מזו שלמטה, פורטים: לוקחים 1 מהטור שמשמאל ומקבלים עוד 10.', u[0] < u[1] ? `ביחידות: ${u[0]} קטן מ-${u[1]}. פורטים עשרת ומקבלים ${eq(`${u[0] + 10} − ${u[1]}`)}.` : `טור היחידות: ${eq(`${u[0]} − ${u[1]}`)}. הפריטה מגיעה בטור אחר.`];
  };
  const res = (a, b, op) => op === '+' ? a + b : a - b;
  const addExp = (a, b, op) => {
    const x = D(a), y = D(b), out = []; let c = 0;
    for (let i = 2; i >= 0; i--) {
      const n = ['המאות', 'העשרות', 'היחידות'][i];
      if (op === '+') { const s = x[i] + y[i] + c; if (i === 0 && !s) continue; out.push(`${n}: ${eq(`${x[i]} + ${y[i]}${c ? ' + 1' : ''} = ${s}`)}${s > 9 && i ? `, כותבים ${s % 10} ומעבירים 1` : ''}`); c = s > 9 ? 1 : 0; }
      else { let t = x[i] - c, br = t < y[i]; if (i === 0 && !t && !y[i]) continue; if (br) t += 10; out.push(`${n}: ${eq(`${t} − ${y[i]} = ${t - y[i]}`)}${br ? ' (אחרי פריטה)' : ''}`); c = br ? 1 : 0; }
    }
    return out.join('<br>') + '<br>' + eq(`<b>${a} ${op} ${b} = ${res(a, b, op)}</b>`);
  };
  const arith = (a, b, op, vertical) => num({ key: `ar${a}${op}${b}`, prompt: vertical ? (op === '+' ? 'פתרו. שימו לב להמרה:' : 'פתרו. שימו לב לפריטה:') : 'פתרו את התרגיל:', visual: vertical ? col(a, b, op) : big(`${a} ${op} ${b} = ${Q}`), answer: res(a, b, op), hints: addHints(a, b, op, !vertical), explain: addExp(a, b, op) });
  const either = () => Math.random() < .5 ? [...carryAdd(), '+'] : [...carrySub(), '−'];
  const hideDigit = (a, b, op) => { const r = res(a, b, op), i = R(0, 2), second = b > 99 && Math.random() < .5, n = second ? b : a, s = String(n).split(''); const ans = +s[i]; s[i] = Q; const m = s.join(''); return num({ key: `hd${a}${op}${b}${i}${second}`, prompt: 'איזו ספרה מסתתרת?', visual: big(`${second ? a : m} ${op} ${second ? m : b} = ${r}`), answer: ans, hints: ['פותרים טור אחרי טור, מהיחידות, עד שמגיעים לספרה הנעלמת.', op === '+' ? 'אפשר להשתמש בפעולה ההפוכה: חיסור.' : second ? 'מה צריך להוריד כדי להגיע לתוצאה?' : 'הפעולה ההפוכה לחיסור היא חיבור.', op === '+' ? `המספר השלם הוא ${eq(`${r} − ${second ? a : b}`)}.` : second ? `המספר השלם הוא ${eq(`${a} − ${r}`)}.` : `המספר השלם הוא ${eq(`${r} + ${b}`)}.`], explain: `המספר השלם הוא ${n}: ${eq(`${a} ${op} ${b} = ${r}`)}` }); };
  const add = {
    line() { const [a, b, op] = (Math.random() < .5 ? [...until(() => [R(120, 700), R(11, 19) * 10 + 0], ([a, b]) => a + b < 990), '+'] : [...until(() => [R(320, 960), R(11, 19) * 10], ([a, b]) => a - b > 20), '−']); const j2 = b - 100; return num({ key: `ln${a}${op}${b}`, prompt: 'לאן מגיעים אחרי שתי הקפיצות?', visual: big(`${a} ${op} 100 ${op} ${j2} = ${Q}`), answer: res(a, b, op), hints: ['קופצים קפיצה אחת בכל פעם.', 'קודם הקפיצה הגדולה: 100. משתנה רק ספרת המאות.', `אחרי הקפיצה הראשונה מגיעים ל-${res(a, 100, op)}.`], explain: `${eq(`${a} ${op} 100 = ${res(a, 100, op)}`)}, ${eq(`${res(a, 100, op)} ${op} ${j2} = ${res(a, b, op)}`)}` }); },
    same() { const [a, b] = until(() => [R(120, 480), R(120, 480)], ([a, b]) => a % 10 !== b % 10), k = pick([1, 2, 5, 10]); return choice({ key: `sm${a}_${b}`, c1: true, prompt: `לאיזה תרגיל יש ${hl('אותה תוצאה')}?`, visual: big(`${a} + ${b}`), hints: ['אפשר לגלות בלי לחשב הכול!', 'אם מוסיפים למספר אחד, צריך להוריד אותו דבר מהשני.', `בודקים בכל תרגיל: כמה השתנה ${a}? וכמה השתנה ${b}?`], explain: `מוסיפים ${k} לאחד ומורידים ${k} מהשני, והסכום לא משתנה: ${eq(`${a + k} + ${b - k} = ${a + b}`)}` }, `${a + k} + ${b - k}`, [`${a + k} + ${b + k}`, `${a - k} + ${b - k}`, `${a + k} + ${b}`]); },
    over() { const lim = R(4, 8) * 100, up = Math.random() < .5, mk = big => until(() => [R(110, 690), R(110, 690)], ([a, b]) => { const s = a + b; return s < 1000 && (big ? s >= lim + 25 && s < lim + 160 : s <= lim - 25 && s > lim - 160); }).join(' + '); const w = [mk(!up), mk(!up), mk(!up)]; return choice({ key: 'ov' + w, c1: true, prompt: `איזו תוצאה ${hl(up ? 'גדולה' : 'קטנה')} מ-${lim}?`, hints: ['לא חייבים לחשב בדיוק. אפשר לאמוד!', 'מעגלים כל מספר למאה או לעשרת הקרובה.', 'מחברים קודם את המאות ורואים כמה זה קרוב.'], explain: `אומדים: רק אחד מהתרגילים ${up ? 'עובר את' : 'לא מגיע ל-'}${up ? ' ' : ''}${lim}.` }, mk(up), w); },
    colAdd: () => arith(...carryAdd(), '+', true), colSub: () => arith(...carrySub(), '−', true),
    rowAdd: () => arith(...carryAdd(), '+'), rowSub: () => arith(...carrySub(), '−'),
    tens() { const op = pick(['+', '−']), [a, b] = until(() => [R(12, 95) * 10, R(2, 9) * 10], ([a, b]) => op === '+' ? a + b < 1000 && a % 100 + b > 99 : a % 100 < b && a > 100); const stop = op === '+' ? Math.ceil((a + 1) / 100) * 100 : a - a % 100; return num({ key: `tn${a}${op}${b}`, prompt: 'פתרו בראש:', visual: big(`${a} ${op} ${b} = ${Q}`), answer: res(a, b, op), hints: ['אפשר לחשוב על עשרות במקום על יחידות.', 'עוצרים במאה השלמה, וממשיכים משם.', `קופצים קודם אל ${stop}.`], explain: `עוצרים ב-${stop}, וממשיכים: ${eq(`${a} ${op} ${b} = ${res(a, b, op)}`)}` }); },
    miss() { const [a, b] = carryAdd(); return num({ key: `mi${a}_${b}`, prompt: 'מה המספר החסר?', visual: big(`${a} + ${Q} = ${a + b}`), answer: b, hints: ['כמה צריך להוסיף כדי להגיע לסכום?', 'חיבור וחיסור הן פעולות הפוכות.', `פתרו: ${eq(`${a + b} − ${a}`)}`], explain: eq(`${a + b} − ${a} = ${b}`) }); },
    missFirst() { const [a, b] = carrySub(); return num({ key: `mf${a}_${b}`, prompt: 'מה המספר החסר?', visual: big(`${Q} − ${b} = ${a - b}`), answer: a, hints: ['היה מספר, הורידו ממנו, ונשארה התוצאה.', 'כדי לחזור להתחלה, מחזירים את מה שהורידו.', `פתרו: ${eq(`${a - b} + ${b}`)}`], explain: eq(`${a - b} + ${b} = ${a}`) }); },
    pick() { const [a, b, op] = either(); return choice({ key: `pi${a}${op}${b}`, prompt: 'מהי התוצאה הנכונה?', visual: col(a, b, op), hints: addHints(a, b, op), explain: addExp(a, b, op) }, res(a, b, op), wrongRes(a, b, op)); },
    check() { const [a, b] = carryAdd(), ok = Math.random() < .5, s = ok ? a + b : noCarry(a, b), [n, g] = pick(NAMES); return yesNo({ key: `ck${a}_${b}${ok}`, prompt: `${n} ${g ? 'פתרה' : 'פתר'} את התרגיל. האם ${g ? 'היא צדקה' : 'הוא צדק'}?`, visual: big(`${a} + ${b} = ${s}`), hints: addHints(a, b, '+'), explain: addExp(a, b, '+') }, ok, `${g ? 'צדקה' : 'צדק'}`, `${g ? 'טעתה' : 'טעה'}`); },
    digit: () => hideDigit(...carryAdd(), '+'),
    zeros() { const a = Math.random() < .25 ? 1000 : R(3, 9) * 100 + R(0, 8), b = a === 1000 ? R(11, 89) * 10 : until(() => R(115, a - 40), b => b % 10 > a % 10); return num({ key: `zr${a}_${b}`, prompt: 'פתרו את התרגיל:', visual: big(`${a} − ${b} = ${Q}`), answer: a - b, hints: ['יש 0 באמצע, ופריטה תהיה מסובכת. אפשר לקפוץ!', `כמה קפיצות צריך מ-${b} עד ${a}?`, `קופצים קודם מ-${b} אל ${Math.ceil(b / 100) * 100}.`], explain: `קופצים מ-${b} אל ${a}: ${eq(`${a} − ${b} = ${a - b}`)}` }); },
    chain() { const [a, b, c] = until(() => [R(105, 500), R(105, 400), R(25, 300)], ([a, b, c]) => a + b + c < 1000 && carries(a, b) && carries(a + b, c)); return num({ key: `ch${a}_${b}_${c}`, prompt: 'פתרו את התרגיל:', visual: big(`${a} + ${b} + ${c} = ${Q}`), answer: a + b + c, hints: ['פותרים בשני שלבים.', 'מחברים שני מספרים, רושמים, ואז מוסיפים את השלישי.', `מתחילים מ-${eq(`${a} + ${b}`)}.`], explain: `${eq(`${a} + ${b} = ${a + b}`)}, ${eq(`${a + b} + ${c} = ${a + b + c}`)}` }); },
    digitH: () => hideDigit(...carrySub(), '−'),
    cmpNoCalc() { const op = pick(['+', '−']), [a, b] = op === '+' ? until(() => [R(200, 700), R(105, 280)], ([a, b]) => a + b < 980) : [R(500, 900), R(110, 400)], w = pick(['a', 'b', 'ab']), k = pick([1, 2, 10]), A = a + (w !== 'b' ? k : 0), B = b + (w !== 'a' ? (op === '+' && w === 'ab' ? -k : k) : 0); return cmpQ({ key: `cn${a}${op}${b}${w}${k}`, prompt: 'איזה סימן מתאים? נסו בלי לחשב!', visual: `<div class="bignum long" dir="ltr">${a} ${op} ${b} ${Q} ${A} ${op} ${B}</div>`, hints: ['משווים מספר מול מספר: מה השתנה?', op === '+' ? 'כשמוסיפים יותר, הסכום גדל.' : 'כשמורידים יותר, נשאר פחות.', 'אם שני המספרים השתנו, בודקים אם השינויים מתקזזים.'], explain: `${eq(`${a} ${op} ${b} = ${res(a, b, op)}`)}, ${eq(`${A} ${op} ${B} = ${res(A, B, op)}`)}` }, res(a, b, op), res(A, B, op)); },
    ineq() { const lo = R(110, 800), hi = lo + R(12, 60); return choice({ key: `iq${lo}_${hi}`, prompt: 'איזה מספר מתאים לשני התנאים?', visual: big(`${Q} &gt; ${lo}<br>${Q} &lt; ${hi}`), hints: ['המספר צריך להתאים לשני התנאים ביחד.', 'הקצוות עצמם לא מתאימים.', `מחפשים מספר גדול מ-${lo} וגם קטן מ-${hi}.`], explain: `כל מספר מ-${lo + 1} עד ${hi - 1} מתאים.` }, R(lo + 1, hi - 1), [lo, hi, lo - R(1, 20), hi + R(1, 20)]); }
  };

  /* ---------- כפל וחילוק ---------- */
  const fac = () => [R(2, 10), R(2, 10)];
  const mulTip = (a, b) => b === 9 || a === 9 ? `טיפ ל-9: מחשבים ${eq(`10 × ${a === 9 ? b : a}`)} ומורידים פעם אחת ${a === 9 ? b : a}.` : b > 5 ? `מתחילים מ-${eq(`${a} × 5 = ${a * 5}`)} ומוסיפים עוד ${b - 5} פעמים ${a}.` : `סופרים בקפיצות של ${a}, ${b} פעמים.`;
  const mul = {
    prod() { const [a, b] = fac(); return num({ key: `m${a}x${b}`, prompt: 'פתרו את התרגיל:', visual: big(`${a} × ${b} = ${Q}`), answer: a * b, hints: [`${eq(`${a} × ${b}`)} זה ${b} קבוצות של ${a}.`, 'אפשר גם להחליף את הסדר. התוצאה לא משתנה!', b === 5 || a * 5 === a * b ? `סופרים בקפיצות של ${b}.` : mulTip(a, b)], explain: eq(`${a} × ${b} = ${a * b}`) }); },
    div() { const [a, b] = fac(); return num({ key: `d${a * b}:${a}`, prompt: 'פתרו את התרגיל:', visual: big(`${a * b} : ${a} = ${Q}`), answer: b, hints: ['חילוק הוא כפל הפוך.', `כמה פעמים ${a} נכנס ב-${a * b}?`, `${a} כפול כמה זה ${a * b}?`], explain: eq(`${a} × ${b} = ${a * b}`) + ', ולכן ' + eq(`${a * b} : ${a} = ${b}`) }); },
    missing() { const [a, b] = fac(), l = Math.random() < .5; return num({ key: `mm${a}x${b}${l}`, prompt: 'מה המספר החסר?', visual: big(l ? `${Q} × ${a} = ${a * b}` : `${a} × ${Q} = ${a * b}`), answer: b, hints: ['איזה מספר מתאים לכפל?', 'אפשר להשתמש בחילוק, הפעולה ההפוכה.', `פתרו: ${eq(`${a * b} : ${a}`)}`], explain: eq(`${a * b} : ${a} = ${b}`) }); },
    array() { const r = R(2, 6), c = R(2, 8); return num({ key: `aa${r}_${c}`, prompt: 'כמה עיגולים יש בסך הכול?', visual: `<div class="dots" dir="ltr" style="--c:${c}">${'<i></i>'.repeat(r * c)}</div>`, answer: r * c, hints: ['לא חייבים לספור אחד אחד!', 'סופרים כמה שורות יש, וכמה עיגולים בכל שורה.', `בכל שורה יש ${c} עיגולים.`], explain: eq(`${r} × ${c} = ${r * c}`) }); },
    tf() { const [a, b] = fac(), ok = Math.random() < .5, s = ok ? a * b : pick([a * b + a, a * b - a, a * b + b, a * b - b, a * b + 1, a * b + 2, a * b + 10]); return yesNo({ key: `tf${a}x${b}=${s}`, prompt: 'נכון או לא נכון?', visual: big(`${a} × ${b} = ${s}`), hints: ['פותרים לבד, ואז משווים.', mulTip(a, b), `בודקים אם ${s} נמצא בקפיצות של ${a}.`], explain: eq(`${a} × ${b} = ${a * b}`) }, s === a * b, 'נכון', 'לא נכון'); },
    which() { const [a, b] = fac(), n = a * b, w = []; for (let x = 2; x <= 10; x++) for (let y = 2; y <= 10; y++) if (x * y !== n && Math.abs(x * y - n) <= (n > 80 ? 28 : 12)) w.push([x, y]); const seen = new Set(), ws = shuffle(w).filter(([x, y]) => !seen.has(x * y) && seen.add(x * y)); return choice({ key: `wh${n}${a}`, prompt: `איזה תרגיל שווה ל-${hl(n)}?`, hints: ['פותרים כל תרגיל ומשווים.', `חושבים: אילו שני מספרים נותנים בכפל ${n}?`, 'מתחילים מהתרגילים שאתם מכירים בעל פה.'], explain: eq(`${a} × ${b} = ${n}`) }, `${a} × ${b}`, ws.slice(0, 3).map(x => x.join(' × '))); },
    family() { const [a, b] = until(fac, ([a, b]) => a !== b); return num({ key: `fa${a}_${b}`, prompt: `אם ${eq(`${a} × ${b} = ${a * b}`)}, אז:`, visual: big(`${a * b} : ${b} = ${Q}`), answer: a, hints: ['אלה אותם שלושה מספרים, משפחת תרגילים אחת.', 'חילוק הוא כפל הפוך.', 'איזה מספר מהמשפחה עדיין לא מופיע?'], explain: eq(`${a * b} : ${b} = ${a}`) }); },
    missingDiv() { const [a, b] = fac(), f = Math.random() < .5; return num({ key: `md${a}_${b}${f}`, prompt: 'מה המספר החסר?', visual: big(f ? `${Q} : ${a} = ${b}` : `${a * b} : ${Q} = ${b}`), answer: f ? a * b : a, hints: ['חושבים על משפחת התרגילים.', f ? 'כדי לחזור להתחלה, כופלים.' : 'המספר הגדול מתחלק לקבוצות. כמה בכל קבוצה?', `פתרו: ${eq(f ? `${b} × ${a}` : `${a * b} : ${b}`)}`], explain: f ? eq(`${b} × ${a} = ${a * b}`) : eq(`${a * b} : ${b} = ${a}`) }); },
    multipleOf() { const a = R(3, 10), n = a * R(3, 10), w = until(() => [1, 2, 3, 4, 5].map(() => n + R(-9, 9)), l => uniq(l.filter(x => x > 0 && x <= 100 && x % a)).length >= 3).filter(x => x > 0 && x <= 100 && x % a); return choice({ key: `mo${a}_${n}`, prompt: `איזה מספר הוא ${hl('כפולה של ' + a)}?`, hints: [`כפולה של ${a} היא מספר שמגיעים אליו בקפיצות של ${a}.`, `סופרים: ${a}, ${a * 2}, ${a * 3}...`, `אפשר לבדוק: האם המספר מתחלק ב-${a} בלי שארית?`], explain: eq(`${a} × ${n / a} = ${n}`) }, n, w); },
    notMultiple() { const a = R(3, 10), n = until(() => R(a * 2, a * 10), x => x % a), w = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 3).map(x => x * a); return choice({ key: `nm${a}_${n}`, prompt: `איזה מספר ${hl('אינו')} כפולה של ${a}?`, hints: [`סופרים בקפיצות של ${a}.`, 'שלושה מהמספרים יופיעו בספירה. אחד לא.', `${a}, ${a * 2}, ${a * 3}, ${a * 4}...`], explain: `${n} לא מופיע בקפיצות של ${a}.` }, n, w); },
    chainMul() { const s = until(() => shuffle([2, 5, R(2, 9)]), a => a[0] * a[1] * a[2] <= 100), n = s[0] * s[1] * s[2]; return num({ key: 'cm' + s, prompt: 'פתרו את התרגיל:', visual: big(`${s.join(' × ')} = ${Q}`), answer: n, hints: ['כשיש רק כפל, מותר לשנות את הסדר.', 'מחפשים זוג שקל לכפול.', `שימו לב: ${eq('2 × 5 = 10')}`], explain: eq(`${s.join(' × ')} = ${n}`) }); },
    chainMD() { const [x, y, c] = until(() => [R(2, 9), R(2, 9), R(2, 9)], ([x, y, c]) => y * c <= 100), n = x * y; return num({ key: `cd${n}:${x}x${c}`, prompt: 'פתרו את התרגיל:', visual: big(`${n} : ${x} × ${c} = ${Q}`), answer: y * c, hints: ['כשיש גם חילוק וגם כפל, לא משנים את הסדר.', 'פותרים משמאל לימין.', `מתחילים מ-${eq(`${n} : ${x}`)}.`], explain: `${eq(`${n} : ${x} = ${y}`)}, ${eq(`${y} × ${c} = ${y * c}`)}` }); },
    ineqMul() { const [a, b] = until(fac, ([a, b]) => b > 2), lim = a * b + pick([0, 0, 1, a - 1]), ans = Math.ceil(lim / a) - 1; return num({ key: `im${a}_${lim}`, prompt: `מהו המספר השלם ${hl('הגדול ביותר')} שמתאים?`, visual: big(`${a} × ${Q} &lt; ${lim}`), answer: ans, hints: [`התוצאה צריכה להיות קטנה מ-${lim}. לא שווה!`, `סופרים בקפיצות של ${a} ועוצרים לפני ${lim}.`, 'בודקים את המספר שמצאתם וגם את הבא אחריו.'], explain: `${eq(`${a} × ${ans} = ${a * ans}`)} מתאים, אבל ${eq(`${a} × ${ans + 1} = ${a * (ans + 1)}`)} כבר לא.` }); },
    commut() { const [a, b] = until(fac, ([a, b]) => a !== b), c = R(2, 5), d = R(2, 5); return choice({ key: `cu${a}_${b}_${c}`, prompt: `באיזה תרגיל מותר ${hl('לשנות את הסדר')} בלי לשנות את התוצאה?`, hints: ['מתי הסדר לא משנה?', 'בחילוק הסדר תמיד חשוב.', 'מחפשים תרגיל שיש בו רק כפל.'], explain: `כשיש רק כפל, הסדר לא משנה: ${eq(`${a} × ${b} = ${a * b}`)} וגם ${eq(`${b} × ${a} = ${a * b}`)}` }, `${a} × ${b}`, [`${a * b} : ${a}`, `${c * d * 2} : ${c} × ${d}`, `${b * c} : ${c}`]); }
  };

  /* ---------- סדר פעולות ---------- */
  const PREC = { '+': 1, '−': 1, '×': 2, ':': 2 };
  const ap = (a, o, b) => o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b;
  /* מחשב רשימת אסימונים ורושם את השלבים. null = שלב לא חוקי לכיתה ג׳ */
  function solve(str, lim = 100) {
    let t = str.match(/\d+|[+−×:()]/g).map(x => /\d/.test(x) ? +x : x); const steps = [];
    while (t.length > 1) {
      let s = 0, e = t.length; const c = t.indexOf(')');
      if (c >= 0) { s = t.lastIndexOf('(', c) + 1; e = c; }
      if (e - s === 1) { t.splice(s - 1, 3, t[s]); continue; }
      let i = -1; for (const p of [2, 1]) { for (let k = s + 1; k < e; k += 2) if (PREC[t[k]] === p) { i = k; break; } if (i > 0) break; }
      const v = ap(t[i - 1], t[i], t[i + 1]);
      if (v < 1 || v % 1 || v > lim || (t[i] === '×' && (t[i - 1] > 10 || t[i + 1] > 10)) || (t[i] === ':' && (v > 10 || t[i + 1] > 10))) return null;
      steps.push([`${t[i - 1]} ${t[i]} ${t[i + 1]}`, v]); t.splice(i - 1, 3, v);
      if (c >= 0 && e - s === 3) t.splice(s - 1, 3, v);
    }
    return { v: t[0], steps };
  }
  const naive = s => { const t = s.replace(/[()]/g, '').match(/\d+|[+−×:]/g); let v = +t[0]; for (let i = 1; i < t.length; i += 2) v = ap(v, t[i], +t[i + 1]); return v; };
  const OR = 'הסדר: קודם סוגריים, אחר כך כפל וחילוק, ובסוף חיבור וחיסור.';
  const stepsTxt = r => r.steps.map(([a, v]) => eq(`${a} = ${v}`)).join(', ');
  const opsHints = (s, r) => [OR, s.includes('(') ? 'יש כאן סוגריים. מה שבתוכם נפתר ראשון.' : /[×:]/.test(s) && /[+−]/.test(s) ? 'אין סוגריים, אז כפל וחילוק קודמים, גם אם הם לא ראשונים בתרגיל!' : 'הפעולות שוות בחשיבות, אז פותרים משמאל לימין.', `מתחילים מ-${eq(r.steps[0][0])}. כתבו את התוצאה והמשיכו ממנה.`];
  const opsQ = (make, lim) => { const s = until(make, x => solve(x, lim)), r = solve(s, lim); return num({ key: 'op' + s, prompt: 'פתרו לפי סדר פעולות החשבון:', visual: big(`${s} = ${Q}`), answer: r.v, hints: opsHints(s, r), explain: stepsTxt(r) }); };
  const r9 = () => R(2, 9), md = () => Math.random() < .6 ? `${r9()} × ${r9()}` : (() => { const a = r9(), b = r9(); return `${a * b} : ${a}`; })();
  const pm = () => pick(['+', '−']);
  const F = {
    mul: () => `${R(5, 60)} ${pm()} ${md()}`, mulB: () => `${md()} ${pm()} ${R(3, 40)}`,
    par: () => pick([() => `(${r9()} ${pm()} ${r9()}) × ${r9()}`, () => `${r9()} × (${r9()} ${pm()} ${r9()})`, () => `${R(30, 90)} − (${R(5, 30)} ${pm()} ${R(3, 20)})`])(),
    left: () => pick([() => `${R(20, 80)} − ${R(5, 40)} + ${R(3, 40)}`, () => { const a = r9(), b = r9(); return `${a * b} : ${a} × ${r9()}`; }, () => `${R(50, 99)} − ${R(5, 30)} − ${R(3, 20)}`])(),
    two: () => `${md()} ${pm()} ${md()}`,
    long: () => pick([() => `${R(3, 40)} ${pm()} (${R(5, 20)} − ${r9()}) × ${r9()}`, () => { const a = r9(), b = r9(); return `${r9()} × ${r9()} − (${a * b} : ${a} + ${R(2, 9)})`; }, () => `${R(5, 30)} + ${md()} − ${R(2, 15)}`])()
  };
  const ops = {
    mul: () => opsQ(F.mul), mulB: () => opsQ(F.mulB), par: () => opsQ(F.par), left: () => opsQ(F.left), two: () => opsQ(F.two), long: () => opsQ(F.long),
    first() { const s = until(() => `${R(3, 30)} + ${r9()} × ${r9()} − ${R(2, 9)}`, x => solve(x)), r = solve(s), n = s.match(/\d+/g); return choice({ key: 'fi' + s, prompt: `איזה חלק פותרים ${hl('ראשון')}?`, visual: big(s), hints: ['לא תמיד מתחילים מההתחלה! מחפשים את הפעולה הכי חשובה.', OR, 'אין כאן סוגריים. יש כפל או חילוק?'], explain: `${OR}<br>${stepsTxt(r)}` }, `${n[1]} × ${n[2]}`, [`${n[0]} + ${n[1]}`, `${n[2]} − ${n[3]}`]); },
    check() { const s = until(F.mul, x => { const r = solve(x), v = naive(x); return r && v > 0 && v % 1 === 0 && v !== r.v; }), r = solve(s), ok = Math.random() < .5, [n, g] = pick(NAMES); return yesNo({ key: 'oc' + s + ok, prompt: `${n} ${g ? 'פתרה' : 'פתר'} את התרגיל. האם ${g ? 'היא צדקה' : 'הוא צדק'}?`, visual: big(`${s} = ${ok ? r.v : naive(s)}`), hints: opsHints(s, r), explain: stepsTxt(r) }, ok, g ? 'צדקה' : 'צדק', g ? 'טעתה' : 'טעה'); },
    cmp() { const [a, b] = until(() => { const x = [R(2, 9), R(2, 9), R(2, 5)]; return pick([[`(${x[0]} + ${x[1]}) × ${x[2]}`, `${x[0]} + ${x[1]} × ${x[2]}`], [`${40 + x[0]} − (${10 + x[1]} + ${x[2]})`, `${40 + x[0]} − ${10 + x[1]} + ${x[2]}`], [`${40 + x[0]} + (${10 + x[1]} − ${x[2]})`, `${40 + x[0]} + ${10 + x[1]} − ${x[2]}`]]); }, ([a, b]) => solve(a) && solve(b)); const A = solve(a), B = solve(b); return cmpQ({ key: 'oq' + a, prompt: 'איזה סימן מתאים?', visual: big(`${a}<br>${Q}<br>${b}`).replace('bignum long', 'bignum'), hints: ['אותם מספרים, אבל הסוגריים יכולים לשנות את התוצאה.', 'פותרים כל צד בנפרד. ' + OR, `בצד הראשון מתחילים מ-${eq(A.steps[0][0])}.`], explain: `למעלה: ${stepsTxt(A)}<br>למטה: ${stepsTxt(B)}` }, A.v, B.v); },
    pick() { return until(() => { const x = [R(2, 9), R(2, 9), R(2, 9)], c = [`(${x[0]} + ${x[1]}) × ${x[2]}`, `${x[0]} + ${x[1]} × ${x[2]}`, `${x[0]} × ${x[1]} + ${x[2]}`, `${x[0]} × (${x[1]} + ${x[2]})`], v = c.map(s => solve(s)?.v); if (v.includes(undefined) || new Set(v).size < 4) return null; const i = R(0, 3); return choice({ key: 'ok' + x + i, prompt: `איזה תרגיל שווה ל-${hl(v[i])}?`, hints: [OR, 'פותרים כל תרגיל ומשווים.', 'מתחילים מהתרגילים עם הסוגריים.'], explain: stepsTxt(solve(c[i])) }, c[i], c.filter((_, k) => k !== i)); }, x => x); },
    bigPar: () => opsQ(() => pick([`${R(300, 980)} − (${R(2, 20) * 10} ${pm()} ${R(3, 30)})`, `${R(300, 980)} − ${R(2, 20) * 10} + ${R(3, 30)}`, `${R(200, 700)} + (${R(5, 20) * 10} − ${R(3, 40)})`]), 1000),
    bigParH: () => opsQ(() => `${R(500, 990)} − (${R(110, 390)} ${pm()} ${R(105, 290)})`, 1000),
    where() { return until(() => { const x = [R(2, 9), R(2, 9), R(2, 6), R(2, 9)], c = [`(${x[0]} + ${x[1]}) × ${x[2]} + ${x[3]}`, `${x[0]} + ${x[1]} × (${x[2]} + ${x[3]})`, `${x[0]} + (${x[1]} × ${x[2]}) + ${x[3]}`], v = c.map(s => solve(s)?.v); if (v.includes(undefined) || new Set(v).size < 3) return null; const i = R(0, 2); return choice({ key: 'ow' + x + i, c1: true, prompt: `איפה לשים סוגריים כדי לקבל ${hl(v[i])}?`, visual: big(`${x[0]} + ${x[1]} × ${x[2]} + ${x[3]}`), hints: ['הסוגריים קובעים מה נפתר ראשון.', 'בודקים כל אפשרות עד שמגיעים למספר.', OR], explain: stepsTxt(solve(c[i])) }, c[i], c.filter((_, k) => k !== i)); }, x => x); },
    miss() { const [a, b, c] = until(() => [r9(), r9(), r9()], ([a, b, c]) => a + b <= 10); return num({ key: `oz${a}_${b}_${c}`, prompt: 'מה המספר החסר?', visual: big(`(${Q} + ${b}) × ${c} = ${(a + b) * c}`), answer: a, hints: ['הולכים מהסוף להתחלה.', `כמה צריך להיות בתוך הסוגריים כדי שכפול ${c} ייתן ${(a + b) * c}?`, `בתוך הסוגריים: ${eq(`${(a + b) * c} : ${c}`)}.`], explain: `${eq(`${(a + b) * c} : ${c} = ${a + b}`)}, ${eq(`${a + b} − ${b} = ${a}`)}` }); }
  };

  /* ---------- זוויות ---------- */
  const rad = d => d * Math.PI / 180;
  const angSVG = (deg, rot = 0, l1 = 42, l2 = 42, label = '') => {
    const p = (a, l) => [50 + l * Math.cos(rad(a)), 50 - l * Math.sin(rad(a))], a = p(rot, l1), b = p(rot + deg, l2), c = p(rot, 13), d = p(rot + deg, 13), r = p(rot, 11), s = p(rot + deg, 11);
    const mark = Math.abs(deg - 90) < 1 ? `M${r}L${[r[0] + s[0] - 50, r[1] + s[1] - 50]}L${s}` : `M${c}A13 13 0 0 0 ${d}`;
    return `<figure class="ang"><svg viewBox="0 0 100 100" role="img" aria-label="ציור זווית"><path d="${mark}" fill="none" stroke="#d9502e" stroke-width="2"/><path d="M${a}L50 50L${b}" fill="none" stroke="#1d2b4a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="50" r="3.4" fill="#1d2b4a"/></svg>${label ? `<figcaption>${label}</figcaption>` : ''}</figure>`;
  };
  const noMark = s => s.replace(/<path d="M[^"]*" fill="none" stroke="#d9502e"[^>]*>/, '');
  const angs = l => `<div class="angs">${l.join('')}</div>`;
  const AT = { acute: 'חדה', right: 'ישרה', obtuse: 'קהה', flat: 'שטוחה' };
  const degOf = t => ({ acute: R(22, 72), right: 90, obtuse: R(108, 160), flat: 180 })[t];
  const AL = ['א', 'ב', 'ג'], AH = ['משווים לפינה של דף: היא זווית ישרה.', 'חדה צרה מפינת דף. קהה רחבה ממנה.'];
  const AEX = { acute: 'הזווית צרה מפינת דף, ולכן היא חדה.', right: 'הזווית בדיוק כמו פינת דף, ולכן היא ישרה.', obtuse: 'הזווית רחבה מפינת דף, ולכן היא קהה.', flat: 'הזווית נראית כמו קו ישר, ולכן היא שטוחה.' };
  const nameQ = types => { const t = pick(types), d = degOf(t), r = R(0, 23) * 15; return fixed({ key: `an${d}_${r}`, prompt: 'איזו זווית זו?', visual: angs([noMark(angSVG(d, r, R(28, 44), R(28, 44)))]), hints: [...AH, 'אפשר לסובב את הראש. סיבוב לא משנה את סוג הזווית!'], explain: AEX[t] }, t, types.map(x => ({ label: AT[x], value: x }))); };
  const cmpA = (lo, hi) => { const same = Math.random() < .15, a = R(30, 120), b = same ? a : a + R(lo, hi), sw = Math.random() < .5, [x, y] = sw ? [b, a] : [a, b], len = v => same ? pick([25, 44]) : v === Math.min(a, b) ? R(38, 44) : R(24, 32); return fixed({ key: `ac${x}_${y}`, prompt: `איזו זווית ${hl('גדולה יותר')}?`, visual: angs([noMark(angSVG(x, R(0, 11) * 30, len(x), len(x), 'א')), noMark(angSVG(y, R(0, 11) * 30, len(y), len(y), 'ב'))]), hints: ['גודל הזווית נקבע לפי הפתיחה, לא לפי אורך השוקיים!', 'דמיינו פה של תנין: איזה פה פתוח יותר?', 'משווים כל זווית לפינת דף.'], explain: same ? 'הפתיחה זהה, ולכן הזוויות שוות. האורך לא משנה!' : `זווית ${x > y ? 'א' : 'ב'} פתוחה יותר, ולכן היא גדולה יותר. האורך לא משנה!` }, x === y ? 'eq' : x > y ? 'a' : 'b', [{ label: 'זווית א', value: 'a' }, { label: 'זווית ב', value: 'b' }, { label: 'הן שוות', value: 'eq' }]); };
  const three = (list, right, o) => fixed({ ...o, visual: angs(list.map((s, i) => s.replace('LBL', AL[i]))) }, right, AL.map((l, i) => ({ label: l, value: i })));
  const extremeQ = gap => { const g = Math.random() < .5, d = until(() => [R(25, 165), R(25, 165), R(25, 165)], a => { const s = a.slice().sort((x, y) => x - y); return s[1] - s[0] >= gap && s[2] - s[1] >= gap && s.every(x => Math.abs(x - 90) > 5) && (gap > 20 || s[2] < 85 || s[0] > 95); }), i = d.indexOf(g ? Math.max(...d) : Math.min(...d)); return three(d.map(x => noMark(angSVG(x, R(0, 11) * 30, R(26, 44), R(26, 44), 'LBL'))), i, { key: 'ae' + d + g, prompt: `איזו זווית הכי ${hl(g ? 'גדולה' : 'קטנה')}?`, hints: ['מסתכלים על הפתיחה, לא על אורך השוקיים.', 'מהקטנה לגדולה: חדה, ישרה, קהה.', 'משווים שתיים, ואת הזוכה משווים לשלישית.'], explain: `זווית ${AL[i]} הכי ${g ? 'פתוחה' : 'סגורה'}.` }); };
  const SHAPES = [['ריבוע', '20,20 80,20 80,80 20,80', 4, 4], ['מלבן', '10,30 90,30 90,72 10,72', 4, 4], ['ריבוע', '50,10 90,50 50,90 10,50', 4, 4], ['משולש', '20,15 20,85 85,85', 3, 1], ['משולש', '50,14 90,82 10,82', 3, 0], ['טרפז', '20,20 55,20 88,80 20,80', 4, 2], ['מקבילית', '32,28 94,28 68,74 6,74', 4, 0], ['משושה', '30,16 70,16 90,50 70,84 30,84 10,50', 6, 0], ['מחומש', '20,45 50,15 80,45 80,85 20,85', 5, 2], ['מחומש', '50,8 92,40 76,88 24,88 8,40', 5, 0]];
  const ang = {
    name: () => nameQ(['acute', 'right', 'obtuse']), name4: () => nameQ(['acute', 'right', 'obtuse', 'flat']),
    compare: () => cmpA(25, 45), compareH: () => cmpA(15, 22),
    pick() { const t = shuffle(['acute', 'right', 'obtuse']), w = pick(t), d = t.map(degOf), i = t.indexOf(w); return three(d.map(x => noMark(angSVG(x, R(0, 11) * 30, R(28, 44), R(28, 44), 'LBL'))), i, { key: 'ap' + d + w, prompt: `איפה הזווית ${hl('ה' + AT[w])}?`, hints: [...AH, 'קודם מוצאים את הזווית שנראית כמו פינת דף.'], explain: `זווית ${AL[i]}: ${AEX[w]}` }); },
    clock() { const h = pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]), d = h > 6 ? (12 - h) * 30 : h * 30, t = d < 90 ? 'acute' : d === 90 ? 'right' : 'obtuse'; return fixed({ key: 'ak' + h, prompt: `איזו זווית יוצרים המחוגים בשעה ${eq(h + ':00')}?`, visual: clocks([clockSVG(h * 60)]), hints: ['מסתכלים על הפתיחה הקטנה בין המחוגים.', ...AH], explain: AEX[t] }, t, ['acute', 'right', 'obtuse'].map(x => ({ label: AT[x], value: x }))); },
    shape() { const s = pick(SHAPES), rt = Math.random() < .5, k = R(0, 3); return num({ key: 'as' + SHAPES.indexOf(s) + rt + k, prompt: rt ? `כמה זוויות ${hl('ישרות')} יש בצורה?` : `כמה ${hl('זוויות')} יש בצורה בסך הכול?`, visual: `<svg class="pic sq" viewBox="0 0 100 100" role="img" aria-label="מצולע"><polygon transform="rotate(${k * 90} 50 50)" points="${s[1]}" fill="#f6d58a" stroke="#1d2b4a" stroke-width="3" stroke-linejoin="round"/></svg>`, answer: rt ? s[3] : s[2], hints: rt ? ['עוברים פינה אחרי פינה.', 'משווים כל פינה לפינת דף.', 'אם אף פינה לא מתאימה, התשובה היא 0.'] : ['בכל פינה של הצורה יש זווית.', 'מספר הזוויות שווה למספר הצלעות.', 'סופרים את הצלעות אחת אחת.'], explain: rt ? `בצורה יש ${s[3] === 1 ? 'זווית ישרה אחת' : s[3] + ' זוויות ישרות'}.` : `לצורה ${s[2]} צלעות, ולכן גם ${s[2]} זוויות.` }); },
    isAngle() { const good = noMark(angSVG(R(35, 130), R(0, 11) * 30, 40, 40, 'LBL')), f = p => `<figure class="ang"><svg viewBox="0 0 100 100" role="img" aria-label="ציור קווים"><path d="${p}" fill="none" stroke="#1d2b4a" stroke-width="4" stroke-linecap="round"/></svg><figcaption>LBL</figcaption></figure>`; const bad = shuffle(['M15 75L45 60M58 50L85 15', 'M15 80Q30 20 85 25', 'M15 30L85 30M15 68L85 68']).slice(0, 2).map(f), l = shuffle([good, ...bad]), i = l.indexOf(good); return three(l, i, { key: 'ai' + R(0, 9999), prompt: `איזה ציור הוא ${hl('זווית')}?`, hints: ['זווית היא שני קווים ישרים שיוצאים מאותה נקודה.', 'קו עקום לא מתאים.', 'בודקים אם שני הקווים נפגשים בקודקוד.'], explain: `בציור ${AL[i]} יש שני קווים ישרים שנפגשים בקודקוד.` }); },
    relation() { const o = ['חדה', 'ישרה', 'קהה', 'שטוחה'], [a, b] = shuffle([0, 1, 2, 3]).slice(0, 2); return fixed({ key: `ar${a}${b}`, prompt: `זווית ${hl(o[a])} היא...`, visual: '', hints: ['מסדרים מהקטנה לגדולה.', 'הסדר: חדה, ישרה, קהה, שטוחה.', `איפה ${o[a]} ואיפה ${o[b]} בסדר?`], explain: 'מהקטנה לגדולה: חדה, ישרה, קהה, שטוחה.' }, a > b ? 'g' : 's', [{ label: `גדולה מזווית ${o[b]}`, value: 'g' }, { label: `קטנה מזווית ${o[b]}`, value: 's' }]); },
    extreme: () => extremeQ(22), extremeH: () => extremeQ(12)
  };

  /* ---------- זמן ---------- */
  function clockSVG(min, label) {
    const h = min / 60 % 12, m = min % 60, L = (a, l, w, c) => `<path d="M50 50L${50 + l * Math.sin(rad(a))} ${50 - l * Math.cos(rad(a))}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    let t = ''; for (let i = 0; i < 60; i++) { const a = rad(i * 6), r = i % 5 ? 44 : 42; t += `<path d="M${50 + 46 * Math.sin(a)} ${50 - 46 * Math.cos(a)}L${50 + r * Math.sin(a)} ${50 - r * Math.cos(a)}" stroke="#1d2b4a" stroke-width="${i % 5 ? .7 : 1.6}"/>`; }
    for (let i = 1; i < 13; i++) t += `<text x="${50 + 35 * Math.sin(rad(i * 30))}" y="${53.5 - 35 * Math.cos(rad(i * 30))}" text-anchor="middle" font-size="10" font-weight="700" fill="#1d2b4a">${i}</text>`;
    return `<figure class="clk"><svg viewBox="0 0 100 100" role="img" aria-label="שעון מחוגים"><circle cx="50" cy="50" r="48" fill="#fffdf5" stroke="#1d2b4a" stroke-width="3"/>${t}${L(h * 30, 21, 5, '#d9502e')}${L(m * 6, 34, 3, '#1d2b4a')}<circle cx="50" cy="50" r="3.5" fill="#1d2b4a"/></svg>${label ? `<figcaption>${label}</figcaption>` : ''}</figure>`;
  }
  const clocks = l => `<div class="angs clocks" dir="${l.length > 1 ? 'rtl' : 'ltr'}">${l.join('')}</div>`;
  const T = m => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`, code = m => Math.floor(m / 60) % 24 * 100 + m % 60;
  const digi = s => `<div class="digi" dir="ltr">${s}</div>`;
  const HR = ['שתים עשרה', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר', 'אחת עשרה', 'שתים עשרה'];
  const toH = h => { const s = HR[h % 12]; return h % 12 === 2 ? 'לשתיים' : 'ל' + s; };
  const MW = { 5: 'חמש דקות', 10: 'עשר דקות', 20: 'עשרים דקות', 25: 'עשרים וחמש דקות' };
  const say = min => { const h = Math.floor(min / 60) % 12, m = min % 60; if (!m) return HR[h]; if (m === 15) return HR[h] + ' ורבע'; if (m === 30) return HR[h] + ' וחצי'; if (m === 45) return 'רבע ' + toH(h + 1); return m < 30 ? `${HR[h]} ו${MW[m]}` : m > 35 ? `${MW[60 - m]} ${toH(h + 1)}` : `${HR[h]} ושלושים וחמש דקות`; };
  const timeQ = o => num({ time: true, ...o, at: o.at, answer: code(o.at) });
  const t12 = () => R(1, 12) * 60 % 720 + R(0, 11) * 5;
  const RH = ['המחוג הקצר מראה שעות, הארוך מראה דקות.', 'כל מספר בשעון שווה 5 דקות למחוג הארוך.'];
  const shown = m => Math.floor(m / 60) % 12 ? T(m) : '12:' + String(m % 60).padStart(2, '0');
  const readQ = m => timeQ({ key: 'tr' + m, prompt: 'מה השעה בשעון?', visual: clocks([clockSVG(m)]), at: m < 60 ? m + 720 : m, hints: [...RH, `המחוג הארוך: ${m % 5 ? 'סופרים בקפיצות של 5, ואז עוד דקות בודדות' : 'סופרים בקפיצות של 5 מ-12'}. הקצר: השעה שהוא כבר עבר.`], explain: `השעה היא ${eq(shown(m))}. המחוג הקצר ${m % 60 ? 'כבר עבר את' : 'בדיוק על'} ${Math.floor(m / 60) || 12}.` });
  const EV = ['שיעור הנגינה', 'האימון', 'ההצגה', 'חוג הציור', 'משחק הכדורגל', 'הטיול בפארק'];
  const evV = e => /^ה(הצגה)/.test(e) ? ['התחילה', 'הסתיימה', 'נמשכה'] : ['התחיל', 'הסתיים', 'נמשך'];
  const jump = (s, d) => { const e = s + d, f = Math.ceil((s + 1) / 60) * 60; return e > f && s % 60 ? `${eq(`${T(s)} → ${T(f)}`)} (${f - s} דקות), ${eq(`${T(f)} → ${T(e)}`)} (${e - f} דקות)` : `${eq(`${T(s)} → ${T(e)}`)} (${d} דקות)`; };
  const time = {
    read: () => readQ(t12()), readH: () => readQ(until(() => R(60, 719), m => m % 5)),
    which() { const m = until(t12, m => m % 60 !== 0 && m % 60 !== 30), sw = Math.floor(m % 60 / 5) * 60 + (Math.floor(m / 60) % 12) * 5, l = until(() => shuffle([m, ...shuffle(uniq([(m + 60) % 720, (m + 660) % 720, (m + 30) % 720, sw]).filter(x => x !== m)).slice(0, 2)]), a => new Set(a).size === 3), i = l.indexOf(m); return fixed({ key: 'ti' + m, prompt: 'איזה שעון מראה את השעה הזו?', visual: digi(shown(m)) + clocks(l.map((x, k) => clockSVG(x, AL[k]))), hints: ['בשעון דיגיטלי: משמאל לנקודתיים השעה, מימין הדקות.', `${m % 60} דקות: לאיזה מספר מצביע המחוג הארוך? סופרים בקפיצות של 5.`, 'בודקים את המחוג הקצר: הוא אחרי השעה, בדרך לשעה הבאה.'], explain: `המחוג הארוך על ${m % 60 / 5}, והקצר אחרי ${Math.floor(m / 60) || 12}. זה שעון ${AL[i]}.` }, i, AL.map((x, k) => ({ label: 'שעון ' + x, value: k }))); },
    words() { const m = until(t12, m => m % 60 !== 35); return timeQ({ key: 'tw' + m, prompt: `כתבו את השעה: ${hl(say(m))}`, at: m < 60 ? m + 720 : m, hints: ['"רבע" זה 15 דקות. "חצי" זה 30 דקות.', '"ו..." אומר אחרי השעה. "ל..." אומר לפני השעה.', m % 60 > 35 ? 'השעה הזאת עוד לא הגיעה! מתחילים מהשעה שלפניה.' : 'מתחילים מהשעה ומוסיפים את הדקות.'], explain: `${say(m)} = ${eq(shown(m))}` }); },
    toWords() { const m = until(t12, m => ![0, 30, 35].includes(m % 60)); const f = Math.floor(m / 60) * 60, r = m % 60; return choice({ key: 'tt' + m, c1: true, prompt: 'איך אומרים את השעה?', visual: digi(shown(m)), hints: ['בודקים: כמה דקות עברו? האם יותר קרוב לשעה הבאה?', '"ו..." אומר אחרי השעה. "ל..." אומר לפני השעה.', r > 30 ? `כמה דקות חסרות עד השעה הבאה? ${eq(`60 − ${r}`)}` : `עברו ${r} דקות מהשעה.`], explain: `${eq(shown(m))} = ${say(m)}` }, say(m), [f + 60 - r, f + 60 + r, f + 120 - r, f + r + 660].map(x => say((x + 720) % 720))); },
    h24() { const h = R(1, 9), m = R(0, 11) * 5, p = h < 4 ? 'בצהריים' : h < 6 ? 'אחר הצהריים' : h < 8 ? 'בערב' : 'בלילה', x = h * 60 + m; if (Math.random() < .5) return timeQ({ key: 'th' + x, exact: true, prompt: `כתבו בשעון של 24 שעות: ${hl(`${eq(T(x))} ${p}`)}`, at: x + 720, hints: ['אחרי 12 בצהריים ממשיכים לספור: 13, 14, 15...', 'מוסיפים 12 לשעה. הדקות לא משתנות.', `פתרו: ${eq(`${h} + 12`)}`], explain: `${eq(`${h} + 12 = ${h + 12}`)}, ולכן ${eq(T(x + 720))}` }); return timeQ({ key: 'tg' + x, exact: true, prompt: `איך כותבים את השעה הזו ${hl('בשעון של 12 שעות')}?`, visual: digi(T(x + 720)), at: x, hints: ['השעה גדולה מ-12, אז היא אחרי הצהריים.', 'מורידים 12 מהשעה. הדקות לא משתנות.', `פתרו: ${eq(`${h + 12} − 12`)}`], explain: `${eq(`${h + 12} − 12 = ${h}`)}, ולכן ${eq(T(x))} ${p}` }); },
    units() { const o = pick([() => { const h = R(2, 9); return [`כמה דקות יש ב-${h} שעות?`, h * 60, `בשעה אחת יש 60 דקות.`, eq(`${h} × 60 = ${h * 60}`)]; }, () => ['כמה דקות יש ברבע שעה?', 15, 'רבע שעה זה שעה שחילקו ל-4 חלקים שווים.', eq('60 : 4 = 15')], () => ['כמה דקות יש בחצי שעה?', 30, 'חצי שעה זה שעה שחילקו ל-2 חלקים שווים.', eq('60 : 2 = 30')], () => ['כמה דקות יש בשלושת רבעי שעה?', 45, 'רבע שעה זה 15 דקות.', eq('3 × 15 = 45')], () => { const h = R(1, 5), a = pick([15, 30, 45]); return [`כמה דקות הן ${h === 1 ? 'שעה' : h + ' שעות'} ו-${a} דקות?`, h * 60 + a, 'בשעה אחת יש 60 דקות.', eq(`${h * 60} + ${a} = ${h * 60 + a}`)]; }, () => ['כמה שעות יש ביממה?', 24, 'יממה היא יום ולילה יחד.', eq('12 + 12 = 24')], () => { const h = R(2, 8); return [`כמה שעות הן ${h * 60} דקות?`, h, 'כל 60 דקות הן שעה אחת.', eq(`${h * 60} : 60 = ${h}`)]; }])(); return num({ key: 'tu' + o[0], prompt: o[0], answer: o[1], hints: ['מתחילים ממה שיודעים על שעה אחת.', o[2], 'אפשר לצייר שעון ולחלק אותו.'], explain: o[3] }); },
    dur() { const s = R(84, 220) * 5, d = R(3, 11) * 5, e = pick(EV), v = evV(e); return num({ key: `td${s}_${d}`, isWord: true, prompt: `${e} ${v[0]} בשעה ${eq(T(s))} ו${v[1]} בשעה ${eq(T(s + d))}. כמה דקות ${v[2]} ${e}?`, answer: d, hints: ['קופצים מההתחלה אל הסוף.', 'קופצים קודם לשעה השלמה, ואז ממשיכים. זכרו: בשעה 60 דקות, לא 100!', `יוצאים מ-${eq(T(s))}.`], explain: `${jump(s, d)}. ביחד ${d} דקות.` }); },
    end() { const s = R(84, 220) * 5, d = R(3, 18) * 5, e = pick(EV), v = evV(e); return timeQ({ key: `te${s}_${d}`, isWord: true, prompt: `${e} ${v[0]} בשעה ${eq(T(s))} ו${v[2]} ${d} דקות. באיזו שעה ${v[1]} ${e}?`, at: s + d, hints: ['מתקדמים קדימה בזמן.', 'קופצים קודם לשעה השלמה, ואז מוסיפים את מה שנשאר.', `כמה דקות חסרות מ-${eq(T(s))} עד השעה השלמה?`], explain: `${jump(s, d)}. השעה: ${eq(T(s + d))}` }); },
    start() { const s = R(96, 210) * 5, d = R(4, 18) * 5, e = pick(EV), v = evV(e); return timeQ({ key: `ts${s}_${d}`, isWord: true, prompt: `${e} ${v[2]} ${d} דקות ו${v[1]} בשעה ${eq(T(s + d))}. באיזו שעה ${v[0]} ${e}?`, at: s, hints: ['הפעם הולכים אחורה בזמן.', 'קופצים אחורה לשעה השלמה, ואז ממשיכים אחורה.', `יוצאים מ-${eq(T(s + d))} ומורידים.`], explain: `בודקים קדימה: ${jump(s, d)}. ההתחלה: ${eq(T(s))}` }); },
    two() { const s = R(84, 200) * 5, a = R(3, 9) * 5, b = R(3, 9) * 5, [n, g] = pick(NAMES); return timeQ({ key: `t2${s}_${a}_${b}`, isWord: true, prompt: `${n} ${g ? 'התחילה' : 'התחיל'} שיעורי בית בשעה ${eq(T(s))}. חשבון לקח ${a} דקות, ואחר כך קריאה לקחה ${b} דקות. באיזו שעה ${g ? 'סיימה' : 'סיים'} ${n}?`, at: s + a + b, hints: ['יש כאן שתי פעילויות, אחת אחרי השנייה.', 'אפשר לחבר קודם את כל הדקות.', `אחרי החשבון השעה היא ${eq(T(s + a))}.`], explain: `${eq(`${a} + ${b} = ${a + b}`)} דקות. ${jump(s, a + b)}` }); },
    seq() { const d = pick([15, 30, 60, 75, 90]), s = R(12, 30) * 15, l = [0, 1, 2].map(i => s + i * d); return timeQ({ key: `tq${s}_${d}`, prompt: 'השעונים קופצים בקפיצות שוות. מה יראה השעון הרביעי?', visual: `<div class="digis" dir="ltr">${l.map(x => digi(shown(x))).join('<b>→</b>')}</div>`, at: s + 3 * d, hints: ['מגלים כמה זמן עובר בין שעון לשעון.', `בודקים מ-${eq(shown(l[0]))} עד ${eq(shown(l[1]))}.`, 'מוסיפים את אותה קפיצה לשעון השלישי.'], explain: `בכל פעם עוברות ${d} דקות, ולכן השעה הבאה היא ${eq(shown(s + 3 * d))}.` }); }
  };

  /* ---------- שאלות מילוליות ---------- */
  const NAMES = [['יונתן', 0], ['איתי', 0], ['רועי', 0], ['עומר', 0], ['אמיר', 0], ['נועה', 1], ['תמר', 1], ['יעל', 1], ['מאיה', 1], ['ליאן', 1]];
  const W1 = 'נקרא שוב לאט: מה אנחנו יודעים? ומה שואלים?', W3 = 'כתבו תרגיל עם המספרים מהסיפור ופתרו אותו. אפשר גם לצייר!';
  /* story(מפתח, טקסט, רמז, [[תרגיל, תוצאה], ...]) - התוצאה האחרונה היא התשובה */
  const story = (key, text, hint, steps) => num({ key: 'w' + key, isWord: true, prompt: text, answer: steps[steps.length - 1][1], hints: [W1, hint, W3], explain: steps.map(([s, v]) => eq(`${s} = ${v}`)).join(', ') });
  const who = () => { const [n, g] = pick(NAMES); return { n, g, v: (m, f) => g ? f : m }; };
  const S = { plus: (a, b) => [`${a} + ${b}`, a + b], minus: (a, b) => [`${a} − ${b}`, a - b], times: (a, b) => [`${a} × ${b}`, a * b], div: (a, b) => [`${a} : ${b}`, a / b] };
  const word = {
    0() { const [a, b] = carryAdd(), w = who(); return story(`0_${a}_${b}`, `ל${w.n} היו ${a} מדבקות. ${w.v('הוא קיבל', 'היא קיבלה')} מסבתא עוד ${b} מדבקות. כמה מדבקות יש ל${w.n} עכשיו?`, 'כשמקבלים עוד, הכמות גדלה או קטנה?', [S.plus(a, b)]); },
    1() { const [a, b] = carrySub(), w = who(); return story(`1_${a}_${b}`, `ל${w.n} היו ${a} גוגואים. ${w.v('הוא נתן', 'היא נתנה')} לחברים ${b} גוגואים. כמה גוגואים נשארו?`, 'כשנותנים, הכמות גדלה או קטנה?', [S.minus(a, b)]); },
    2() { const [a, b] = fac(); return story(`2_${a}_${b}`, `בארון הכיתה יש ${a} קופסאות. בכל קופסה ${b} עפרונות. כמה עפרונות יש בסך הכול?`, 'קבוצות שוות: איזו פעולה מתאימה?', [S.times(a, b)]); },
    3() { const [a, b] = fac(), w = who(); return story(`3_${a}_${b}`, `${w.n} ${w.v('חילק', 'חילקה')} ${a * b} עוגיות שווה בשווה בין ${a} חברים. כמה עוגיות קיבל כל חבר?`, 'מחלקים שווה בשווה. איזו פעולה זו?', [S.div(a * b, a)]); },
    4() { const [a, b] = until(fac, ([a, b]) => a * b <= 40); return story(`4_${a}_${b}`, `בחצר יש ${a * b} ילדים. המורה מחלקת אותם לקבוצות של ${a} ילדים. כמה קבוצות יהיו?`, 'כמה קבוצות שוות אפשר ליצור?', [S.div(a * b, a)]); },
    5() { const [a, b] = carrySub(), w = who(), x = until(who, x => x.n !== w.n); return story(`5_${a}_${b}`, `ל${w.n} יש ${a} קלפים ול${x.n} יש ${b} קלפים. כמה קלפים יותר יש ל${w.n}?`, 'שואלים על ההפרש ביניהם.', [S.minus(a, b)]); },
    6() { const a = R(25, 58), b = R(15, 40), w = who(); return story(`6_${a}_${b}`, `${w.n} ${w.v('קנה', 'קנתה')} ספר ב-${a} ₪ ומשחק ב-${b} ₪. כמה ${w.v('הוא שילם', 'היא שילמה')} ביחד?`, 'מחיר של שני דברים ביחד.', [S.plus(a, b)]); },
    7() { const p = pick([50, 100]), a = R(12, p - 5), w = who(); return story(`7_${p}_${a}`, `${w.n} ${w.v('קנה', 'קנתה')} כדור ב-${a} ₪ ${w.v('ושילם', 'ושילמה')} בשטר של ${p} ₪. כמה עודף ${w.v('הוא קיבל', 'היא קיבלה')}?`, 'עודף הוא מה שנשאר אחרי ששילמו.', [S.minus(p, a)]); },
    8() { const [a, b] = carryAdd(); return story(`8_${a}_${b}`, `בספריית בית הספר היו ${a} ספרים. הספרייה קנתה עוד ${b} ספרים. כמה ספרים יש בה עכשיו?`, 'הספרייה גדלה. איזו פעולה מתאימה?', [S.plus(a, b)]); },
    9() { const [a, b] = carrySub(); return story(`9_${a}_${b}`, `בפארק היו ${a} מבקרים. בצהריים ${b} מבקרים הלכו הביתה. כמה מבקרים נשארו בפארק?`, 'חלק הלכו. איזו פעולה מתאימה?', [S.minus(a, b)]); },
    10() { const [n, k, w] = pick([['תלת-אופנים', 3, 'גלגלים'], ['מכוניות', 4, 'גלגלים'], ['אופניים', 2, 'גלגלים'], ['חתולים', 4, 'רגליים'], ['נמלים', 6, 'רגליים'], ['עכבישים', 8, 'רגליים']]), a = R(3, 10), e = /מכוניות|נמלים/.test(n) ? 'לכל אחת' : 'לכל אחד', p = n === 'אופניים' ? 'זוגות אופניים' : n; return story(`10_${n}${a}`, `ברחוב יש ${a} ${p}. ${n === 'אופניים' ? 'לכל זוג' : e} יש ${k} ${w}. כמה ${w} יש לכולם יחד?`, 'לכל אחד יש אותו מספר. אלה קבוצות שוות.', [S.times(a, k)]); },
    11() { const [a, b] = fac(); return story(`11_${a}_${b}`, `באולם סידרו ${a} שורות של כיסאות, ובכל שורה ${b} כיסאות. כמה כיסאות יש באולם?`, 'שורות שוות: איזו פעולה מתאימה?', [S.times(a, b)]); },
    12() { const [a, b] = until(fac, ([a, b]) => a * b > 12), c = R(2, 9); return story(`12_${a}_${b}_${c}`, `למסיבת הכיתה קנו ${a} חבילות של ${b} בלונים. ${c} בלונים התפוצצו. כמה בלונים נשארו?`, 'שני שלבים: קודם כמה בלונים היו בהתחלה.', [S.times(a, b), S.minus(a * b, c)]); },
    13() { const a = R(20, 50), b = R(5, 15), c = R(4, 18); return story(`13_${a}_${b}_${c}`, `באוטובוס היו ${a} נוסעים. בתחנה ירדו ${b} ועלו ${c}. כמה נוסעים יש עכשיו באוטובוס?`, 'שני שלבים: קודם ירדו, אחר כך עלו.', [S.minus(a, b), S.plus(a - b, c)]); },
    14() { const [a, b] = until(fac, ([, b]) => b > 2), w = who(); return story(`14_${a}_${b}`, `בספר יש ${a * b} עמודים. ${w.n} ${w.v('קורא', 'קוראת')} ${a} עמודים בכל יום. בכמה ימים ${w.v('יסיים', 'תסיים')} ${w.n} את הספר?`, 'כמה פעמים נכנס יום קריאה אחד בכל הספר?', [S.div(a * b, a)]); },
    15() { const a = R(3, 10), k = R(2, 6), w = who(), x = until(who, x => x.n !== w.n); return story(`15_${a}_${k}`, `${w.n} ${w.v('אסף', 'אספה')} ${a} צדפים. ${x.n} ${x.v('אסף', 'אספה')} פי ${k} צדפים. כמה צדפים ${x.v('אסף', 'אספה')} ${x.n}?`, '"פי" אומר כמה פעמים.', [S.times(a, k)]); },
    17() { const a = R(3, 9), b = R(2, 9); return story(`17_${a}_${b}`, `בקבוק מים עולה ${a} ₪. כמה עולים ${b} בקבוקים?`, 'אותו מחיר כמה פעמים. איזו פעולה זו?', [S.times(b, a)]); },
    18() { const a = R(3, 9), b = R(2, 9); return story(`18_${a}_${b}`, `ארטיק עולה ${a} ₪. שילמנו ${a * b} ₪. כמה ארטיקים קנינו?`, `כמה פעמים ${a} נכנס בסכום?`, [S.div(a * b, a)]); },
    20() { const [a, b] = carrySub(); return story(`20_${a}_${b}`, `בספרייה היו ${a} ספרים. השבוע השאילו ${b} ספרים. כמה ספרים נשארו בספרייה?`, 'ספרים שהשאילו יצאו מהספרייה.', [S.minus(a, b)]); },
    22() { const a = pick([5, 10, 15, 20]), b = R(2, a > 10 ? 5 : 9), w = who(); return story(`22_${a}_${b}`, `${w.n} ${w.v('מתאמן', 'מתאמנת')} בנגינה ${a} דקות בכל יום. כמה דקות ${w.v('הוא מתאמן', 'היא מתאמנת')} ב-${b} ימים?`, 'אותו מספר דקות בכל יום.', [S.times(b, a)]); },
    24() { const [a, b] = until(carryAdd, ([, b]) => b < 100); return story(`24_${a}_${b}`, `ביום ראשון קטפו בפרדס ${a} תפוזים. ביום שני קטפו ${b} תפוזים יותר מאשר ביום ראשון. כמה תפוזים קטפו ביום שני?`, 'ביום שני קטפו יותר. כמה יותר?', [S.plus(a, b)]); },
    op() { const [a, b] = until(fac, ([a, b]) => a !== b), w = who(), d = Math.random() < .5; const N = d ? a * b : a; return choice({ key: `wo${a}_${b}${d}`, isWord: true, c1: true, prompt: (d ? `${w.n} ${w.v('חילק', 'חילקה')} ${N} קלפים שווה בשווה בין ${b} חברים. כמה קלפים קיבל כל חבר?` : `בכיתה ${a} שולחנות. ליד כל שולחן ${b} כיסאות. כמה כיסאות יש?`) + ` ${hl('איזה תרגיל מתאים?')}`, hints: ['לא צריך לפתור! רק לבחור פעולה.', 'האם מחלקים, או שיש קבוצות שוות?', 'אומרים את הסיפור במילים שלכם.'], explain: d ? eq(`${N} : ${b} = ${a}`) : eq(`${a} × ${b} = ${a * b}`) }, d ? `${N} : ${b}` : `${a} × ${b}`, d ? [`${N} − ${b}`, `${N} + ${b}`] : [`${a} + ${b}`, a > b ? `${a} − ${b}` : `${b} − ${a}`]); },
    h0() { const a = R(3, 9), b = R(2, 5), w = who(); return story(`h0_${a}_${b}`, `${w.n} ${w.v('קנה', 'קנתה')} ${a} מחברות. כל מחברת עולה ${b} ₪. ${w.v('הוא שילם', 'היא שילמה')} בשטר של 50 ₪. כמה עודף ${w.v('הוא קיבל', 'היא קיבלה')}?`, 'שני שלבים: קודם כמה עולות כל המחברות, ואז עודף.', [S.times(a, b), S.minus(50, a * b)]); },
    h1() { const a = R(12, 60), b = R(3, 10), c = R(2, 8), w = who(); return story(`h1_${a}_${b}_${c}`, `בקופה של ${w.n} יש ${a} ₪. בכל שבוע ${w.v('הוא מוסיף', 'היא מוסיפה')} ${b} ₪. כמה כסף יהיה בקופה אחרי ${c} שבועות?`, 'שני שלבים: קודם כמה נוסף בכל השבועות.', [S.times(c, b), S.plus(a, c * b)]); },
    h2() { const a = R(12, 49), u = R(1, 9), b = R(1, 3) * 10 + u, c = R(1, 3) * 10 + 10 - u, w = who(); return story(`h2_${a}_${b}_${c}`, `${w.n} ${w.v('קרא', 'קראה')} ספר: ביום ראשון ${a} עמודים, ביום שני ${b} וביום שלישי ${c}. כמה עמודים ${w.v('קרא', 'קראה')} ${w.n} בסך הכול?`, 'שלושה מספרים. חפשו שניים שקל לחבר!', [S.plus(b, c), S.plus(a, b + c)]); },
    h3() { const [a, b] = until(fac, ([, b]) => b > 3), c = R(1, b - 1), w = who(); return story(`h3_${a}_${b}_${c}`, `${w.n} ${w.v('חילק', 'חילקה')} ${a * b} סוכריות שווה בשווה בין ${a} חברים. כל חבר אכל ${c === 1 ? 'סוכרייה אחת' : c + ' סוכריות'}. כמה סוכריות נשארו לכל חבר?`, 'שני שלבים: כמה קיבל כל חבר, ואז כמה נשאר לו.', [S.div(a * b, a), S.minus(b, c)]); },
    h4() { const [a, b] = carryAdd(); return story(`h4_${a}_${b}`, `אחרי שהשאילו מהספרייה ${a} ספרים, נשארו בה ${b} ספרים. כמה ספרים היו בספרייה בהתחלה?`, 'חוזרים להתחלה: מחזירים את הספרים שיצאו.', [S.plus(a, b)]); },
    h5() { const [a, b] = fac(), c = R(2, 5); return story(`h5_${a}_${b}_${c}`, `לטיול יצאו ${a * b} ילדים בקבוצות של ${a}. כל קבוצה קיבלה ${c} פנסים. כמה פנסים חולקו?`, 'שני שלבים: קודם כמה קבוצות יש.', [S.div(a * b, a), S.times(b, c)]); },
    h7() { const a = R(120, 380), b = R(25, 95), w = who(), x = until(who, x => x.n !== w.n); return story(`h7_${a}_${b}`, `ל${w.n} יש ${a} בולים. ל${x.n} יש ${b} בולים יותר מאשר ל${w.n}. כמה בולים יש לשניהם יחד?`, `שני שלבים: קודם כמה בולים יש ל${x.n}.`, [S.plus(a, b), S.plus(a, a + b)]); },
    h8() { const [a, b] = until(carryAdd, ([a, b]) => a + b > 300), c = R(60, 199); return story(`h8_${a}_${b}_${c}`, `במגרש ישבו ${a} אוהדים ביציע אחד ו-${b} אוהדים ביציע שני. במחצית ${c} אוהדים הלכו הביתה. כמה אוהדים נשארו?`, 'שני שלבים: קודם כמה אוהדים היו ביחד.', [S.plus(a, b), S.minus(a + b, c)]); },
    h9() { const p = R(120, 400), a = R(4, 10), b = R(3, 9), w = who(); return story(`h9_${p}_${a}_${b}`, `בספר יש ${p} עמודים. ${w.n} ${w.v('קרא', 'קראה')} ${a} עמודים בכל יום במשך ${b} ימים. כמה עמודים נשארו לקרוא?`, 'שני שלבים: קודם כמה עמודים כבר נקראו.', [S.times(b, a), S.minus(p, a * b)]); },
    h10() { const a = R(2, 5), b = R(2, 5), c = R(3, 10); return story(`h10_${a}_${b}_${c}`, `ליד כל שולחן יושבים ${a} בנים ו-${b} בנות. בחדר יש ${c} שולחנות כאלה. כמה ילדים יושבים בחדר?`, 'שני שלבים: קודם כמה ילדים ליד שולחן אחד.', [S.plus(a, b), S.times(c, a + b)]); }
  };

  const TOPICS = {
    pv: { name: 'המבנה העשרוני', gen: pv, hard: ['composeH', 'plusminusH', 'compareExp', 'props'] },
    add: { name: 'חיבור וחיסור', gen: add, hard: ['zeros', 'chain', 'digitH', 'cmpNoCalc', 'ineq'] },
    mul: { name: 'כפל וחילוק', gen: mul, hard: ['chainMul', 'chainMD', 'ineqMul', 'commut'] },
    ops: { name: 'סדר פעולות', gen: ops, hard: ['bigParH', 'long', 'where', 'miss'] },
    ang: { name: 'זוויות', gen: ang, hard: ['compareH', 'extremeH'] },
    time: { name: 'מדידת זמן', gen: time, hard: ['readH', 'start', 'two', 'seq'] },
    word: { name: 'שאלות מילוליות', gen: word, hard: ['h0', 'h1', 'h2', 'h3', 'h4', 'h5', 'h7', 'h8', 'h9', 'h10'] }
  };
  const bags = {}, recent = [];
  function make(topic, hard, sub) {
    const t = TOPICS[topic];
    if (!sub) { const id = topic + !!hard; if (!bags[id]?.length) bags[id] = shuffle(hard ? t.hard : Object.keys(t.gen).filter(k => !t.hard.includes(k))); sub = bags[id].pop(); }
    let q; for (let i = 0; i < 30; i++) { q = t.gen[sub](); if (!recent.includes(q.key)) break; }
    recent.push(q.key); if (recent.length > 40) recent.shift();
    return { ...q, topic, sub, hard: !!hard };
  }
  function isRight(q, v) {
    if (!q.time) return v === q.answer;
    const h = Math.floor(v / 100), m = v % 100; if (m > 59 || h > 24) return false;
    const x = h * 60 + m; return q.exact ? x === q.at : x % 720 === q.at % 720;
  }
  const answerText = q => q.time ? eq(q.exact || q.at >= 780 ? T(q.at) : shown(q.at)) : q.type === 'choice' ? q.choices.find(c => c.value === q.answer).label : eq(q.answer);
  return { TOPICS, make, isRight, answerText, R, pick, shuffle };
})();
if (typeof module !== 'undefined') module.exports = MathQ;
