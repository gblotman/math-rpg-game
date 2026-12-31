#!/usr/bin/env python3
"""The game's four retro songs, written note by note here (needs numpy and ffmpeg).
   python3 tools/music/retro.py [name ...]   ->  music/town.mp3, battle.mp3, battle-happy.mp3, party.mp3
   The instruments are those of an old game console: two pulse waves, a triangle bass and noise drums.
   Each song is drawn on a circular buffer, so its end flows into its beginning. The files hold a little of the loop
   before and after it (PAD seconds each side): js/audio.js loops between PAD/2 and PAD/2 + length."""
import json, os, re, subprocess, sys
import numpy as np
SR, PAD = 44100, .5
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
rng = np.random.default_rng(5)
STEP = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def midi(n): m = re.fullmatch(r'([A-G])([#b]?)(\d)', n); return 12 * (int(m[3]) + 1) + STEP[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]]
def chord(n):
    m = re.fullmatch(r'([A-G][#b]?)(m?)(7?)', n); r = midi(m[1] + '3') % 12
    return [r, r + (3 if m[2] else 4), r + 7] + ([r + 10] if m[3] else [])
def tune(s):  # bars split by |, each note is NAME and beats, R is a rest
    out = []
    for bar in s.split('|'):
        b, l = 0, []
        for w in bar.split():
            n, d = w.split(':'); d = float(d)
            if n != 'R': l.append((midi(n), b, d))
            b += d
        assert abs(b - 4) < 1e-9, (bar, b); out.append(l)
    return out

