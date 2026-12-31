#!/usr/bin/env python3
"""The rabbi's hip hop beat, written step by step here (needs numpy and ffmpeg).  python3 tools/music/rap.py -> music/rap.mp3
   Boom bap: a hard kick and snare, swung hats with rolls, a deep sliding bass, dusty electric piano chords, brass stabs and a scratching record."""
import numpy as np
from retro import SR, band, env, save
rng = np.random.default_rng(3)
BPM, BARS, SWING = 92, 16, .055      # SWING: how late every second sixteenth is, in beats
beat = 60 / BPM; N = round(BARS * 4 * beat * SR); dry = np.zeros((N, 2)); keys = np.zeros((N, 2)); room = np.zeros((N, 2))
def put(y, bar, step, vol, pan=0, bus=dry, wet=0):   # step = sixteenth in the bar, may be a fraction
    b = step / 4 + (SWING if step % 2 == 1 else 0); i = (round((bar * 4 + b) * beat * SR) + np.arange(len(y))) % N; st = y[:, None] * vol * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.414
    np.add.at(bus, i, st); wet and np.add.at(room, i, st * wet)
T = lambda s: np.arange(int(s * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def kick(): t = T(.34); return np.tanh(2.2 * np.sin(2 * np.pi * (50 * t + 150 / 38 * (1 - np.exp(-38 * t)))) * np.exp(-9 * t)) * env(len(t), .001, .05) + band(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-220 * t) * .35
def snare():
    t = T(.3); w = rng.standard_normal(len(t)); return np.tanh(1.5 * (band(w, 1100, 8500) * np.exp(-17 * t) * .75 + np.sin(2 * np.pi * (188 * t + 2 * (1 - np.exp(-50 * t)))) * np.exp(-24 * t) * .7)) * env(len(t), .001, .04)
def clap(): t = T(.2); w = rng.standard_normal(len(t)); return band(w, 1000, 5000) * sum(np.exp(-(260 if d < .03 else 22) * np.abs(t - d)) * (t >= d) for d in (0, .012, .024, .033)) * .5 * env(len(t), .001, .03)
def hat(d): t = T(max(.05, 5 / d)); return band(rng.standard_normal(len(t)), 7000, 13000) * np.exp(-d * t) * .5 * env(len(t), .001, .01)
def sub(m, d, slide=None):           # the deep bass. A little drive, so small phone speakers let it through too
    t = T(d * beat); f = hz(m) * np.ones(len(t))
    if slide: k = np.clip((t - .55 * t[-1]) / (.18 * t[-1]), 0, 1); f = hz(m) * 2 ** ((slide - m) / 12 * k)
    ph = 2 * np.pi * np.cumsum(f) / SR; return np.tanh(2.1 * (.8 * np.sin(ph) + .5 * np.sin(2 * ph) + .22 * np.sin(3 * ph)) * np.exp(-1.1 * t)) * env(len(t), .004, .05)
def rhodes(m, d):
    t = T(d * beat + .15); f = hz(m); return (np.sin(2 * np.pi * f * t + 1.5 * np.exp(-5 * t) * np.sin(2 * np.pi * f * t)) * np.exp(-1.7 * t) + .12 * np.sin(2 * np.pi * f * 7 * t) * np.exp(-14 * t)) * env(len(t), .004, .12)
def brass(m, d):
    t = T(d * beat); f = hz(m) * (1 - .03 * np.exp(-40 * t)); ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(q * ph) / q * np.exp(-q * .16 * (1 + 3 * np.exp(-30 * t))) for q in range(1, 15)); return y * env(len(t), .012, .06, .6)
def scratch(moves):                  # a record pushed back and forth: noise and a voice-like tone whose pitch follows the hand
    out = []
    for d, a, b in moves:
        t = T(d * beat / 4); k = np.linspace(0, 1, len(t)); sp = np.abs(a + (b - a) * k) * np.sin(np.pi * k) ** .5 + .05; ph = np.cumsum(sp) / SR * 2 * np.pi
        saw = sum(np.sin(q * 330 * ph) / q ** .8 for q in range(1, 9)); src = np.interp(np.cumsum(sp) * 1.2 % 9000, np.arange(9000), GRIT); out.append((saw * .22 + src * .55) * np.sin(np.pi * k) ** .4)
    return band(np.concatenate(out), 450, 5200)
GRIT = rng.standard_normal(9000)
K, S, C, H, O = kick(), snare(), clap(), hat(70), hat(13)
# four bars, played four times. x = hit, o = ghost
KICKS = ['x..x...x..x.....', 'x......x.xx.....', 'x..x...x..x...x.', 'x.x....x..x..x..']
SNARES = ['....x..o....x...', '....x..o.o..x...', '....x..o....x..o', '....x..o....x.xo']
BASS = [[(0, 33, 2.4, None), (3, 33, 1.4, None), (7, 33, 1.6, None), (10, 36, 3, 31)], [(0, 29, 3.2, None), (7, 29, 1.6, None), (9, 29, .9, None), (10, 32, 3, 29)], [(0, 26, 2.4, None), (3, 26, 1.4, None), (7, 38, 1.6, None), (10, 26, 3.4, 28)], [(0, 28, 1.6, None), (2, 28, 2.4, None), (7, 28, 1.8, None), (10, 32, 1.6, None), (13, 28, 2.6, 33)]]
CHORDS = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [50, 57, 60, 65, 64], [52, 56, 62, 67, 71]]       # Am9, Fmaj9, Dm9, E7#9
HOOK = [[(2, 76, 1), (4, 79, 1), (5, 76, 1.4), (7, 74, 1), (9, 72, 1), (11, 74, 1.6), (14, 69, 1.6)], [], [(2, 76, 1), (4, 79, 1), (5, 76, 1.4), (7, 81, 1), (9, 79, 1), (11, 76, 1), (13, 74, 1), (14, 72, 1.6)], []]
WIKI = [(1, 1.6, .5), (1, .4, 1.8), (.5, 1.8, .6), (.5, .5, 1.9), (1, 1.9, .3)]
for bar in range(BARS):
    q, rnd = bar % 4, bar // 4; drop = bar == 8                           # one bar where the drums hold their breath
    for i in range(16):
        k, s = KICKS[q][i], SNARES[q][i]
        if k == 'x' and not (drop and i > 0): put(K, bar, i, .92)
        if s != '.' and not (drop and i < 12): put(S, bar, i, .72 if s == 'x' else .16, wet=.18 if s == 'x' else .05); s == 'x' and put(C, bar, i, .4, .1, wet=.15)
        if not drop and (i % 2 == 0 or rng.random() < .3): put(H, bar, i, (.5 if i % 4 == 2 else .34) * (.85 + .3 * rng.random()), .22)
    if q == 1: [put(H, bar, 14 + j * 2 / 3, .3 + .08 * j, .22) for j in range(3)]
    if q == 3: [put(H, bar, 6 + j / 2, .22 + .06 * j, -.2) for j in range(4)]
    if q in (0, 2): put(O, bar, 6 if q else 14, .3, .25)
    for i, m, d, sl in BASS[q]: put(sub(m, d / 4 * 1.05, sl), bar, i, .4)
    for i, d, v in ((0, 1.4, 1), (6, .35, .6), (11, .9, .8)):               # chopped, like a sample
        for j, m in enumerate(CHORDS[q]): put(rhodes(m, d), bar, i, .21 * v, (j - 2) * .22, keys, .25)
    if rnd in (1, 3):
        for i, m, d in HOOK[q]: put(rhodes(m, d / 4 * 1.3), bar, i, .42, -.15, keys, .35); put(rhodes(m - 12, d / 4), bar, i, .12, .3, keys, .2)
    if rnd in (2, 3) and q in (0, 2):
        for i, d in ((0, .5), (3, .28)): [put(brass(m, d), bar, i, .13, p, wet=.3) for m, p in zip((69, 72, 76, 81) if q == 0 else (69, 74, 77, 81), (-.4, -.1, .2, .45))]
    if q == 3 or drop: put(scratch(WIKI if bar % 8 == 3 or drop else WIKI[1:] + WIKI[:2]), bar, 4 if drop else 10, .5, -.3, wet=.12)
    if rnd == 2 and q == 1: put(scratch([(.75, 2, .4), (.75, .4, 2), (.5, 2, .5)]), bar, 5, .42, .3, wet=.12)
