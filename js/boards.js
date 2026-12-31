/* הלוחות בכיתות: ניגשים, מסתכלים מקרוב ולומדים טריק. בכל לוח שניים או שלושה טריקים, ובסוף כל אחד שאלה קטנה.
   שלב: { v: ציור, t: הסבר }. שלב עם c הוא שאלה: c = תשובות, a = המספר של הנכונה (מ-0), no = רמז אחרי טעות.
   <i class="y">, "p", "b", "g" = גיר צהוב, ורוד, כחול, ירוק */
const Boards = (() => {
  const Y = '#ffe07a', K = '#ff9ec0', BL = '#8cd4f5', G = '#a8f0a0', W = '#f4f8ee';
  const eq = t => `<div class="ceq" dir="ltr">${t}</div>`, y = t => `<i class="y">${t}</i>`, p = t => `<i class="p">${t}</i>`, b = t => `<i class="b">${t}</i>`, g = t => `<i class="g">${t}</i>`;
  const svg = (w, h, s) => `<svg viewBox="0 0 ${w} ${h}" style="--r:${w / h}" aria-hidden="true">${s}</svg>`;
  const txt = (x, y, t, c = W, s = 20) => `<text x="${x}" y="${y}" fill="${c}" font-size="${s}" text-anchor="middle" direction="${/[א-ת]/.test(t) ? 'rtl' : 'ltr'}">${t}</text>`;
  const line = (a, b, c, d, col = W, w = 4) => `<path d="M${a} ${b}L${c} ${d}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  /* בתים: [שם, ספרה, צבע] משמאל לימין */
  const houses = l => svg(l.length * 90 + 10, 128, l.map(([n, d, c], i) => { const x = i * 90 + 10; return `<path d="M${x} 48L${x + 40} 10L${x + 80} 48" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><rect x="${x + 8}" y="48" width="64" height="52" fill="none" stroke="${c}" stroke-width="4"/>${txt(x + 40, 89, d, W, 42)}${txt(x + 40, 122, n, c, 18)}`; }).join(''));
  /* ציר עם קפיצות: [מיקום, מספר] ו-[מ, עד, טקסט, צבע] */
  const hops = (pts, js) => svg(340, 130, line(10, 92, 330, 92) + pts.map(([x, n]) => line(x, 84, x, 100) + txt(x, 122, n, W, 22)).join('') + js.map(([a, b, t, c]) => { const m = (a + b) / 2, h = 34 + (b - a) * .1; return `<path d="M${a} 84Q${m} ${84 - h * 1.6} ${b} 84" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M${b - 10} 74L${b} 84L${b - 1} 70" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${txt(m, 84 - h * .8 - 12, t, c, 22)}`; }).join(''));
  /* עשר אצבעות. fold = איזו אצבע מקופלת, משמאל */
  const hands = (fold, col) => svg(344, 140, Array.from({ length: 10 }, (_, i) => { const x = 10 + i * 31 + (i > 4 ? 22 : 0), top = [34, 18, 10, 18, 52][i > 4 ? 9 - i : i], f = i + 1 === fold, c = f ? '#6a8a7a' : !col ? W : i + 1 < fold ? Y : BL; return `<rect x="${x}" y="${f ? 74 : top}" width="22" height="${(f ? 26 : 100 - top)}" rx="11" fill="${c}"/>${txt(x + 11, 134, i + 1, f ? K : W, 17)}`; }).join('') + `<rect x="10" y="88" width="146" height="28" rx="10" fill="${col && fold > 5 ? Y : W}"/><rect x="187" y="88" width="146" height="28" rx="10" fill="${col && fold < 6 ? BL : W}"/>`);
  const dots = (rows, cut, cols) => svg(cols * 24 + 90, rows * 20 + 6, Array.from({ length: rows * cols }, (_, i) => { const r = Math.floor(i / cols), c = i % cols; return `<circle cx="${14 + c * 24}" cy="${12 + r * 20}" r="7.5" fill="${r < cut ? Y : BL}"/>`; }).join('') + txt(cols * 24 + 46, cut * 10 + 9, `${cut} × ${cols}`, Y, 19) + txt(cols * 24 + 46, cut * 20 + (rows - cut) * 10 + 9, `${rows - cut} × ${cols}`, BL, 19));
  /* זווית: קודקוד ב-(cx,cy), קרן אחת ימינה. page = פינת דף מונחת עליה */
  const angle = (cx, cy, deg, c, page) => { const a = deg * Math.PI / 180, R = 78, s = 26; return (page ? `<rect x="${cx}" y="${cy - 62}" width="62" height="62" fill="#fffaf0" opacity=".9"/>${line(cx + 12, cy - 48, cx + 50, cy - 48, '#c8d0dc', 3)}${line(cx + 12, cy - 38, cx + 50, cy - 38, '#c8d0dc', 3)}` : '') + line(cx, cy, cx + R, cy, c, 5) + line(cx, cy, cx + R * Math.cos(a), cy - R * Math.sin(a), c, 5) + `<path d="M${cx + s} ${cy}A${s} ${s} 0 0 0 ${cx + s * Math.cos(a)} ${cy - s * Math.sin(a)}" fill="none" stroke="${c}" stroke-width="4"/>`; };
  /* שעון. hop = לסמן את הדקות מסביב, hot = איזה מספר מודגש */
  const clock = (H, M, hop, hot) => { const at = (n, r) => [100 + Math.sin(n * Math.PI / 6) * r, 100 - Math.cos(n * Math.PI / 6) * r], h1 = at(H + M / 60, 38), m1 = at(M / 5, 58); return svg(200, 200, `<circle cx="100" cy="100" r="76" fill="none" stroke="${W}" stroke-width="5"/>` + Array.from({ length: 12 }, (_, i) => { const n = i + 1, [x, y2] = at(n, 63), [a, c] = at(n, 90); return txt(x, y2 + 6, n, n === hot ? K : W, 16) + (hop ? txt(a, c + 5, n * 5 % 60 || 60, Y, 14) : ''); }).join('') + (H == null ? '' : line(100, 100, ...h1, BL, 8)) + line(100, 100, ...m1, Y, 5) + `<circle cx="100" cy="100" r="6" fill="${W}"/>`); };
  /* משפחה של כפל וחילוק: הגדול למעלה, השניים האחרים למטה */
  const family = (n, a, c) => svg(240, 130, line(120, 38, 58, 92, '#5d9a80', 4) + line(120, 38, 182, 92, '#5d9a80', 4) + [[120, 34, n, Y], [52, 100, a, K], [188, 100, c, BL]].map(([x, q, t, k]) => `<circle cx="${x}" cy="${q - 4}" r="28" fill="#2f6b52" stroke="${k}" stroke-width="4"/>${txt(x, q + 5, t, W, 26)}`).join('') + txt(120, 108, '×', W, 26));
  const pills = l => `<div class="pills">${l.map(([t, c], i) => `<span style="--c:${c}"><b>${i + 1}</b>${t}</span>`).join('')}</div>`;

  const L = {
    class: [
      { name: 'לכל ספרה יש בית', mon: 'eraser', steps: [
        { v: houses([['מאות', 3, Y], ['עשרות', 5, K], ['יחידות', 2, BL]]), t: 'כל ספרה גרה בבית. הבית קובע כמה היא שווה.' },
        { v: eq(`${y(300)} + ${p(50)} + ${b(2)}`) + eq('= 352'), t: 'פותחים את הדלתות: 3 מאות, 5 עשרות ו-2 יחידות. ביחד יוצא 352.' },
        { v: houses([['מאות', 4, Y], ['עשרות', 0, K], ['יחידות', 7, BL]]), t: 'האפס הוא שומר הבית. אין עשרות? הוא שומר על המקום, כדי ש-407 לא יהפוך ל-47.' },
        { v: eq(`3${p(5)}2`), t: 'כמה שווה הספרה 5 במספר 352?', c: ['5', '50', '500'], a: 1, no: 'באיזה בית היא גרה? בבית של העשרות.' }] },
      { name: 'קפיצה לעשר', mon: 'pencil', steps: [
        { v: eq('38 + 25 = ?'), t: 'רובוטי אוהב לנחות על עשרות שלמות, כי משם קל לקפוץ.' },
        { v: hops([[50, 38], [120, 40]], [[50, 120, '+2', Y]]), t: 'קפיצה קטנה: מ-38 ל-40. לקחנו 2 מתוך ה-25, ונשארו 23.' },
        { v: hops([[50, 38], [120, 40], [290, 63]], [[50, 120, '+2', Y], [120, 290, '+23', BL]]), t: 'קפיצה גדולה: 40 ועוד 23 הם 63. נחיתה מושלמת!' },
        { v: eq('47 + 6 = ?'), t: 'מ-47 קופצים ל-50. כמה עוד נשאר לקפוץ?', c: ['3', '4', '6'], a: 0, no: 'מ-47 ל-50 קופצים 3. כמה נשאר מתוך ה-6?' }] }],
    class1: [
      { name: 'פינת הדף הקסומה', mon: 'compass', steps: [
        { v: svg(200, 110, angle(60, 95, 90, Y, 1)), t: 'לכל דף יש פינה, והיא בדיוק זווית ישרה. זה הכלי הסודי שלנו!' },
        { v: svg(200, 110, angle(50, 95, 45, G, 1)), t: 'הזווית מתחבאת מאחורי הדף? היא צרה יותר, וזאת זווית חדה. כמו מקור של יונה.' },
        { v: svg(200, 110, angle(90, 95, 135, K, 1)), t: 'הזווית יוצאת מהדף? היא רחבה יותר, וזאת זווית קהה. כמו פיהוק ענקי.' },
        { v: svg(200, 110, angle(90, 95, 120, BL)), t: 'איזו זווית זאת?', c: ['חדה', 'ישרה', 'קהה'], a: 2, no: 'דמיינו פינת דף על הזווית. היא יוצאת החוצה, או מתחבאת?' }] },
      { name: 'קפיצות של חמש', mon: 'clock', steps: [
        { v: clock(3, 0), t: 'המחוג הקצר והכחול מראה שעות. המחוג הארוך והצהוב מראה דקות.' },
        { v: clock(null, 15, 1), t: 'המחוג הארוך קופץ בחמישיות: כל מספר על השעון שווה 5 דקות. 5, 10, 15...' },
        { v: clock(3, 30, 1, 6), t: 'הוא עומד על 6? שש כפול חמש הם 30. השעה 3:30, שלוש וחצי.' },
        { v: clock(null, 20, 0, 4), t: 'המחוג הארוך עומד על 4. כמה דקות עברו?', c: ['4', '20', '40'], a: 1, no: 'סופרים בקפיצות: 5, 10, 15, ומה אחר כך?' }] }],
    science: [
      { name: 'תשע באצבעות', mon: 'board', steps: [
        { v: hands(0), t: 'לוח הכפל של 9 מסתתר בידיים! פותחים עשר אצבעות וסופרים משמאל.' },
        { v: eq(`9 × ${p(4)}`) + hands(4), t: 'כמה הם 9 כפול 4? מקפלים את האצבע הרביעית.' },
        { v: hands(4, 1) + eq(`${y(3)}${b(6)}`), t: 'לפני המקופלת יש 3 עשרות, ואחריה 6 יחידות. התשובה: 36!' },
        { v: eq(`9 × ${p(7)}`) + hands(7), t: 'קיפלנו את האצבע השביעית. כמה הם 9 כפול 7?', c: ['56', '63', '72'], a: 1, no: 'סופרים את האצבעות לפני המקופלת, ואז את אלה שאחריה.' }] },
      { name: 'לפרק ולנצח', mon: 'bag', steps: [
        { v: eq('7 × 6 = ?'), t: 'תרגיל גדול מדי? שוברים אותו לשני תרגילים קלים.' },
        { v: dots(7, 5, 6), t: '7 שורות הן 5 שורות ועוד 2 שורות. בכל שורה 6.' },
        { v: eq(`${y(30)} + ${b(12)} = 42`), t: '5 כפול 6 הם 30, ו-2 כפול 6 הם 12. מחברים: 42. המפלצת נוצחה!' },
        { v: eq(`8 × 6 = ${y('5 × 6')} + ${b('? × 6')}`), t: 'איזה מספר חסר?', c: ['2', '3', '6'], a: 1, no: '8 הם 5 ועוד כמה?' }] },
      { name: 'חילוק הפוך', mon: 'board', steps: [
        { v: eq('24 : 6 = ?'), t: 'חילוק נראה קשה? שואלים אותו הפוך: 6 כפול כמה הם 24?' },
        { v: eq(`6 × ${y(4)} = 24`) + eq(`24 : 6 = ${y(4)}`), t: '6 כפול 4 הם 24, אז 24 לחלק ל-6 הם 4. אותו סוד, משני הצדדים.' },
        { v: family(24, 4, 6), t: '4, 6 ו-24 הם משפחה. מי שזוכר כפל אחד, קיבל במתנה גם שני תרגילי חילוק!' },
        { v: eq('56 : 7 = ?'), t: '7 כפול כמה הם 56?', c: ['6', '7', '8'], a: 2, no: '7 כפול 7 הם 49. צריך עוד 7.' }] }],
    computers: [
      { name: 'התור לתרגיל', mon: 'calc', steps: [
        { v: pills([['סוגריים', Y], ['כפל וחילוק', K], ['חיבור וחיסור', BL]]), t: 'בתרגיל יש תור, וכולם מחכים בו יפה. הסוגריים תמיד ראשונים.' },
        { v: eq(`2 + ${p('3 × 4')}`) + eq(`2 + ${p(12)} = 14`), t: 'הכפל לפני החיבור בתור. קודם 3 כפול 4, ורק אז מוסיפים 2.' },
        { v: eq(`${y('(2 + 3)')} × 4`) + eq(`${y(5)} × 4 = 20`), t: 'הגיעו סוגריים? הם נכנסים ראשונים. אותם מספרים, תשובה אחרת!' },
        { v: eq('10 − 2 × 3 = ?'), t: 'מי ראשון בתור, וכמה יוצא?', c: ['24', '16', '4'], a: 2, no: 'קודם 2 כפול 3, ואז מחסירים מ-10.' }] },
      { name: 'בלשים בסיפור', mon: 'book', steps: [
        { v: '<p class="tale">בכל קופסה 6 כדורי פלאפל. קנינו 3 קופסאות ואכלנו 4 כדורים. כמה נשארו?</p>', t: 'שאלה מילולית היא תעלומה. בלשים טובים קוראים אותה פעמיים.' },
        { v: '<p class="tale">בכל קופסה <i class="y">6 כדורי פלאפל</i>. קנינו <i class="y">3 קופסאות</i> ואכלנו <i class="y">4 כדורים</i>. <i class="p">כמה נשארו?</i></p>', t: 'מסמנים רמזים: בצהוב מה שיודעים, ובוורוד מה ששואלים.' },
        { v: eq(`3 × 6 = ${y(18)}`) + eq(`${y(18)} − 4 = 14`), t: '"בכל קופסה" הוא רמז לכפל, ו"אכלנו" הוא רמז לחיסור. התעלומה נפתרה: 14!' },
        { v: '<p class="tale">12 ארטיקים <i class="y">חולקו שווה בשווה</i> בין 4 חברים. כמה קיבל כל אחד?</p>', t: 'איזה תרגיל מתאים?', c: ['12 : 4', '12 × 4', '12 − 4'], a: 0, no: 'לחלק שווה בשווה, זה רמז ל...' }] },
      { name: 'עשרה הופכים לאחד', mon: 'eraser', steps: [
        { v: pills([['10 יחידות = עשרת', BL], ['10 עשרות = מאה', K], ['10 מאות = אלף', Y]]), t: 'התאספו עשרה? הם מתחלפים באחד גדול יותר, ועוברים לבית הבא.' },
        { v: eq(`${p(24)} × 10 = 240`), t: 'כמה הם 24 עשרות? 20 עשרות הן 200, ועוד 4 עשרות הן 40. ביחד 240.' },
        { v: eq(`${p(37)}0`), t: 'וכמה עשרות מסתתרות ב-370? מכסים את האפס באצבע ורואים: 37 עשרות.' },
        { v: eq(`${p(60)} × 10 = ?`), t: 'איזה מספר הוא 60 עשרות?', c: ['6', '60', '600'], a: 2, no: '10 עשרות הן מאה. כמה מאות יש ב-60 עשרות?' }] }],
    /* שני הלוחות במסדרון של קומה 1 */
    hall2: [
      { name: 'כמה זמן עבר?', mon: 'clock', steps: [
        { v: eq(`${y('8:40')} ← ${b('10:15')}`.replace('←', '→')), t: 'הסרט התחיל ב-8:40 והסתיים ב-10:15. כמה זמן הוא נמשך? יוצאים לקפוץ!' },
        { v: hops([[50, '8:40'], [120, '9:00']], [[50, 120, '20', Y]]), t: 'קפיצה ראשונה, עד השעה השלמה הקרובה: 20 דקות.' },
        { v: hops([[40, '8:40'], [110, '9:00'], [220, '10:00'], [300, '10:15']], [[40, 110, '20', Y], [110, 220, 'שעה', K], [220, 300, '15', BL]]), t: 'אחר כך שעה שלמה, ועוד 15 דקות. ביחד: שעה ו-35 דקות.' },
        { v: hops([[50, '3:50'], [130, '4:00'], [270, '4:20']], [[50, 130, '?', Y], [130, 270, '?', BL]]), t: 'כמה דקות עברו מ-3:50 עד 4:20?', c: ['20', '30', '70'], a: 1, no: 'עד 4:00 עברו 10 דקות. כמה עוד עד 4:20?' }] },
      { name: 'שעון של 24', mon: 'clock', steps: [
        { v: clock(5, 0), t: 'חמש בבוקר או חמש אחר הצהריים? בשעון מחוגים הן נראות אותו דבר.' },
        { v: eq(`5 + ${y(12)} = 17`), t: 'בשעון דיגיטלי ממשיכים לספור אחרי הצהריים: 13, 14, 15... לכן מוסיפים 12. חמש אחר הצהריים היא 17:00.' },
        { v: eq('20:15') + eq(`20 − ${y(12)} = 8`), t: 'ובחזרה? מחסירים 12. השעה 20:15 היא 8:15 בערב. הדקות לא זזות!' },
        { v: eq('19:00'), t: 'איזו שעה זאת בערב?', c: ['5', '7', '9'], a: 1, no: 'מחסירים 12 מ-19.' }] }],
    hall2b: [
      { name: 'פורטים עשרת', mon: 'pencil', steps: [
        { v: eq(`5${b(2)} − 1${b(7)} = ?`), t: 'ביחידות יש רק 2, וצריך להוריד 7. אין מספיק? הולכים לשכן, לבית העשרות.' },
        { v: houses([['עשרות', 4, K], ['יחידות', 12, BL]]), t: 'פורטים עשרת אחת ל-10 יחידות. עכשיו יש 4 עשרות ו-12 יחידות, וזה עדיין 52!' },
        { v: eq(`${b('12 − 7')} = 5`) + eq(`${p('40 − 10')} = 30`), t: 'עכשיו זה קל: 5 יחידות ועוד 3 עשרות. התשובה היא 35.' },
        { v: eq('63 − 28 = ?'), t: 'פרטנו עשרת אחת מתוך 63. כמה יחידות יש עכשיו?', c: ['3', '10', '13'], a: 2, no: 'היו 3 יחידות, וקיבלנו עוד 10.' }] },
      { name: 'חיסור בקפיצות', mon: 'bag', steps: [
        { v: eq('402 − 398 = ?'), t: 'המספרים קרובים? לא חייבים לפרוט. סופרים מהקטן עד הגדול.' },
        { v: hops([[60, 398], [170, 400]], [[60, 170, '+2', Y]]), t: 'מ-398 קופצים 2 ונוחתים על 400.' },
        { v: hops([[60, 398], [170, 400], [280, 402]], [[60, 170, '+2', Y], [170, 280, '+2', BL]]), t: 'עוד קפיצה של 2, והגענו ל-402. 2 ועוד 2 הם 4, וזאת התשובה!' },
        { v: eq('301 − 295 = ?'), t: 'קופצים מ-295 עד 301. כמה יוצא?', c: ['4', '6', '106'], a: 1, no: 'מ-295 ל-300 קופצים 5. כמה עוד עד 301?' }] },
      { name: 'היונה הרעבה', mon: 'pigeon', steps: [
        { v: eq(`472 ${y('&gt;')} 427`), t: 'הסימן הוא מקור פתוח של יונה רעבה. הוא תמיד נפתח אל המספר הגדול!' },
        { v: eq(`${y(4)}72`) + eq(`${y(4)}27`), t: 'מי גדול יותר? מתחילים מהמאות. 4 מול 4, תיקו! עוברים לעשרות.' },
        { v: eq(`4${p(7)}2`) + eq(`4${p(2)}7`), t: '7 עשרות מול 2 עשרות: 472 גדול יותר. ביחידות כבר לא צריך להציץ.' },
        { v: eq('358 ? 385'), t: 'איזה סימן מתאים באמצע?', c: ['&lt;', '=', '&gt;'], a: 0, no: 'המאות שוות. באיזה מספר יש יותר עשרות?' }] }]
  };

  /* במסדרון תלויים לוחות מודעות: דף נעוץ על שעם, ובמקום גיר צבעים שנקראים על נייר */
  const CORK = ['hall2', 'hall2b'], INK = { [Y]: '#a86200', [K]: '#c2256e', [BL]: '#1f6fb2', [G]: '#2e7d32', [W]: '#1d2b4a', '#2f6b52': '#fffdf4', '#5d9a80': '#8a94a4' };
  const paper = s => s.replace(/#[0-9a-f]{6}/g, c => INK[c] || c);

  function open(id) {
    return new Promise(done => {
      const all = L[id], cork = CORK.includes(id), d = h('div', 'body board' + (all.length > 2 ? ' three' : '')), tabs = h('div', 'btabs'), face = h('div', 'bface'), pic = h('div', 'bpic'), say = h('p', 'bsay'), row = h('div', 'row'), foot = h('div', 'bfoot'), who = h('div', 'bwho'), dotsEl = h('div', 'bdots'); let n = 0, i = 0, solved = false;
      say.setAttribute('aria-live', 'polite'); foot.append(who, say); face.append(pic, dotsEl); d.append(tabs, face, foot, row);
      const go = s => { const to = i + s; if (to < 0 || to >= all[n].steps.length) return; i = to; show(); };
      const pickTab = k => { n = k; i = 0; show(); };
      function show() {
        const l = all[n], s = l.steps[i], quiz = !!s.c; solved = false; tabs.replaceChildren(...all.map((x, k) => { const b = btn(x.name, () => pickTab(k), k === n ? 'gold' : 'alt'); b.setAttribute('aria-pressed', k === n); return b; }));
        pic.innerHTML = cork ? paper(s.v) : s.v; say.textContent = s.t; who.replaceChildren(spriteEl(quiz ? Art.robot('ready', Game.S?.hat) : Art.mon(l.mon, Game.S?.flags.won ? 1 : 0), quiz ? 1.6 : 2)); dotsEl.replaceChildren(...l.steps.map((_, k) => h('i', k === i ? 'on' : ''))); row.classList.toggle('quiz', quiz);
        const back = btn('אחורה', () => go(-1), 'alt'), ans = quiz ? s.c.map((t, k) => { const b = btn(`<span dir="ltr">${t}</span>`, () => answer(b, k), 'num'); return b; }) : [];
        if (quiz) row.replaceChildren(...ans); else { row.replaceChildren(back, btn('הלאה', () => go(1), 'red')); back.disabled = !i; } (row.querySelector('.red') || row.firstChild).focus({ preventScroll: true });
      }
      function answer(b, k) {
        const s = all[n].steps[i]; if (solved) return; if (k !== s.a) { b.disabled = true; Sound.play('no'); say.textContent = 'כמעט! ' + s.no; row.querySelector('.btn:not(:disabled)').focus({ preventScroll: true }); return; }
        solved = true; Sound.play('win'); face.classList.add('yay'); setTimeout(() => face.classList.remove('yay'), 700); say.textContent = 'בול! הטריק שלכם עכשיו.'; who.replaceChildren(spriteEl(Art.robot('jump', Game.S?.hat), 1.6));
        const end = btn('סגירה', () => UI.closeModal(), 'red'); row.classList.remove('quiz'); row.replaceChildren(...(n === all.length - 1 ? [end] : [btn('סגירה', () => UI.closeModal(), 'alt'), btn('לטריק הבא', () => pickTab(n + 1), 'red')])); row.querySelector('.red').focus({ preventScroll: true });
      }
      UI.modal(cork ? 'על לוח המודעות' : 'על הלוח', d, done); $('#modal .win').classList.add('boardwin'); $('#modal .win').classList.toggle('cork', cork); show(); d.onkeydown = e => { const s = { ArrowLeft: 1, ArrowRight: -1 }[e.code]; if (s) { e.preventDefault(); go(s); } };
    });
  }
  return { open, L };
})();