# ---- the songs. A chord bar may hold two chords, half a bar each ----
TOWN_A = tune('A4:.5 C5:.5 F5:1 A5:.5 G5:.5 F5:1|E5:1 C5:.5 D5:.5 E5:1 A4:1|D5:.5 F5:.5 Bb5:1 A5:.5 G5:.5 F5:1|G5:1 E5:.5 D5:.5 C5:1 R:1|A4:.5 D5:.5 F5:1 E5:.5 F5:.5 A5:1|G5:.5 F5:.5 D5:1 Bb4:1 D5:1|C5:.5 D5:.5 E5:.5 G5:.5 A5:.5 G5:.5 E5:1|F5:1 A5:.5 G5:.5 F5:1 R:1')
TOWN_B = tune('D5:.5 F5:.5 Bb5:1.5 A5:.5 F5:1|G5:1 E5:1 C5:2|C5:.5 E5:.5 A5:1.5 G5:.5 E5:1|F5:1 D5:1 A4:2|Bb4:.5 D5:.5 G5:1.5 F5:.5 D5:1|E5:1 F5:1 G5:2|A5:1.5 G5:.5 F5:1 C5:1|E5:2 R:2')
TOWN_C = tune('D5:1.5 Bb4:.5 D5:1 F5:1|C5:1.5 A4:.5 C5:2|Bb4:1 D5:1 G5:1.5 F5:.5|A5:1 F5:1 C5:2|D5:1.5 Bb4:.5 D5:1 F5:1|E5:1 G5:1 C6:1.5 Bb5:.5|A5:1 G5:.5 F5:.5 C5:2|E5:1 D5:1 C5:1 E5:1')
FIGHT_A = tune('A4:.75 C5:.75 E5:.5 D5:.5 C5:.5 B4:.5 C5:.5|A4:1.5 E4:.5 A4:2|C5:.75 F5:.75 A5:.5 G5:.5 F5:.5 E5:.5 F5:.5|D5:1.5 B4:.5 D5:2|A4:.75 C5:.75 E5:.5 D5:.5 C5:.5 B4:.5 C5:.5|E5:1.5 A5:.5 E5:2|F5:.75 E5:.75 D5:.5 C5:1 A4:1|B4:1 G#4:1 B4:1 E5:1')
FIGHT_B = tune('A5:1.5 G5:.5 F5:1 C5:1|B5:1.5 A5:.5 G5:1 D5:1|G5:1.5 F5:.5 E5:1 B4:1|C5:.5 D5:.5 E5:3|A5:1.5 G5:.5 F5:1 A5:1|B5:1.5 A5:.5 G5:1 B5:1|C6:2 B5:1 A5:1|G#5:2 B5:1 E5:1')
FIGHT_C = tune('R:1 D5:.5 F5:.5 A5:2|R:4|R:1 D5:.5 F5:.5 A5:1 F5:1|E5:3 R:1|R:1 C5:.5 F5:.5 A5:2|R:1 D5:.5 G5:.5 B5:2|A5:1 G5:1 F5:1 D5:1|E5:2 G#5:2')
HAPPY_A = tune('G4:.5 E5:.5 R:.5 E5:.5 G5:.5 E5:.5 C5:1|E5:.5 D#5:.5 E5:.5 R:.5 C5:1 R:1|A4:.5 F5:.5 R:.5 F5:.5 A5:.5 F5:.5 C5:1|D5:.5 C#5:.5 D5:.5 R:.5 B4:1 R:1|G4:.5 E5:.5 R:.5 E5:.5 G5:.5 E5:.5 C5:1|E5:.5 D#5:.5 E5:.5 A5:.5 R:1 A5:1|F5:.5 E5:.5 D5:.5 A4:.5 B4:.5 C5:.5 D5:.5 G5:.5|C5:.5 R:.5 G4:.5 R:.5 C5:1 R:1')
HAPPY_B = tune('A5:.5 R:.5 A5:.5 G5:.5 F5:.5 G5:.5 A5:1|C6:.5 R:.5 A5:.5 R:.5 F5:1 R:1|G5:.5 R:.5 G5:.5 F5:.5 E5:.5 F5:.5 G5:1|C6:.5 R:.5 G5:.5 R:.5 E5:1 R:1|F#5:.5 R:.5 F#5:.5 E5:.5 D5:.5 E5:.5 F#5:1|A5:.5 R:.5 F#5:.5 R:.5 D5:1 R:1|G5:.5 F#5:.5 G5:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5|B4:.5 C5:.5 C#5:.5 D5:.5 G5:1 R:1')
PARTY_A = tune('D5:.75 D5:.75 B4:.5 D5:1 G5:1|F#5:.75 E5:.75 D5:.5 A4:2|B4:.75 B4:.75 G4:.5 B4:1 E5:1|E5:.75 D5:.75 C5:.5 G4:2|D5:.75 D5:.75 B4:.5 D5:1 G5:1|F#5:.75 G5:.75 A5:.5 F#5:2|G5:.75 F#5:.75 E5:.5 B4:1 E5:1|E5:1 G5:1 F#5:1 A5:1')
PARTY_B = tune('G5:1.5 E5:.5 G5:1 C6:1|A5:1.5 F#5:.5 D5:2|B5:1.5 G5:.5 D5:1 G5:1|G5:.5 F#5:.5 E5:3|G5:1.5 E5:.5 G5:1 C6:1|A5:1 B5:.5 A5:.5 F#5:2|G5:.75 B5:.75 D6:.5 B5:1 G5:1|A5:1 F#5:1 D5:2')
PARTY_C = tune('R:2 G5:.5 G5:.5 B5:1|R:4|R:2 G5:.5 G5:.5 D6:1|R:4|R:2 E5:.5 G5:.5 C6:1|R:4|R:2 F#5:.5 A5:.5 D6:1|D6:.5 C6:.5 B5:.5 A5:.5 F#5:1 D5:1')
A = 'F Am Bb C Dm Bb C F'; B = 'Bb C Am Dm Gm C F C'; F_A = 'Am Am F G Am Am F E'; F_B = 'F G Em Am F G Am E'; H_A = 'C C F G C Am Dm/G C'; H_B = 'F F C C D7 D7 G G7'; P_A = 'G D Em C G D Em C/D'; P_B = 'C D G Em C D G D'
# chords, drums, bass, arpeggio (pattern, volume), tune, volume of the tune, second voice (thirds below, following the chord)
SONGS = {
    'town': dict(bpm=102, lufs=-19, top=4300, lead=.5, arp=.25, echo=.25, room=.35, swing=.07, short=.8, parts=[
        (A, 'skip', 'polka', ('roll', .8), TOWN_A, .9, 0), (A, 'skip', 'polka', ('roll', .9), TOWN_A, 1, .3), (B, 'skip', 'walk', ('roll', .8), TOWN_B, .95, .25),
        ('Bb F Gm F Bb C F C', 'brush', 'polka', ('high', .9), TOWN_C, .85, .35), (A, 'skip', 'walk', ('roll', 1), TOWN_A, 1, .35)]),
    'battle': dict(bpm=150, lufs=-17.5, top=5200, lead=.25, arp=.125, echo=.22, room=.15, swing=0, parts=[
        (F_A, 'rock', 'gallop', ('run', .8), None, 0, 0), (F_A, 'rock', 'gallop', ('run', .7), FIGHT_A, .85, 0), (F_B, 'full', 'octave', ('run', .7), FIGHT_B, .9, .25),
        ('Dm Am Dm Am F G F E', 'half', 'long', ('run', 1), FIGHT_C, .7, 0), (F_A, 'full', 'gallop', ('run', .7), FIGHT_A, .85, .25), (F_B, 'full', 'octave', ('run', .7), FIGHT_B, .9, .3)]),
    'battle-happy': dict(bpm=138, lufs=-17.5, top=5200, lead=.25, arp=.5, echo=.15, room=.15, swing=.12, short=.55, parts=[
        (H_A, 'hop', 'polka', ('off', .8), HAPPY_A, 1, 0), (H_A, 'hop', 'polka', ('off', .8), HAPPY_A, 1, .3), (H_B, 'hop2', 'polka', ('off', .8), HAPPY_B, .95, .25), (H_A, 'hop2', 'polka', ('off', .9), HAPPY_A, 1, .35)]),
    'party': dict(bpm=128, lufs=-16.5, top=6000, lead=.25, arp=.125, echo=.25, room=.2, swing=0, parts=[
        (P_A, 'disco', 'octave', ('run', .8), PARTY_A, .95, 0), (P_B, 'disco', 'octave', ('run', .7), PARTY_B, .95, .3), ('G G Em Em C C D D', 'claps', 'gallop', ('run', 1), PARTY_C, .8, .4),
        (P_A, 'disco', 'octave', ('run', .8), PARTY_A, .95, .35), (P_B, 'disco', 'octave', ('run', .8), PARTY_B, 1, .4)])}
