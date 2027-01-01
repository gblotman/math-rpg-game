/* צלילי 8-ביט וקצב ההיפ הופ נוצרים בזמן ריצה. ארבע מנגינות הרטרו נכתבו בקוד, ב-tools/music/retro.py, ונמצאות בתיקייה music */
const Sound = (() => {
  let ac, timer, cur, step = 0;
  /* sv, mv = עוצמת הצלילים והמוזיקה, 0 עד 100. sfx, music = פועל או כבוי */
  const opt = { sfx: true, music: false, sv: 50, mv: 50 }; // אותן ברירות מחדל כמו ב-save.js
  /* כל צליל עובר דרך אחד משני ערוצים, וכך העוצמה משתנה גם באמצע שיר. 100 = העוצמה המלאה של המשחק */
  let bus = {}, out = 'sv'; const line = k => bus[k] ||= (() => { const g = ac.createGain(); g.gain.value = opt[k] / 100; g.connect(ac.destination); return g; })();
  const ctx = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { } return ac; };
  const tone = (f, t, d, type = 'square', v = .06, to) => { const a = ctx(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0008, s + d); o.connect(g).connect(line(out)); o.start(s); o.stop(s + d); };
  const FX = {
    tap: () => tone(620, 0, .05), blip: () => tone(420, 0, .025, 'square', .02), ok: () => [660, 880, 1175].forEach((f, i) => tone(f, i * .07, .12)), bad: () => tone(220, 0, .3, 'sawtooth', .05, 90),
    hit: () => { tone(300, 0, .12, 'square', .09, 70); tone(900, 0, .06, 'sawtooth', .04, 200); }, swing: () => tone(520, 0, .14, 'triangle', .1, 160), dodge: () => tone(300, 0, .2, 'triangle', .13, 1100), no: () => [330, 262].forEach((f, i) => tone(f, i * .13, .16, 'triangle', .1)), heal: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .08, .15, 'triangle', .1)),
    win: () => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .16)), door: () => tone(180, 0, .12, 'triangle', .14, 320), battle: () => [220, 330, 440, 330, 440, 660].forEach((f, i) => tone(f, i * .06, .08)),
    coin: () => { tone(988, 0, .06); tone(1319, .06, .18); }, throw: () => tone(260, 0, .2, 'triangle', .1, 700), lose: () => [440, 392, 330, 262].forEach((f, i) => tone(f, i * .16, .2, 'triangle', .1))
  };
  const N = s => s.split(' ').map(x => x === '.' ? 0 : 440 * 2 ** ((+x - 69) / 12));
  const TUNES = {};
  /* היפ הופ לרבי: c = אקורד קצר, d = תופים (k בס, s סנר, h מצילה, o מצילה פתוחה), v = עוצמות */
  TUNES.rap = { ms: 165, swing: .16, v: [.045, .075], a: N('. . 76 . 79 76 . 74 . 72 . 74 . . 69 . . . 76 . 79 76 . 81 . 79 . 76 . 74 72 .'), b: N('45 . . 45 . . 57 . . 45 . . 43 . 45 . 41 . . 41 . . 53 . 40 . . 40 . 43 44 .'),
    c: { 4: [57, 60, 64], 12: [57, 60, 64], 20: [57, 60, 65], 28: [56, 59, 64] }, d: ['kh', '', 'h', '', 'sh', '', 'h', 'k', 'h', '', 'kh', '', 'sh', '', 'h', 'o', 'kh', '', 'h', 'k', 'sh', '', 'h', '', 'h', '', 'kh', 'k', 'sh', '', 'sh', 'h'] };
  let hiss; const noise = (t, d, v, hz) => { const a = ctx(); if (!a) return; if (!hiss) { hiss = a.createBuffer(1, a.sampleRate / 2, a.sampleRate); const x = hiss.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), s = a.currentTime + t; n.buffer = hiss; f.type = 'highpass'; f.frequency.value = hz; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0008, s + d); n.connect(f).connect(g).connect(line(out)); n.start(s); n.stop(s + d); };
  const DRUM = { k: t => tone(160, t, .2, 'sine', .3, 45), s: t => { noise(t, .16, .13, 1400); tone(210, t, .09, 'triangle', .1, 120); }, h: t => noise(t, .04, .045, 7000), o: t => noise(t, .2, .045, 6500) };
  /* נגן פשוט, רק למקרה שהדפדפן לא מצליח לפענח את הקובץ בשביל looper */
  const VOL = .3, soft = () => VOL * opt.mv / 100, player = file => {
    let el, ramp = 0, dir = 0; // dir: ‎1 = מתגבר, ‎-1 = נחלש, 0 = יציב
    const stop = () => { clearInterval(ramp); ramp = dir = 0; }, start = () => el.play().catch(() => {}); // לפני הלחיצה הראשונה הדפדפן חוסם צליל, ו-unlock מנסה שוב
    const slide = (to, ms, wait, end) => { stop(); dir = to ? 1 : -1; const t0 = performance.now() + wait; let from = null; ramp = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); if (k < 0) return; if (from === null) { if (to) start(); from = el.volume; } el.volume = from + (to - from) * k; if (k === 1) { stop(); end?.(); } }, 30); };
    const me = {
      get fading() { return dir; }, get playing() { return !!el && !el.paused; },
      pause(ms) { if (ms && me.playing) slide(0, ms, 0, () => el.pause()); else { stop(); el?.pause(); } },
      go(ms, wait) { if (!el) { el = new Audio(file); el.volume = soft(); el.loop = true; } if (dir > 0) return; if (ms) { if (!me.playing) el.volume = 0; slide(soft(), ms, wait || 0); } else { stop(); el.volume = soft(); start(); } },
      level() { if (el && !dir) el.volume = soft(); },
      restart() { if (el) el.currentTime = 0; }
    }; return me;
  };
  /* שיר שחוזר על עצמו בלי הפסקה קטנה בחיבור: מפענחים את הקובץ מראש ומנגנים קטע מדויק ממנו. len = אורך הלולאה בשניות.
     בקובץ יש חצי שנייה של השיר לפני הלולאה ואחריה. השיר ממשיך מהמקום שבו נעצר */
  const LEAD = .25, looper = (file, len) => {
    let buf, load, src, vol, t0 = 0, at = 0, dir = 0, stopT = 0, plain;
    const read = () => load ||= new Promise((ok, no) => { const x = new XMLHttpRequest(); x.open('GET', file); x.responseType = 'arraybuffer'; x.onload = () => x.response?.byteLength ? ok(x.response) : no(); x.onerror = no; x.send(); }).then(b => new Promise((ok, no) => ctx().decodeAudioData(b, ok, no))).then(b => { buf = b; }).catch(() => { plain = player(file); });
    const cut = () => { clearTimeout(stopT); stopT = 0; if (!src) return; at = (at + Math.max(0, ac.currentTime - t0)) % len; src.stop(); src.disconnect(); src = null; dir = 0; };
    const fadeTo = (v, ms, wait) => { const g = vol.gain, t = ac.currentTime + wait / 1000; g.cancelScheduledValues(0); g.setValueAtTime(g.value, ac.currentTime); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + ms / 1000); };
    const me = {
      want: false, get fading() { return plain ? plain.fading : dir; }, get playing() { return plain ? plain.playing : !!src && ac.state === 'running'; },
      pause(ms) { me.want = false; if (plain) return plain.pause(ms); if (!src) return; if (ms) { if (dir < 0) return; dir = -1; fadeTo(0, ms, 0); clearTimeout(stopT); stopT = setTimeout(cut, ms); } else cut(); },
      go(ms, wait) {
        me.want = true; const a = ctx(); if (!a) return; if (plain) return plain.go(ms, wait); if (!buf) { read().then(() => { if (me.want) me.go(ms, 0); }); return; }
        if (src && dir >= 0) return; if (src) cut();
        vol ||= a.createGain(); vol.connect(line('mv')); src = a.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = LEAD; src.loopEnd = LEAD + len; src.connect(vol); t0 = a.currentTime + (ms ? (wait || 0) / 1000 : 0); src.start(t0, LEAD + at);
        vol.gain.cancelScheduledValues(0); vol.gain.value = ms ? 0 : VOL; dir = 0; if (ms) { vol.gain.setValueAtTime(0, t0); vol.gain.linearRampToValueAtTime(VOL, t0 + ms / 1000); }
      },
      restart() { at = 0; if (plain) plain.restart(); }, level() { plain?.level(); }, read
    };
    return me;
  };
  /* לכל מצב מנגינה: סיבוב בעיר ובבית הספר, קרב, קרב שמח אחרי הסיום, והחגיגה. האורך = תיבות × 4 פעמות × 60 / הקצב */
  const town = looper('music/town.mp3', 40 * 4 * 60 / 102), fight = looper('music/battle.mp3', 48 * 4 * 60 / 150), joy = looper('music/battle-happy.mp3', 32 * 4 * 60 / 138), festa = looper('music/party.mp3', 40 * 4 * 60 / 128);
  let want = null, held = false, talk = false; // want = הנגן שצריך לנגן עכשיו. held = המשחק עצור בתפריט
  /* swap = עוברים בין הרקע לקרב: האחד נחלש בהדרגה, והשני מתגבר אחריו. השתקה, תפריט וכניסה למחשב עוצרים מיד */
  function songs(swap) { const on = opt.music && !held && !document.hidden && want; for (const p of [town, fight, joy, festa]) if (p !== on && !(on && !swap && p.fading < 0)) p.pause(on && swap ? 1000 : 0); if (on) swap ? on.go(900, 600) : on.go(); }
  const hold = v => { held = v; songs(); };
  document.addEventListener('visibilitychange', () => songs());
  /* 'rap' = הקצב של הרבי, במקום המנגינה. 'battle' ו-'boss' = קרב, 'happy' = קרב שמח, 'party' = החגיגה. null = שקט. כל שם אחר = המנגינה הרגועה. force = לנגן את הקצב גם כשהמוזיקה כבויה, אם הצלילים פועלים.
     הצלילים נקבעים מעט מראש, כדי שהקצב יהיה יציב */
  function music(n, force) {
    /* הרבי מתחיל לדבר בזמן שהקצב כבר מתנגן בבית הכנסת, או מסיים: ממשיכים בלי להתחיל מחדש */
    talk = !!force; if (n === 'rap' && cur === n && timer && (opt.music || force && opt.sfx)) return;
    cur = n; clearInterval(timer); timer = 0; step = 0; const t = TUNES[n]; const w = !n || t ? null : n === 'battle' || n === 'boss' ? fight : n === 'happy' ? joy : n === 'party' ? festa : town; const swap = w && want && w !== want; if (w && w !== town && want !== w) { w.pause(); w.restart(); } want = w; songs(swap); if (!t || !(opt.music || force && opt.sfx)) return; const [va, vb] = t.v; let at = 0;
    const play = () => {
      out = talk && opt.sfx ? 'sv' : 'mv'; /* כשהרבי מדבר הקצב הולך לפי עוצמת הצלילים, כדי שיישמע גם כשהמוזיקה כבויה */ try { beat(); } finally { out = 'sv'; } };
    const beat = () => {
      const a = ctx(); if (!a || held || document.hidden || a.state !== 'running') { at = 0; return; } if (at < a.currentTime) at = a.currentTime + .03;
      while (at < a.currentTime + .14) { const i = step++ % 32, w = at - a.currentTime + (i % 2 ? (t.swing || 0) * t.ms / 1000 : 0); if (t.a[i]) tone(t.a[i], w, t.ms / 700, 'square', va); if (t.b[i]) tone(t.b[i], w, t.ms / 600, t.v ? 'square' : 'triangle', vb); for (const m of t.c?.[i] || []) tone(440 * 2 ** ((m - 69) / 12), w, .22, 'triangle', .05); for (const k of t.d?.[i] || '') DRUM[k](w); at += t.ms / 1000; }
    };
    play(); timer = setInterval(play, 50);
  }
  /* משנים עוצמה. k = sv או mv */
  const level = (k, v) => { opt[k] = v; if (bus[k]) bus[k].gain.setTargetAtTime(v / 100, ac.currentTime, .02); for (const p of [town, fight, joy, festa]) p.level(); };
  const setup = o => { Object.assign(opt, o); level('sv', opt.sv); level('mv', opt.mv); };
  const api = { opt, setup, level, play: n => { if (opt.sfx) FX[n]?.(); }, music, hold, refresh: () => music(cur, talk), unlock: () => { ctx(); if (want && !want.playing) songs(); }, get playing() { return !!want?.playing; }, get inFight() { return want === fight || want === joy; } };
  return api;
})();
