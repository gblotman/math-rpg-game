/* שמירה ב-localStorage, ייצוא וייבוא של קובץ JSON.
   לא לשנות את KEY ואת המזהים שבתוך השמירה, אחרת שמירות ישנות יאבדו. */
const Save = (() => {
  const KEY = 'raanana-math-rpg-save-v1', GAME = 'raanana-math-rpg';
  const TOP = ['pv', 'add', 'mul', 'ops', 'ang', 'time', 'word'];
  const fresh = () => ({ v: 1, hero: 'robot', map: 'home', x: 104, y: 124, hp: 40, lvl: 1, xp: 0, coins: 20, items: { snack: 2, choco: 0, icepop: 0 }, hats: [], hat: null, home: [], prac: 0, stickers: {}, flags: {}, stats: {}, best: {}, rap: 0, play: 0, opts: { sfx: true, music: false, sv: 70, mv: 70, d: 2, song: 0 } });
  const int = (v, lo, hi, d) => Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d;
  /* d = 2: ברירת המחדל היא 70%. עד גרסה 0.37 היא הייתה 50%, ולכן מי שנשאר על 50 מקבל פעם אחת 70 */
  const loud = (p, k) => p.d !== 2 && p[k] === 50 ? 70 : int(p[k], 0, 100, 70);
  const opts = p => ({ sfx: p.sfx !== false, music: 'mv' in p && !!p.music, sv: loud(p, 'sv'), mv: loud(p, 'mv'), d: 2, song: int(p.song, 0, 999, 0) });
  /* הגדרות הצליל של המכשיר. הן קודמות לאלה שבשמירה, כדי שאפשר יהיה לשנות אותן גם במסך הפתיחה */
  const SND = 'raanana-math-rpg-sound', loadSound = () => { try { const p = JSON.parse(localStorage.getItem(SND)); return p && typeof p === 'object' ? opts(p) : null; } catch { return null; } }, storeSound = p => { try { localStorage.setItem(SND, JSON.stringify(opts(p))); } catch { } };
  /* מקבל כל אובייקט ומחזיר שמירה תקינה: ערכים חסרים או מוזרים מוחלפים בברירת מחדל */
  function clean(s) {
    if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
    // בגרסאות 0.1 עד 0.4 בחרו ילד או ילדה. עכשיו כולם משחקים ברובוטי, וההתקדמות נשמרת
    const f = fresh(), o = x => x && typeof x === 'object' ? x : {};
    f.lvl = int(s.lvl, 1, 50, 0); f.xp = int(s.xp, 0, 99999, 0);
    /* גרסה 0.27.0 שמרה בלי רמה: מחשבים אותה מחדש מהמדבקות ומהניצחון על המבחן */
    if (!f.lvl) { f.lvl = 1; f.xp = Object.keys(s.stickers || {}).filter(k => TOP.includes(k)).length * 14 + (s.flags?.won ? 40 : 0); while (f.xp >= f.lvl * 20) f.xp -= f.lvl++ * 20; }
    f.coins = int(s.coins, 0, 99999, 0); f.hp = int(s.hp, 1, maxHp(f), maxHp(f));
    const at = s.map === 'art' ? 'class1' : s.map; // חדר האמנות של גרסה 0.1 הוחלף בכיתה ג׳1
    if (Maps.ids.includes(at)) { f.map = at; f.x = int(s.x, 0, 2000, f.x); f.y = int(s.y, 0, 2000, f.y); }
    for (const k in f.items) f.items[k] = int(o(s.items)[k], 0, 99, 0);
    f.hats = (Array.isArray(s.hats) ? s.hats : []).filter(h => SCRIPT.items[h]?.hat); f.hat = f.hats.includes(s.hat) ? s.hat : null;
    f.home = [...new Set(Array.isArray(s.home) ? s.home : [])].filter(k => SCRIPT.items[k]?.home); f.prac = int(s.prac, 0, 4, 0); // prac = תרגילים שנפתרו עם אנשי העיירה מאז המתנה האחרונה
    for (const t of TOP) { if (o(s.stickers)[t]) f.stickers[t] = 1; const q = o(s.stats)[t]; if (q) { const n = int(q.n, 0, 1e6, 0); f.stats[t] = { n, ok: int(q.ok, 0, n, 0) }; } }
    for (const k of ['intro', 'won', 'party']) if (o(s.flags)[k]) f.flags[k] = 1;
    for (const k of ['hoops', 'pits', 'dodge']) if (o(s.best)[k]) f.best[k] = int(s.best[k], 0, 9999, 0);
    f.at = int(s.at, 0, 9e15, 0); // מתי נשמר
    f.play = s.play ? 1 : 0; // 1 = ניצחו יצור, ומותר לשחק מיני-משחק אחד
    f.rap = int(s.rap, 0, 1e6, 0);
    /* עד גרסה 0.35 לא היו עוצמות. שמירה משם מקבלת פעם אחת את ברירת המחדל החדשה: מוזיקה כבויה וצלילים ב-70% */
    f.opts = opts(o(s.opts));
    return f;
  }
  const maxHp = s => 40 + (s.lvl - 1) * 5;
  /* שלושה מקומות שמירה. הראשון הוא המפתח הישן, ולכן משחקים מגרסאות קודמות נמצאים בו. המקום הנוכחי נזכר גם בלשונית וגם במכשיר */
  const COUNT = 3, SLOT = 'raanana-math-rpg-slot', key = n => n === 1 ? KEY : `${KEY}-${n}`, get = b => { try { return +self[b].getItem(SLOT); } catch { return 0; } };
  let slot = [get('sessionStorage'), get('localStorage')].find(n => n >= 1 && n <= COUNT) || 1;
  const use = n => { slot = n; for (const b of ['sessionStorage', 'localStorage']) try { self[b].setItem(SLOT, n); } catch { } };
  const load = (n = slot) => { try { return clean(JSON.parse(localStorage.getItem(key(n)))); } catch { return null; } };
  const store = (s, n = slot) => { try { s.at = Date.now(); localStorage.setItem(key(n), JSON.stringify(s)); return true; } catch { return false; } };
  const remove = n => { try { localStorage.removeItem(key(n)); } catch { } };
  const all = () => Array.from({ length: COUNT }, (_, i) => load(i + 1));
  const text = s => JSON.stringify({ game: GAME, version: 1, savedAt: new Date().toISOString(), save: s }, null, 2);
  const parse = t => { try { const j = JSON.parse(t); return j?.game === GAME ? clean(j.save) : null; } catch { return null; } };
  async function exportFile(s, n = slot) {
    const d = new Date(), p = n => String(n).padStart(2, '0'), filename = `math-rpg-save${n}-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.json`, data = text(s);
    if (window.claude?.use) { const dl = await window.claude.use('downloads'); if (!dl) return false; await dl.save({ filename, data }); return true; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return true;
  }
  return { fresh, loadSound, storeSound, load, store, remove, use, all, get slot() { return slot; }, text, parse, exportFile, maxHp, TOP };
})();