# sixteen steps to a bar
BEATS = {'none': {}, 'brush': dict(h='..x...x...x...x.', k='x.......x.......'), 'skip': dict(k='x.....x.x.......', s='....x.......x...', h='x.x.x.x.x.x.x.xx'), 'rock': dict(k='x.....x.x.......', s='....x.......x...', h='x.x.x.x.x.x.x.x.'), 'full': dict(k='x..x..x.x..x....', s='....x.......x..x', h='x.xxx.xxx.xxx.xx'),
         'half': dict(k='x.........x.....', s='........x.......', h='x...x...x...x...'), 'hop': dict(k='x.......x.......', s='....x.......x...', h='..x...x...x...x.'), 'hop2': dict(k='x.......x.x.....', s='....x.......x.x.', h='x.x.x.x.x.x.x.x.', w='x...............'),
         'disco': dict(k='x...x...x...x...', s='....x.......x...', h='x.x.x.x.x.x.x.x.', o='..x...x...x...x.'), 'claps': dict(k='x...x...x...x...', s='....x..x....x.xx', h='xxxxxxxxxxxxxxxx')}

def band(x, lo, hi):
    f = np.fft.rfftfreq(len(x), 1 / SR); X = np.fft.rfft(x)
    return np.fft.irfft(X / (1 + (lo / np.maximum(f, 1)) ** 4) ** .5 / (1 + (f / hi) ** 4) ** .5, len(x))
def env(n, a, r, hold=1., fall=0.):
    e = hold + (1 - hold) * np.exp(-np.arange(n) / SR * fall) if fall else np.linspace(1, hold, n); k = min(n, int(a * SR)); e[:k] *= np.linspace(0, 1, k); k = min(n, int(r * SR)); e[n - k:] *= np.linspace(1, 0, k) ** 2; return e
