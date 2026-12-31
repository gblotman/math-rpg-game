#!/usr/bin/env python3
"""The battle song and its happy version, written note by note here (needs numpy and ffmpeg).
   python3 tools/music/battle.py   ->  music/battle.mp3, music/battle-happy.mp3
   Both are drawn on a circular buffer, so the end flows into the beginning. The files hold a little of the loop
   before and after it (PAD seconds each side): js/audio.js loops between PAD/2 and PAD/2 + length."""
import json, os, subprocess, sys
import numpy as np
SR, PAD = 44100, .5
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
MINOR, MAJOR = [0, 2, 3, 5, 7, 8, 10], [0, 2, 4, 5, 7, 9, 11]
rng = np.random.default_rng(7)

# the theme: bar -> (scale degree, beat, length). The same degrees sing in minor and in major
THEME = [
    [(0, 0, .75), (2, .75, .75), (4, 1.5, 1.5), (3, 3, .5), (2, 3.5, .5)], [(5, 0, 1.5), (4, 1.5, .5), (2, 2, 1.8)],
    [(4, 0, .75), (2, .75, .75), (4, 1.5, 1.5), (3, 3, .5), (4, 3.5, .5)], [(1, 0, 1.5), (3, 1.5, .5), (1, 2, 1.8)],
    [(0, 0, .75), (2, .75, .75), (4, 1.5, 1.5), (3, 3, .5), (4, 3.5, .5)], [(5, 0, .75), (7, .75, .75), (5, 1.5, 1.5), (4, 3, 1)],
    [(3, 0, .75), (5, .75, .75), (3, 1.5, 1), (2, 2.5, .5), (1, 3, 1)], [(4, 0, 1.5), (3, 1.5, .5), (1, 2, 1.8)]]
ANSWER = [[(3, 1, .5), (4, 1.5, .5), (5, 2, 1.5)], [], [(0, 1, .5), (1, 1.5, .5), (2, 2, 1.5)], [], [(5, 1, .5), (4, 1.5, .5), (3, 2, 1.5)], [], [(2, 1, .5), (3, 1.5, .5), (4, 2, 1.5)], []]   # short calls between long rests

SONGS = {
    'battle': dict(bpm=132, key=50, scale=MINOR, swing=0, lufs=-17.5, raise7=True, parts=[
        # name, chords (degrees), drums, bass, arp, pad, tune
        ('A', [0, 0, 5, 6, 0, 0, 3, 4], 'light', 'drive', 1, .7, None), ('B', [0, 5, 2, 6, 0, 5, 3, 4], 'full', 'drive', .7, .8, THEME),
        ('C', [3, 0, 5, 2, 3, 5, 4, 4], 'half', 'long', 1, 1, ANSWER), ('A', [0, 0, 5, 6, 0, 0, 3, 4], 'full', 'drive', 1, .7, None),
        ('B', [0, 5, 2, 6, 0, 5, 3, 4], 'full', 'drive', .7, .9, THEME)]),
    'battle-happy': dict(bpm=126, key=50, scale=MAJOR, swing=.09, lufs=-17.5, raise7=False, parts=[
        ('A', [0, 0, 3, 4, 0, 0, 3, 4], 'clap', 'bounce', 1, .5, None), ('B', [0, 5, 0, 4, 0, 5, 3, 4], 'party', 'bounce', .7, .6, THEME),
        ('C', [3, 0, 5, 0, 3, 5, 4, 4], 'clap', 'long', 1, .8, ANSWER), ('A', [0, 0, 3, 4, 0, 0, 3, 4], 'party', 'bounce', 1, .5, None),
        ('B', [0, 5, 0, 4, 0, 5, 3, 4], 'party', 'bounce', .7, .6, THEME)])}

def band(x, lo, hi):
    f = np.fft.rfftfreq(len(x), 1 / SR); X = np.fft.rfft(x)
    return np.fft.irfft(X / (1 + (lo / np.maximum(f, 1)) ** 4) ** .5 / (1 + (f / hi) ** 4) ** .5, len(x))
def env(n, a, r, hold=1.):  # attack, release (seconds), and how much of the level is left at the end of the note
    e = np.linspace(1, hold, n); k = min(n, int(a * SR)); e[:k] *= np.linspace(0, 1, k); k = min(n, int(r * SR)); e[n - k:] *= np.linspace(1, 0, k) ** 2; return e