t = np.arange(N) / SR; wob = 1 + .16 * np.sin(2 * np.pi * round(5 * N / SR) / (N / SR) * t); keys[:, 0] *= wob; keys[:, 1] *= 2 - wob
dust = np.zeros(N); at = rng.integers(0, N, 420); dust[at] = rng.uniform(-1, 1, 420) ** 3; dust = band(dust, 900, 7000) * 1.1 + band(rng.standard_normal(N), 300, 5000) * .0035
for c in 0, 1: keys[:, c] = band(keys[:, c], 170, 3600)
duck = np.ones(N)                                                         # the piano steps back for every kick
for bar in range(BARS):
    for i, k in enumerate(KICKS[bar % 4]):
        if k == 'x' and not (bar == 8 and i): j = (round((bar * 4 + i / 4 + (SWING if i % 2 else 0)) * beat * SR) + np.arange(int(.2 * SR))) % N; duck[j] = np.minimum(duck[j], .5 + .5 * np.linspace(0, 1, len(j)))
n = int(.7 * SR); r = np.stack([band(rng.standard_normal(n), 400, 5000) * np.exp(-np.arange(n) / SR * 8) for _ in 'lr'], 1); r /= np.sqrt((r ** 2).sum(0)); tail = np.zeros((N, 2)); tail[:n] = r
mix = dry + keys * duck[:, None] + .7 * np.fft.irfft(np.fft.rfft(room, axis=0) * np.fft.rfft(tail, axis=0), N, axis=0) + dust[:, None]
mix = np.tanh(mix * .8); save(mix, 'rap', -15.5); print('rap', BARS, 'bars, loop', round(N / SR, 3), 's, peak', round(abs(mix).max(), 2))