def wave(m, dur, duty, top, vib=0):  # duty 0 = triangle, otherwise a pulse. Only harmonics that fit, so nothing whistles
    f = 440 * 2 ** ((m - 69) / 12); n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n); ph = 2 * np.pi * f * t + (vib * f / 440 * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - .22) * 5, 0, 1) if vib else 0)
    for q in range(1, int(min(12000, top * 3.2) / f) + 1):
        a = ((-1) ** (q // 2) / q ** 2 if q % 2 else 0) if duty == 0 else np.sin(np.pi * q * duty) / q
        a /= 1 + (q * f / top) ** 2
        if abs(a) > .002: y += a * (np.sin(q * ph) if duty == 0 else np.cos(q * ph))
    return y * (1.1 if duty == 0 else .8)
def drum(k):
    n = int({'k': .18, 's': .16, 'h': .045, 'o': .16, 'w': .9}[k] * SR); t = np.arange(n) / SR
    w = np.repeat(rng.choice([-1., 1.], n // 4 + 1), 4)[:n]   # the console's coarse noise
    if k == 'k': return np.sin(2 * np.pi * (46 * t + 120 / 32 * (1 - np.exp(-32 * t)))) * np.exp(-17 * t) * env(n, .001, .03)
    if k == 's': return (band(w, 700, 5500) * np.exp(-24 * t) * .5 + np.sin(2 * np.pi * (170 * t + 1.5 * (1 - np.exp(-40 * t)))) * np.exp(-26 * t) * .5) * env(n, .001, .02)
    if k == 'w': return band(w, 3000, 9000) * np.exp(-5 * t) * .3 * env(n, .001, .05)
    return band(w, 6000, 11000) * np.exp(-(75 if k == 'h' else 20) * t) * .3 * env(n, .001, .01)

def make(name):
    s = SONGS[name]; beat = 60 / s['bpm']; parts = s['parts']; bars = sum(len(p[0].split()) for p in parts); N = round(bars * 4 * beat * SR); mix = np.zeros((N, 2)); wet = np.zeros((N, 2)); memo = {}; clash = []
    def put(y, bar, b, vol, pan=0, w=0):
        if s['swing'] and round(b * 4) % 4 == 2: b += s['swing']
        i = (round((bar * 4 + b) * beat * SR) + np.arange(len(y))) % N; st = y[:, None] * vol * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.414
        np.add.at(mix, i, st); w and np.add.at(wet, i, st * w)
    def play(kind, m, d, bar, b, vol, pan=0, w=0):
        q = (kind, m, round(d, 3))
        if q not in memo:
            sec = d * beat; n = lambda y, *a, **k: y * env(len(y), *a, **k)
            memo[q] = n(wave(m, sec + .06, s['lead'], s['top'], .9), .006, .07, .62, 3.5) if kind == 'lead' else n(wave(m, sec + .03, s['arp'], s['top'] * .75), .003, .05, .0, 9 if name != 'town' else 4.5) if kind == 'arp' else n(wave(m, sec + .02, 0, 2600), .004, .03, .8, 4)
        put(memo[q], bar, b, vol, pan, w)
    kit = {k: drum(k) for k in 'kshow'}; gentle = name == 'town'; bar = 0
    for pi, (chords, beats, bass, (arp, av), mel, mv, second) in enumerate(parts):
        cs = [[chord(x) for x in c.split('/')] for c in chords.split()]
        for j, two in enumerate(cs):
            at = lambda b: two[int(b >= 2) if len(two) == 2 else 0]; last = j == len(cs) - 1
            for k, row in BEATS[beats].items():
                if k == 'w' and j % 4: continue
                for i, x in enumerate(row):
                    if x == 'x' and not (last and not gentle and i >= 12 and k in 'sh'): put(kit[k], bar, i / 4, {'k': .4, 's': .5, 'h': .3 if i % 4 else .42, 'o': .36, 'w': .5}[k] * (.5 if gentle else 1), {'h': .2, 'o': -.2}.get(k, 0), .1)
            if last and not gentle:
                for i, v in zip((12, 13, 14, 15), (.4, .28, .4, .5)): put(kit['s'], bar, i / 4, v, (i - 13.5) / 6, .1)
            low = lambda b: 36 + (at(b)[0] - 4) % 12 + 4 - (12 if (at(b)[0] - 4) % 12 + 4 > 11 else 0)   # E1..D#2 -> kept between 36 and 47
            L = {'soft': [(0, 0, 1.9), (2, 7, 1.4), (3.5, 0, .45)], 'walk': [(0, 0, .95), (1, 7, .95), (2, 12, .95), (3, 7, .95)], 'long': [(0, 0, 1.4), (1.5, 0, .45), (2, 0, 1.8)],
                 'gallop': [(b + o, 12 if b == 3 and o == .75 else 0, d) for b in range(4) for o, d in ((0, .4), (.5, .2), (.75, .2))], 'octave': [(b / 2, 12 * (b % 2), .4) for b in range(8)], 'polka': [(0, 0, .5), (1, 12, .3), (2, 7, .5), (3, 12, .3)]}[bass]
            for b, u, d in L:
                if u == 7 and len(two) == 2: u = 0
                play('bass', low(b) + u, d, bar, b, .27 if not gentle else .27)
            for i in range(16 if arp == 'run' else 8):
                b = i / 4 if arp == 'run' else i / 2; c = at(b); hi = [60 + (x - 0) % 12 for x in c[:3]]; hi.sort()
                if arp == 'run': m = (hi + [hi[0] + 12])[(0, 1, 2, 3, 2, 1, 2, 1)[i % 8]]; play('arp', m, .25, bar, b, .2 * av * (1.2 if i % 4 == 0 else 1), -.4 if i % 2 else .4, .3)
                elif arp == 'roll': m = (hi + [hi[0] + 12])[(0, 1, 2, 3, 2, 3, 2, 1)[i]] - (0 if hi[0] < 64 else 12); play('arp', m, .9, bar, b, .2 * av, -.35 if i % 2 else .35, .6)
                elif arp == 'high': m = (hi + [hi[0] + 12])[(0, 2, 1, 3, 0, 2, 1, 2)[i]] + 12; play('arp', m, 1.2, bar, b, .13 * av, -.5 if i % 2 else .5, .9)
                elif i % 2: [play('arp', m, .22, bar, b, .13 * av, p, .2) for m, p in zip(hi, (-.4, 0, .4))]
            for m, b, d in (mel[j] if mel else []):
                c = at(b)
                if b in (0, 2) and d >= 1 and (m - 0) % 12 not in [x % 12 for x in c]: clash.append((pi, j + 1, m, b))
                l = d * s.get('short', .93) if d <= 1 else d * .95; play('lead', m, l, bar, b, .34 * mv, -.06, .4)
                if s['echo'] and d >= 1: play('lead', m, min(l, .6), bar, b + .75, .34 * mv * s['echo'], .55, .4)   # the old trick: the free channel repeats the note, softly
                if second:
                    lower = max((x for o in range(3, 8) for x in [12 * o + y % 12 for y in c] if x <= m - 3), default=None)
                    if lower: play('lead', lower, l, bar, b, .34 * mv * second, .25, .4)
            bar += 1
    n = int(1.1 * SR); r = np.stack([band(rng.standard_normal(n), 300, 4000) * np.exp(-np.arange(n) / SR * 5.5) for _ in 'lr'], 1); r /= np.sqrt((r ** 2).sum(0)); tail = np.zeros((N, 2)); tail[:n] = r
    mix += s['room'] * np.fft.irfft(np.fft.rfft(wet, axis=0) * np.fft.rfft(tail, axis=0), N, axis=0); mix = np.tanh(mix * .85)
    save(mix, name, s['lufs'])
    print(name, 'bars', bars, 'bpm', s['bpm'], 'loop', round(N / SR, 3), 's, peak', round(abs(mix).max(), 2), 'long notes outside the chord', clash)
def save(mix, name, lufs):
    p = round(PAD * SR); full = np.concatenate([mix[-p:], mix, mix[:p]]); raw = (full * .8).astype('<f4').tobytes(); src = ['ffmpeg', '-v', 'info', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-']
    log = subprocess.run([*src, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], input=raw, capture_output=True).stderr.decode(); have = json.loads(log[log.rindex('{'):]); gain = lufs - float(have['input_i'])
    subprocess.run([*src, '-af', f'volume={gain}dB,alimiter=limit=.9:level=0', '-b:a', '128k', os.path.join(ROOT, 'music', name + '.mp3')], input=raw, check=True, capture_output=True)
if __name__ == '__main__': [make(n) for n in sys.argv[1:] or SONGS]
