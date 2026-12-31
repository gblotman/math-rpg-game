/* צלילי 8-ביט שנוצרים בזמן ריצה */
const Sound = (() => {
  let ac, timer, cur, step = 0;
  const opt = { sfx: true, music: false };
  const ctx = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { } return ac; };
  const tone = (f, t, d, type = 'square', v = .06, to) => { const a = ctx(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0008, s + d); o.connect(g).connect(a.destination); o.start(s); o.stop(s + d); };
  const FX = {
    tap: () => tone(620, 0, .05), blip: () => tone(420, 0, .025, 'square', .02), ok: () => [660, 880, 1175].forEach((f, i) => tone(f, i * .07, .12)), bad: () => tone(220, 0, .3, 'sawtooth', .05, 90),
    hit: () => { tone(300, 0, .12, 'square', .09, 70); tone(900, 0, .06, 'sawtooth', .04, 200); }, swing: () => tone(520, 0, .14, 'triangle', .1, 160), dodge: () => tone(300, 0, .2, 'triangle', .13, 1100), no: () => [330, 262].forEach((f, i) => tone(f, i * .13, .16, 'triangle', .1)), heal: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .08, .15, 'triangle', .1)),
    win: () => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .16)), door: () => tone(180, 0, .12, 'triangle', .14, 320), battle: () => [220, 330, 440, 330, 440, 660].forEach((f, i) => tone(f, i * .06, .08)),
    coin: () => { tone(988, 0, .06); tone(1319, .06, .18); }, throw: () => tone(260, 0, .2, 'triangle', .1, 700), lose: () => [440, 392, 330, 262].forEach((f, i) => tone(f, i * .16, .2, 'triangle', .1))
  };
  const N = s => s.split(' ').map(x => x === '.' ? 0 : 440 * 2 ** ((+x - 69) / 12));
  const TUNES = {
    town: { ms: 210, a: N('72 . 76 79 . 76 74 . 71 . 74 77 . 74 72 . 69 . 72 76 . 72 71 . 67 71 74 . 72 . . .'), b: N('48 . 55 . 48 . 55 . 43 . 50 . 43 . 50 . 45 . 52 . 45 . 52 . 43 . 50 . 48 . 55 .') },
    school: { ms: 230, a: N('67 . 71 . 74 . 71 . 69 . 72 . 76 . . . 74 . 71 . 67 . 69 . 71 . 69 . 67 . . .'), b: N('43 . . 50 . . 43 . 45 . . 52 . . 45 . 43 . . 50 . . 43 . 50 . . 45 . . 43 .') },
    battle: { ms: 135, a: N('69 69 . 72 . 69 76 . 74 74 . 72 . 71 72 . 69 69 . 72 . 76 81 . 79 . 76 . 74 . 71 .'), b: N('45 45 57 45 45 57 45 57 41 41 53 41 41 53 41 53 45 45 57 45 45 57 45 57 40 40 52 40 40 52 40 52') },
    boss: { ms: 150, a: N('64 . 65 64 . 59 60 . 64 . 65 64 . 68 69 . 72 . 71 69 . 68 65 . 64 . 62 60 . 59 . .'), b: N('40 40 52 40 40 52 40 41 40 40 52 40 40 52 44 45 45 45 57 45 41 41 53 41 40 40 52 40 47 47 40 .') }
  };
  TUNES.rap = { ms: 165, a: N('. . . . 69 . 69 . . . 72 . 69 . . . . . . . 69 . 69 . . . 76 . 74 72 . .'), b: N('33 . . 33 57 . . 33 . . 33 . 57 . . . 33 . . 33 57 . . 33 . 33 33 . 57 . 57 .') };
  /* force = לנגן גם כשהמוזיקה כבויה (הקצב של הרבי, אם הצלילים פועלים) */
  function music(n, force) { cur = n; clearInterval(timer); timer = 0; step = 0; if (!(opt.music || force && opt.sfx) || !TUNES[n]) return; const t = TUNES[n]; timer = setInterval(() => { if (document.hidden) return; const i = step++ % 32; if (t.a[i]) tone(t.a[i], 0, t.ms / 700, 'square', .022); if (t.b[i]) tone(t.b[i], 0, t.ms / 600, 'triangle', .05); }, t.ms); }
  return { opt, play: n => { if (opt.sfx) FX[n]?.(); }, music, refresh: () => music(cur), unlock: ctx };
})();