def voice(midi, dur, kind):
    f = 440 * 2 ** ((midi - 69) / 12); r = {'pad': .35, 'lead': .12, 'bell': .5, 'bass': .05, 'arp': .06}[kind]; n = int((dur + r) * SR); t = np.arange(n) / SR; y = np.zeros(n)
    top = {'pad': 1500, 'lead': 3200, 'bell': 9000, 'bass': 1300, 'arp': 3400}[kind]
    if kind == 'bell':
        for m, a, d in ((1, 1, 3.5), (2, .25, 6), (4, .3, 9)): y += a * np.sin(2 * np.pi * f * m * t) * np.exp(-d * t)
        return y * env(n, .003, .1)
    vib = .004 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .25) * 4, 0, 1) if kind == 'lead' else 0
    for det in ((-.0035, .0035) if kind in ('pad', 'lead') else (0,)):
        ph = 2 * np.pi * f * (1 + det) * t + vib
        for m in range(1, max(2, int(6000 / f)) + 1):
            a = {'pad': 1 / m, 'lead': (1 / m if m % 2 else .35 / m), 'bass': 1 / m, 'arp': abs(np.sin(np.pi * m * .25)) / m}[kind] / (1 + (m * f / top) ** 2)
            if a > .002: y += a * np.sin(m * ph)
    if kind == 'arp': return y * env(n, .004, .04) * np.exp(-9 * t)
    if kind == 'bass': return np.tanh(1.3 * y) * env(n, .004, .05, .55)
    return y * (env(n, .18, r, .9) if kind == 'pad' else env(n, .015, r, .75)) / 2
def drum(k):
    n = int({'k': .22, 's': .2, 'c': .18, 'h': .05, 'o': .22, 't': .28, 'l': .28}[k] * SR); t = np.arange(n) / SR; w = rng.standard_normal(n)
    if k == 'k': return np.sin(2 * np.pi * (48 * t + 110 / 28 * (1 - np.exp(-28 * t)))) * np.exp(-14 * t) * env(n, .002, .03) * .95
    if k == 's': return (band(w, 900, 6000) * np.exp(-22 * t) * .55 + np.sin(2 * np.pi * 185 * t) * np.exp(-26 * t) * .5) * env(n, .001, .02)
    if k == 'c': return band(w, 900, 3600) * (np.exp(-24 * t) + .8 * (np.exp(-300 * t) + np.exp(-300 * abs(t - .011)) + np.exp(-300 * abs(t - .022)))) * .4 * env(n, .001, .02)
    if k in 'ho': return band(w, 6000, 11000) * np.exp(-(70 if k == 'h' else 16) * t) * .32 * env(n, .001, .01)
    return np.sin(2 * np.pi * ((130 if k == 't' else 92) * t + 2.2 * (1 - np.exp(-18 * t)))) * np.exp(-11 * t) * .8 * env(n, .002, .03)
# sixteen steps to a bar
BEATS = {'light': dict(k='x.....x...x.....', s='............x...', h='x.x.x.x.x.x.x.x.'), 'full': dict(k='x.....x.x.....x.', s='....x.......x...', h='x.xxx.x.x.xxx.x.', o='..............x.'),
         'half': dict(k='x.........x.....', s='........x.......', h='x...x...x...x...'), 'clap': dict(k='x.......x.......', c='....x.......x...', h='..x...x...x...x.'), 'party': dict(k='x...x...x...x...', c='....x.......x...', h='x.x.x.x.x.x.x.x.', o='..x...x...x...x.')}

