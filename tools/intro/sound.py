"""The sound of a film: the game's own songs, faded, plus effects made here. Usage: sound.py <list.json> <out.wav>
list.json: {"length": 45, "songs": [[file, from, start, end, volume]], "fx": [[time, name]]}"""
import json, subprocess, sys, wave
import numpy as np
SR = 44100; spec = json.load(open(sys.argv[1])); n = int(spec['length'] * SR); out = np.zeros((n, 2)); rng = np.random.default_rng(7)
def tone(f0, f1, d, kind='sine', v=.3, a=.005):
    t = np.arange(int(d * SR)) / SR; ph = 2 * np.pi * np.cumsum(np.geomspace(f0, f1, len(t))) / SR
    w = {'sine': np.sin(ph), 'tri': 2 / np.pi * np.arcsin(np.sin(ph)), 'sq': np.tanh(3 * np.sin(ph)) * .6}[kind]
    return w * v * np.minimum(1, t / a) * np.exp(-4 * t / d)
def noise(d, v=.3, lo=1):
    x = rng.standard_normal(int(d * SR)); x = np.convolve(x, np.ones(lo) / lo, 'same') * lo ** .5 * .5; t = np.arange(len(x)) / SR
    return x * v * np.exp(-5 * t / d)
def seq(*parts):  # (delay, sound)
    m = max(int(d * SR) + len(s) for d, s in parts); x = np.zeros(m)
    for d, s in parts: i = int(d * SR); x[i:i + len(s)] += s
    return x
FX = {
    'pop': lambda: tone(300, 900, .13, 'sine', .35), 'whoosh': lambda: noise(.4, .22, 10), 'jump': lambda: tone(260, 760, .28, 'tri', .3),
    'alarm': lambda: seq(*[(i * .1, tone(1500 if i % 2 else 1200, 1500 if i % 2 else 1200, .09, 'sq', .16)) for i in range(15)]),
    'bird': lambda: seq(*[(i * .16, tone(2200, 3100, .1, 'sine', .1)) for i in range(3)]),
    'rattle': lambda: seq(*[(i * .09, noise(.05, .3, 3)) for i in range(17)]),
    'boom': lambda: seq((0, tone(120, 38, 1.1, 'sine', .5)), (0, noise(.9, .25, 24))), 'thunder': lambda: noise(1.3, .22, 40),
    'land': lambda: seq((0, tone(190, 80, .16, 'sine', .5)), (.05, tone(1300, 1900, .25, 'sine', .14))),
    'hit': lambda: seq((0, tone(220, 60, .25, 'tri', .7)), (0, noise(.18, .5, 2)), (.06, tone(900, 1500, .3, 'sine', .12))),
    'right': lambda: seq((0, tone(660, 660, .16, 'tri', .28)), (.09, tone(990, 990, .3, 'tri', .28))),
    'sticker': lambda: seq(*[(i * .07, tone(f, f, .3, 'tri', .22)) for i, f in enumerate((784, 988, 1175, 1568))]),
    'click': lambda: seq((0, noise(.03, .5, 1)), (.02, tone(500, 300, .06, 'sq', .2))),
    'tada': lambda: seq(*[(d, tone(f, f, 1.1 if d > .2 else .25, 'tri', .16)) for d, c in ((0, (523, 659, 784)), (.16, (523, 659, 784)), (.32, (698, 880, 1047)), (.6, (784, 988, 1175, 1568))) for f in c]),
}
for f, src, a, b, v in spec['songs']:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(src), '-t', str(b - a), '-i', f, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, 'f4').reshape(-1, 2).astype(float) * v; k = int(.7 * SR); env = np.ones(len(x)); q = min(k, len(x) // 2)
    if a > 0 or src > 0: env[:q] *= np.linspace(0, 1, q) ** 1.5
    env[-q:] *= np.linspace(1, 0, q) ** 1.5; i = int(a * SR); m = min(len(x), n - i); out[i:i + m] += (x * env[:, None])[:m]
for t, name in spec['fx']:
    x = FX[name](); i = int(t * SR); m = min(len(x), n - i); out[i:i + m] += x[:m, None] * .8
out = np.tanh(out * 1.3) * .92
with wave.open(sys.argv[2], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
print('peak %.2f' % np.abs(out).max())
