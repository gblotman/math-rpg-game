/* צלילי 8-ביט נוצרים בזמן ריצה. ארבע מנגינות הרטרו (retro.py) והביט של הרבי (rap.py) נכתבו בקוד, ב-tools/music, ונמצאים בתיקייה music */
const Sound = (() => {
  let ac, cur;
  const opt = { sfx: true, music: true };
  const ctx = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { } return ac; };
  const tone = (f, t, d, type = 'square', v = .06, to) => { const a = ctx(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0008, s + d); o.connect(g).connect(a.destination); o.start(s); o.stop(s + d); };
  const FX = {
    tap: () => tone(620, 0, .05), blip: () => tone(420, 0, .025, 'square', .02), ok: () => [660, 880, 1175].forEach((f, i) => tone(f, i * .07, .12)), bad: () => tone(220, 0, .3, 'sawtooth', .05, 90),
    hit: () => { tone(300, 0, .12, 'square', .09, 70); tone(900, 0, .06, 'sawtooth', .04, 200); }, swing: () => tone(520, 0, .14, 'triangle', .1, 160), dodge: () => tone(300, 0, .2, 'triangle', .13, 1100), no: () => [330, 262].forEach((f, i) => tone(f, i * .13, .16, 'triangle', .1)), heal: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .08, .15, 'triangle', .1)),
    win: () => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .16)), door: () => tone(180, 0, .12, 'triangle', .14, 320), battle: () => [220, 330, 440, 330, 440, 660].forEach((f, i) => tone(f, i * .06, .08)),
    coin: () => { tone(988, 0, .06); tone(1319, .06, .18); }, throw: () => tone(260, 0, .2, 'triangle', .1, 700), lose: () => [440, 392, 330, 262].forEach((f, i) => tone(f, i * .16, .2, 'triangle', .1))
  };
  /* נגן פשוט, רק למקרה שהדפדפן לא מצליח לפענח את הקובץ בשביל looper */
  const VOL = .3, player = file => {
    let el, ramp = 0, dir = 0; // dir: ‎1 = מתגבר, ‎-1 = נחלש, 0 = יציב
    const stop = () => { clearInterval(ramp); ramp = dir = 0; }, start = () => el.play().catch(() => {}); // לפני הלחיצה הראשונה הדפדפן חוסם צליל, ו-unlock מנסה שוב
    const slide = (to, ms, wait, end) => { stop(); dir = to ? 1 : -1; const t0 = performance.now() + wait; let from = null; ramp = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); if (k < 0) return; if (from === null) { if (to) start(); from = el.volume; } el.volume = from + (to - from) * k; if (k === 1) { stop(); end?.(); } }, 30); };
    const me = {
      get fading() { return dir; }, get playing() { return !!el && !el.paused; },
      pause(ms) { if (ms && me.playing) slide(0, ms, 0, () => el.pause()); else { stop(); el?.pause(); } },
      go(ms, wait) { if (!el) { el = new Audio(file); el.volume = VOL; el.loop = true; } if (dir > 0) return; if (ms) { if (!me.playing) el.volume = 0; slide(VOL, ms, wait || 0); } else { stop(); el.volume = VOL; start(); } },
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
        vol ||= a.createGain(); vol.connect(a.destination); src = a.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = LEAD; src.loopEnd = LEAD + len; src.connect(vol); t0 = a.currentTime + (ms ? (wait || 0) / 1000 : 0); src.start(t0, LEAD + at);
        vol.gain.cancelScheduledValues(0); vol.gain.value = ms ? 0 : VOL; dir = 0; if (ms) { vol.gain.setValueAtTime(0, t0); vol.gain.linearRampToValueAtTime(VOL, t0 + ms / 1000); }
      },
      restart() { at = 0; if (plain) plain.restart(); }, read
    };
    return me;
  };
  /* לכל מצב מנגינה: סיבוב בעיר ובבית הספר, קרב, קרב שמח אחרי הסיום, והחגיגה. האורך = תיבות × 4 פעמות × 60 / הקצב */
  const town = looper('music/town.mp3', 40 * 4 * 60 / 102), fight = looper('music/battle.mp3', 48 * 4 * 60 / 150), joy = looper('music/battle-happy.mp3', 32 * 4 * 60 / 138), festa = looper('music/party.mp3', 40 * 4 * 60 / 128), beat = looper('music/rap.mp3', 16 * 4 * 60 / 92);
  let want = null, held = false, loud = false; // want = הנגן שצריך לנגן עכשיו. held = המשחק עצור בתפריט. loud = הביט של הרבי נשמע גם כשהמוזיקה כבויה, אם הצלילים פועלים
  /* swap = עוברים בין הרקע לקרב: האחד נחלש בהדרגה, והשני מתגבר אחריו. השתקה, תפריט וכניסה למחשב עוצרים מיד */
  function songs(swap) { const on = (opt.music || loud && opt.sfx) && !held && !document.hidden && want; for (const p of [town, fight, joy, festa, beat]) if (p !== on && !(on && !swap && p.fading < 0)) p.pause(on && swap ? on === beat ? 250 : 1000 : 0); if (on) swap && on !== beat ? on.go(900, 600) : on.go(); }
  const hold = v => { held = v; songs(); };
  document.addEventListener('visibilitychange', () => songs());
  /* 'battle' ו-'boss' = קרב, 'happy' = קרב שמח, 'party' = החגיגה, 'rap' = הביט של הרבי. null = שקט. כל שם אחר = המנגינה הרגועה. force = לנגן גם כשהמוזיקה כבויה */
  function music(n, force) {
    cur = n; const w = n ? { battle: fight, boss: fight, happy: joy, party: festa, rap: beat }[n] || town : null, swap = w && want && w !== want;
    if (w && w !== town && want !== w) { w.pause(); w.restart(); } want = w; loud = !!force; songs(swap);
  }
  const api = { opt, play: n => { if (opt.sfx) FX[n]?.(); }, music, hold, /* מורידים את הביט מראש, כדי שיתחיל בלי לחכות */ warm: () => beat.read(), refresh: () => music(cur), unlock: () => { ctx(); if (want && !want.playing) songs(); }, get playing() { return !!want?.playing; }, get inFight() { return want === fight || want === joy; } };
  return api;
})();