def make(name):
    s = SONGS[name]; beat = 60 / s['bpm']; bars = sum(len(p[1]) for p in s['parts']); N = round(bars * 4 * beat * SR); bus = {k: np.zeros((N, 2)) for k in ('dry', 'wet', 'pump')}; memo = {}
    note = lambda d, up=0: s['key'] + s['scale'][d % 7] + 12 * (d // 7) + up
    def put(y, bar, b, vol, pan=0, to='dry', wet=0):
        b += s['swing'] if round(b * 4) % 4 == 2 else 0; i = (round((bar * 4 + b) * beat * SR) + np.arange(len(y))) % N; st = y[:, None] * vol * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.414
        np.add.at(bus[to], i, st); wet and np.add.at(bus['wet'], i, st * wet)
    def play(kind, m, d, *a, **k):
        q = (kind, m, round(d, 3)); memo.setdefault(q, voice(m, d * beat, kind)); put(memo[q], *a, **k)
    kit = {k: drum(k) for k in 'kscohtl'}; bar = 0; happy = not s['raise7']
    for part, chords, beats, bass, arp, pad, tune in s['parts']:
        for j, c in enumerate(chords):
            tri = [note(c + x) for x in (0, 2, 4)]
            if s['raise7'] and c == 4: tri[1] += 1          # the dominant chord pulls home
            low = note(c, -12) - (12 if note(c, -12) > 45 else 0)
            last = j == len(chords) - 1
            for k, row in BEATS[beats].items():
                for i, x in enumerate(row):
                    if x == 'x' and not (last and i >= 12 and k in 'sc'): put(kit[k], bar, i / 4, {'k': .55, 's': .62, 'c': .7, 'h': .42 if i % 4 else .6, 'o': .4}[k] * (.93 + .14 * rng.random()), {'h': .25, 'o': -.25}.get(k, 0), wet=.12 if k in 'sc' else 0)
            if last:
                for i, k in zip((12, 13, 14, 15), 'sttl' if not happy else 'ctcl'): put(kit[k], bar, i / 4, .42, {'t': -.2, 'l': .2}.get(k, 0), wet=.15)
            if bass == 'drive':                             # galloping eighths and sixteenths
                for i in (0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15): play('bass', low + (12 if i in (6, 14) else 0), .22, bar, i / 4, .25 if i % 4 == 0 else .19, to='pump')
            elif bass == 'bounce':
                for b, u in ((0, 0), (1, 7), (1.5, 12), (2, 0), (3, 7), (3.5, 12)): play('bass', low + u if u != 7 or c != 6 else low, .3, bar, b, .25, to='pump')
            else:
                for b, d in ((0, 1.4), (1.5, .45), (2, 1.8)): play('bass', low, d, bar, b, .23, to='pump')
            for q, m in enumerate(tri): play('pad', m + (12 if m < 57 else 0), 3.9, bar, 0, .075 * pad, (-.5, 0, .5)[q], to='pump', wet=.5)
            run = [0, 1, 2, 1, 0, 2, 1, 2] if not happy else [0, 2, 1, 2, 0, 2, 1, 2]
            for i, q in enumerate(run):
                if happy or beats != 'half' or i % 2 == 0: play('bell' if happy else 'arp', tri[q] + (12 if tri[q] < 62 else 0) + (12 if happy else 0), .4, bar, i / 2, (.1 if happy else .3) * arp, -.45 if i % 2 else .45, wet=.35)
            for d, b, l in (tune[j] if tune else []):
                soft = tune is ANSWER
                play('lead', note(d, 12), l * .92, bar, b, .2 if soft else .3, -.08, wet=.35)
                if happy: play('bell', note(d, 24), l, bar, b, .11, .2, wet=.4)
                elif bar >= 32: play('lead', note(d - 2, 12) + (1 if s['raise7'] and c == 4 and (d - 2) % 7 == 6 else 0), l * .92, bar, b, .13, .3, wet=.3)   # second time: a lower voice joins
            bar += 1
    # everything held gives way a little to the kick
    t = np.arange(N) / SR; duck = 1 - .28 * np.exp(-((t % (beat * 2)) / .11)); mix = bus['dry'] + bus['pump'] * duck[:, None]
    n = int(1.3 * SR); r = np.stack([band(rng.standard_normal(n), 250, 4200) * np.exp(-np.arange(n) / SR * 5) for _ in 'lr'], 1); r /= np.sqrt((r ** 2).sum(0)); tail = np.zeros((N, 2)); tail[:n] = r
    room = np.fft.irfft(np.fft.rfft(bus['wet'], axis=0) * np.fft.rfft(tail, axis=0), N, axis=0); mix = np.tanh((mix + .55 * room) * .9)
    p = round(PAD * SR); full = np.concatenate([mix[-p:], mix, mix[:p]]); raw = (full * .8).astype('<f4').tobytes(); src = ['ffmpeg', '-v', 'info', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-']
    log = subprocess.run([*src, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], input=raw, capture_output=True).stderr.decode(); have = json.loads(log[log.rindex('{'):]); gain = s['lufs'] - float(have['input_i'])
    subprocess.run([*src, '-af', f'volume={gain}dB,alimiter=limit=.9:level=0', '-b:a', '160k', os.path.join(ROOT, 'music', name + '.mp3')], input=raw, check=True, capture_output=True)
    print(name, 'loop', N / SR, 's, bars', bars, 'gain', round(gain, 1), 'true peak', have['input_tp'])
    return mix
if __name__ == '__main__': [make(n) for n in sys.argv[1:] or SONGS]
