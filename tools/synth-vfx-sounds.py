"""v98.1215 · procedural sound for the WebGL spells, laid on the SAME timeline as the picture (charge .18-.90 · release .90 · hit at HIT).
   python3 tools/synth-vfx-sounds.py   → assets/audio/sfx/vfx/{lightning,ice,water}.mp3   (numpy + scipy + ffmpeg)
   Every sound is built from noise / modal / FM voices with envelopes and a small room — no samples. """
import numpy as np, subprocess, os
from scipy import signal
SR = 44100
rng = np.random.default_rng(7)
def t_of(d): return np.arange(int(d * SR)) / SR
def env_ad(n, a, d, p=2.0):  # attack seconds, exponential-ish decay
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d * p); return e
def band(x, lo, hi, order=3):
    nyq = SR / 2; lo = max(20, lo); hi = min(hi, nyq * .98)
    sos = signal.butter(order, [lo / nyq, hi / nyq], btype='band', output='sos'); return signal.sosfilt(sos, x)
def lp(x, f, order=3): return signal.sosfilt(signal.butter(order, f / (SR / 2), btype='low', output='sos'), x)
def hp(x, f, order=3): return signal.sosfilt(signal.butter(order, f / (SR / 2), btype='high', output='sos'), x)
def noise(n): return rng.standard_normal(n)
def put(buf, x, at, g=1.0):
    i = int(at * SR); n = min(len(x), len(buf) - i)
    if n > 0 and i >= 0: buf[i:i + n] += x[:n] * g
def sweep_noise(n, f0, f1, q=.25):   # noise through a band that glides f0 -> f1
    x = noise(n); out = np.zeros(n); blocks = 24; bl = n // blocks + 1
    for b in range(blocks):
        f = f0 * (f1 / f0) ** (b / max(1, blocks - 1)); s = slice(b * bl, min(n, (b + 1) * bl))
        seg = band(x[s], f * (1 - q), f * (1 + q), 2) if len(x[s]) > 20 else x[s]; out[s] = seg
    return out
def ping(f, d, a=.001, n=None, g=1.0, inh=(1, 2.76, 5.4, 8.9)):   # glass / crystal: inharmonic modes
    n = n or int(d * 5 * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k, r in enumerate(inh): y += np.sin(2 * np.pi * f * r * t + rng.uniform(0, 6.28)) * np.exp(-t / (d / (1 + k * .7))) / (1 + k * 1.2)
    return y * np.minimum(1, t / a) * g
def room(x, wet=.25, rt=1.2):
    n = int(rt * SR); ir = noise(n) * np.exp(-np.arange(n) / SR / (rt / 5)); ir = lp(ir, 5200); ir /= np.sqrt((ir ** 2).sum()) + 1e-9
    r = signal.fftconvolve(x, ir)[:len(x)]; return x * (1 - wet * .5) + r * wet * 2.2
def finish(x, name, peak=.8, stereo_delay=.0006):
    x = x / (np.abs(x).max() + 1e-9) * peak
    l = x; r = np.roll(x, int(stereo_delay * SR)) * .98
    st = np.stack([l, r], 1); pcm = (st * 32767).astype(np.int16)
    tmp = f'/tmp/{name}.raw'; pcm.tofile(tmp)
    out = os.path.join(os.path.dirname(__file__), '..', 'assets', 'audio', 'sfx', 'vfx', name + '.mp3'); os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', tmp, '-codec:a', 'libmp3lame', '-b:a', '112k', out], check=True)
    print(name, round(len(x) / SR, 2), 's', os.path.getsize(out) // 1024, 'KB')

# ------------------------------------------------------------ LIGHTNING  (charge .18-.90 · call .90 · strike 1.05 · restrikes +.11/+.24 · life 3.8 s)
def lightning():
    L = 3.8; n = int(L * SR); out = np.zeros(n)
    # charge: a rising mains-like hum with growing crackle and a glassy shimmer
    tc = t_of(.74); k = (tc / .74)
    hum = np.zeros_like(tc); ph = np.cumsum(2 * np.pi * (70 + 150 * k ** 1.5) / SR)
    for h in (1, 2, 3, 5): hum += np.sin(ph * h) / h
    hum *= (.25 + .75 * k) * (1 + .35 * np.sin(2 * np.pi * (6 + 18 * k) * tc))
    shim = band(noise(len(tc)), 2200, 9000) * k ** 2 * .35 * (1 + np.sin(2 * np.pi * 40 * tc) * .5)
    crack = np.zeros_like(tc)
    for _ in range(int(40 + 240 * 1)):   # sparks: more and more of them
        at = rng.random() ** .6 * .74; i = int(at * SR)
        if i < len(tc) - 400: c = noise(300) * np.exp(-np.arange(300) / 40); crack[i:i + 300] += c * (.2 + at / .74) * rng.uniform(.4, 1)
    put(out, (hum * .16 + shim + hp(crack, 1500) * .8) * np.minimum(1, tc / .08) * np.minimum(1, (.74 - tc) / .02), .18)
    # the call: a bright zap leaving the palm
    z = t_of(.28); f = 6000 * np.exp(-z * 9) + 400; zap = np.sin(np.cumsum(2 * np.pi * f / SR)) * np.exp(-z * 9) + band(noise(len(z)), 1500, 9000) * np.exp(-z * 14) * .6
    put(out, zap, .88, .5)
    # leader: a ticking thread of sparks descending
    ld = np.zeros(int(.2 * SR))
    for _ in range(26): i = int(rng.random() * (len(ld) - 300)); ld[i:i + 300] += hp(noise(300), 2500) * np.exp(-np.arange(300) / 50) * rng.uniform(.2, .6)
    put(out, ld, .90, .6)
    # THE STRIKE: a crack (broadband transient) + a snap in the highs + a body thump + the electric tearing
    def strike(at, g):
        c = noise(int(.35 * SR)); e = env_ad(len(c), .0004, .05, 3)
        put(out, hp(c, 400) * e, at, 1.0 * g)
        put(out, band(noise(int(.6 * SR)), 2500, 14000) * env_ad(int(.6 * SR), .0006, .16, 3), at, .85 * g)
        th = t_of(.9); put(out, np.sin(2 * np.pi * (46 + 90 * np.exp(-th * 18)) * th) * np.exp(-th * 4.2) , at, 1.1 * g)
        tear = band(noise(int(.5 * SR)), 900, 7000) * (1 + np.sin(2 * np.pi * 95 * t_of(.5)) * .8) * env_ad(int(.5 * SR), .003, .22, 3)
        put(out, tear, at + .01, .55 * g)
    strike(1.05, 1.0); strike(1.16, .55); strike(1.29, .4)
    # the ionised channel: sizzle that dies away
    sz = np.zeros(int(1.8 * SR))
    for _ in range(520): i = int(rng.random() ** 1.5 * (len(sz) - 400)); sz[i:i + 400] += hp(noise(400), 3000) * np.exp(-np.arange(400) / 55) * rng.uniform(.2, .9) * (1 - i / len(sz))
    put(out, sz, 1.1, .45)
    # thunder: a long low roll that grows, shudders and falls
    th = t_of(2.5); roll = lp(noise(len(th)), 160, 4) + .6 * lp(noise(len(th)), 420, 3)
    amp = (1 - np.exp(-th / .12)) * np.exp(-th / .95); wob = 1 + .5 * np.sin(2 * np.pi * 7 * th + 1.3) * np.exp(-th / 1.2) + .3 * np.sin(2 * np.pi * 3.1 * th)
    put(out, roll * amp * wob * 7.5, 1.12, .9)
    out = room(out, .22, 1.4); finish(out, 'lightning')

# ------------------------------------------------------------ ICE  (charge .18-.90 · whoosh · hit 1.30 · bloom creaks · end shatter 2.4 · life 5.0 s)
def ice():
    L = 5.0; n = int(L * SR); out = np.zeros(n)
    tc = t_of(.74); k = tc / .74
    air = band(noise(len(tc)), 3000, 11000) * k ** 1.5 * .25 + lp(noise(len(tc)), 600) * k * .12
    put(out, air * np.minimum(1, tc / .1), .18)
    for _ in range(30):   # crystal chimes gathering
        at = .2 + rng.random() ** .7 * .66; f = rng.choice([1760, 2217, 2637, 3322, 3951, 4699]) * rng.uniform(.99, 1.01)
        put(out, ping(f, .28, g=.5 * (.4 + at), n=int(1.0 * SR)), at, .35)
    put(out, sweep_noise(int(.16 * SR), 6000, 1500) * env_ad(int(.16 * SR), .005, .05, 3), .88, .5)   # release
    n2 = int(.42 * SR); w = sweep_noise(n2, 1400, 5200, .4) * np.sin(np.linspace(0, np.pi, n2)) ** 1.2; put(out, w, .9, .5)   # the lance's whistle
    # HIT: glass cracking
    def crack(at, g):
        c = hp(noise(int(.25 * SR)), 1200) * env_ad(int(.25 * SR), .0003, .03, 3); put(out, c, at, .9 * g)
        for f in (900, 1500, 2300, 3700, 5200): put(out, ping(f * rng.uniform(.97, 1.03), .35, n=int(1.4 * SR)), at, .5 * g)
        put(out, np.sin(2 * np.pi * (70 + 120 * np.exp(-t_of(.4) * 25)) * t_of(.4)) * np.exp(-t_of(.4) * 9), at, .5 * g)
    crack(1.30, 1.0)
    for i in range(10):   # the bloom grows with creaks
        at = 1.32 + rng.random() * .45; c = band(noise(int(.09 * SR)), 1800, 6500) * env_ad(int(.09 * SR), .002, .03, 3); put(out, c, at, .35)
    def shatter(at, count, g):
        for _ in range(count):
            a2 = at + rng.random() ** 1.3 * .9; f = rng.uniform(1800, 9500)
            put(out, ping(f, rng.uniform(.04, .16), n=int(.5 * SR)), a2, g * rng.uniform(.15, .55))
        put(out, hp(noise(int(.2 * SR)), 2500) * env_ad(int(.2 * SR), .0008, .05, 3), at, .5 * g)
    shatter(1.31, 70, 1.0); shatter(2.38, 90, .85); shatter(2.5, 40, .5)
    out = room(out, .3, 1.8); finish(out, 'ice')

# ------------------------------------------------------------ WATER  (charge .18-.90 · jet · hit 1.30 · splash · rain · life 4.2 s)
def water():
    L = 4.2; n = int(L * SR); out = np.zeros(n)
    tc = t_of(.74); k = tc / .74
    bub = lp(noise(len(tc)), 900) * (.5 + .5 * np.sin(2 * np.pi * (5 + 14 * k) * tc)) * k * .5
    put(out, bub * np.minimum(1, tc / .08), .18, .6)
    for _ in range(45):   # bubbles: rising chirps
        at = .2 + rng.random() * .68; f0 = rng.uniform(300, 900); d = rng.uniform(.03, .08); tt = t_of(d)
        b = np.sin(np.cumsum(2 * np.pi * f0 * (1 + 4 * tt / d) / SR)) * np.exp(-tt / d * 3.5); put(out, b, at, .22 * (.4 + at))
    nn = int(.42 * SR); jet = sweep_noise(nn, 800, 3400, .5) * np.sin(np.linspace(0, np.pi, nn)) ** .8; put(out, jet, .9, .65)
    # HIT: a wet slap + the spray
    sl = band(noise(int(.5 * SR)), 300, 7000) * env_ad(int(.5 * SR), .001, .13, 3); put(out, sl, 1.30, 1.0)
    th = t_of(.5); put(out, np.sin(2 * np.pi * (55 + 80 * np.exp(-th * 20)) * th) * np.exp(-th * 7), 1.30, .8)
    spray = hp(noise(int(1.4 * SR)), 2500) * env_ad(int(1.4 * SR), .01, .45, 2.5); put(out, spray, 1.32, .45)
    for _ in range(90):   # droplets falling back
        at = 1.4 + rng.random() ** 1.2 * 1.7; f0 = rng.uniform(900, 2800); d = rng.uniform(.02, .06); tt = t_of(d)
        dr = np.sin(np.cumsum(2 * np.pi * f0 * (1 + 2.5 * tt / d) / SR)) * np.exp(-tt / d * 4); put(out, dr, at, .28 * rng.uniform(.3, 1) * (1.1 - (at - 1.4) / 2.2))
    rip = lp(noise(int(1.8 * SR)), 1200) * env_ad(int(1.8 * SR), .05, .6, 2) * (1 + .5 * np.sin(2 * np.pi * 9 * t_of(1.8))); put(out, rip, 1.4, .25)
    out = room(out, .28, 1.5); finish(out, 'water')

# ------------------------------------------------------------ WIND  (charge .18-.90 · release · blade flight .90-1.20 · cuts at 1.20 · leaves · gust · life 4.0 s)
def wind():
    L = 4.0; n = int(L * SR); out = np.zeros(n)
    tc = t_of(.74); k = tc / .74
    howl = sweep_noise(len(tc), 260, 1900, .22) * (1 + .4 * np.sin(2 * np.pi * (3 + 9 * k) * tc)) * (.15 + .85 * k ** 1.3)
    low = lp(noise(len(tc)), 500) * (.3 + .7 * k) * (1 + .3 * np.sin(2 * np.pi * 2.2 * tc))
    put(out, (howl * 1.6 + low * .6) * np.minimum(1, tc / .1), .18, .6)
    for _ in range(34):   # leaves rustling in the vortex
        at = .25 + rng.random() * .6; c = hp(noise(int(.05 * SR)), 3500) * env_ad(int(.05 * SR), .002, .015, 3); put(out, c, at, .22 * (.3 + at))
    put(out, sweep_noise(int(.22 * SR), 5000, 900, .4) * env_ad(int(.22 * SR), .004, .07, 3), .88, .8)   # release
    nb = int(.32 * SR); tb = t_of(.32); f = 2400 + 1300 * np.sin(tb / .32 * np.pi)   # the blade's whistle: narrow band, pitch rises as it nears
    whistle = band(noise(nb), 1900, 2300, 3) * 4 + sweep_noise(nb, 1800, 4200, .08) * 2.2
    put(out, whistle * np.sin(np.linspace(0, np.pi, nb)) ** 1.1, .9, .6)
    # HIT: two quick cuts (fast downward sweeps), an air burst and its pressure
    def cut(at, g):
        nn = int(.16 * SR); c = sweep_noise(nn, 9000, 1100, .35) * env_ad(nn, .002, .045, 3); put(out, c, at, g)
        put(out, hp(noise(int(.05 * SR)), 3000) * env_ad(int(.05 * SR), .0004, .012, 3), at, .5 * g)
    cut(1.19, 1.0); cut(1.285, .85)
    th = t_of(.5); put(out, np.sin(2 * np.pi * (60 + 80 * np.exp(-th * 22)) * th) * np.exp(-th * 7.5), 1.2, .75)
    put(out, band(noise(int(.8 * SR)), 250, 3500) * env_ad(int(.8 * SR), .01, .25, 2.5), 1.2, .8)
    for _ in range(48):   # leaves blown away: dry ticks that spread and fade
        at = 1.25 + rng.random() ** 1.1 * 1.2; c = hp(noise(int(.04 * SR)), 2800) * env_ad(int(.04 * SR), .002, .012, 3); put(out, c, at, .35 * rng.uniform(.3, 1) * (1.3 - (at - 1.25) / 1.2))
    gust = sweep_noise(int(2.2 * SR), 700, 320, .3) * env_ad(int(2.2 * SR), .08, .9, 2) * (1 + .5 * np.sin(2 * np.pi * 3.4 * t_of(2.2)))
    put(out, gust, 1.35, .7)
    out = room(out, .25, 1.4); finish(out, 'wind')

# ------------------------------------------------------------ ICE 2 "Ray of Frost" (charge .18-.90 · beam .90-2.0 · strike 1.0 · end shatter 2.15 · life 4.0 s)
def ice2():
    L = 4.0; n = int(L * SR); out = np.zeros(n)
    tc = t_of(.74); k = tc / .74
    swell = (band(noise(len(tc)), 2500, 11000) * k ** 1.6 * .3 + lp(noise(len(tc)), 500) * k * .12) * np.minimum(1, tc / .1)
    put(out, swell, .18, .9)
    for _ in range(26):
        at = .2 + rng.random() ** .7 * .66; f = rng.choice([1760, 2217, 2637, 3322, 3951, 4699]) * rng.uniform(.99, 1.01)
        put(out, ping(f, .3, g=.5 * (.4 + at), n=int(1.0 * SR)), at, .35)
    put(out, sweep_noise(int(.2 * SR), 2500, 9000, .4) * env_ad(int(.2 * SR), .004, .06, 3), .88, .7)   # the release zing
    # the beam: a sustained crystalline sizzle with a thin whine, amplitude-modulated, it settles, wavers and lets go
    nb = int(1.25 * SR); tb = t_of(1.25); env = np.minimum(1, tb / .06) * np.minimum(1, (1.25 - tb) / .3)
    siz = band(noise(nb), 2200, 8500) * (.55 + .45 * np.sin(2 * np.pi * (70 + 10 * np.sin(tb * 3)) * tb))
    whine = np.sin(np.cumsum(2 * np.pi * (1650 + 120 * np.sin(2 * np.pi * 5.5 * tb)) / SR)) * .22 + np.sin(np.cumsum(2 * np.pi * (2480 + 160 * np.sin(2 * np.pi * 4.1 * tb)) / SR)) * .12
    hum = np.sin(2 * np.pi * 118 * tb) * .22 + lp(noise(nb), 300) * .3
    put(out, (siz * .9 + whine + hum) * env, .90, .75)
    for _ in range(40):   # frost crackle riding the beam
        at = 1.0 + rng.random() * 1.0; c = hp(noise(int(.05 * SR)), 3500) * env_ad(int(.05 * SR), .001, .012, 3); put(out, c, at, .3 * rng.uniform(.3, 1))
    # STRIKE: glass crack, a "shing" of spikes shooting out, and the thump
    c = hp(noise(int(.3 * SR)), 1200) * env_ad(int(.3 * SR), .0003, .04, 3); put(out, c, 1.0, 1.0)
    put(out, sweep_noise(int(.22 * SR), 2000, 10000, .35) * env_ad(int(.22 * SR), .003, .07, 3), 1.0, .95)
    for f in (1100, 1700, 2600, 3900, 5600): put(out, ping(f * rng.uniform(.97, 1.03), .4, n=int(1.5 * SR)), 1.0, .5)
    th = t_of(.5); put(out, np.sin(2 * np.pi * (62 + 110 * np.exp(-th * 24)) * th) * np.exp(-th * 8), 1.0, .6)
    def shat(at, count, g):
        for _ in range(count):
            a2 = at + rng.random() ** 1.3 * 1.0; f = rng.uniform(1800, 9500)
            put(out, ping(f, rng.uniform(.04, .16), n=int(.5 * SR)), a2, g * rng.uniform(.15, .55))
        put(out, hp(noise(int(.2 * SR)), 2500) * env_ad(int(.2 * SR), .0008, .05, 3), at, .5 * g)
    shat(1.02, 50, .8); shat(2.15, 95, .85); shat(2.28, 40, .5)
    for _ in range(40):   # snow glitter settling
        at = 1.3 + rng.random() * 2.2; put(out, ping(rng.uniform(5000, 11000), .03, n=int(.2 * SR)), at, .12 * rng.uniform(.4, 1))
    out = room(out, .3, 1.8); finish(out, 'ice2')

# ------------------------------------------------------------ WATER 2 "Water Lance" (charge .18-.90 · jet .90-2.0 · strike 1.0 · end splash 2.15 · life 4.0 s)
def water2():
    L = 5.0; n = int(L * SR); out = np.zeros(n)
    tc = t_of(.74); k = tc / .74
    bub = lp(noise(len(tc)), 900) * (.5 + .5 * np.sin(2 * np.pi * (5 + 14 * k) * tc)) * k * .5
    put(out, bub * np.minimum(1, tc / .08), .18, .6)
    for _ in range(50):   # bubbles gathering
        at = .2 + rng.random() * .68; f0 = rng.uniform(300, 900); d = rng.uniform(.03, .08); tt = t_of(d)
        put(out, np.sin(np.cumsum(2 * np.pi * f0 * (1 + 4 * tt / d) / SR)) * np.exp(-tt / d * 3.5), at, .22 * (.4 + at))
    put(out, sweep_noise(int(.2 * SR), 1200, 5200, .4) * env_ad(int(.2 * SR), .004, .06, 3), .88, .7)   # release
    # the water ball in flight (.90 → 1.25): a wet whoosh that rises as it nears, a gurgling body and shed drops
    nb = int(.4 * SR); tb = t_of(.4); sh = np.sin(np.linspace(0, np.pi, nb)) ** .9
    whoosh = sweep_noise(nb, 600, 3200, .45) * sh + lp(noise(nb), 380) * .9 * sh * (.7 + .3 * np.sin(2 * np.pi * 7 * tb))
    for _ in range(40):
        at = rng.random() * .38; i = int(at * SR)
        if i < nb - 300: whoosh[i:i + 260] += hp(noise(260), 3200) * np.exp(-np.arange(260) / 55) * rng.uniform(.3, 1)
    put(out, whoosh, .90, .8)
    # STRIKE at 1.25: a heavy slap, a body thump, a burst of spray
    HS = 1.25
    put(out, band(noise(int(.55 * SR)), 250, 8000) * env_ad(int(.55 * SR), .001, .14, 3), HS, 1.0)
    th = t_of(.55); put(out, np.sin(2 * np.pi * (52 + 90 * np.exp(-th * 20)) * th) * np.exp(-th * 7), HS, .85)
    put(out, hp(noise(int(1.4 * SR)), 2500) * env_ad(int(1.4 * SR), .01, .45, 2.5), HS + .02, .45)
    # THE END (1.1 s after the strike): the water falls back — a big wet crash and a second burst of droplets
    ET = HS + 1.1
    put(out, band(noise(int(.8 * SR)), 200, 7000) * env_ad(int(.8 * SR), .002, .2, 3), ET - .03, .95)
    tt2 = t_of(.6); put(out, np.sin(2 * np.pi * (46 + 70 * np.exp(-tt2 * 16)) * tt2) * np.exp(-tt2 * 6), ET - .03, .8)
    put(out, hp(noise(int(1.2 * SR)), 2500) * env_ad(int(1.2 * SR), .01, .4, 2.5), ET - .01, .5)
    for _ in range(140):   # droplets falling back, both bursts
        at = HS + .15 + rng.random() ** 1.1 * 2.4; f0 = rng.uniform(900, 2800); d = rng.uniform(.02, .06); tt = t_of(d)
        put(out, np.sin(np.cumsum(2 * np.pi * f0 * (1 + 2.5 * tt / d) / SR)) * np.exp(-tt / d * 4), at, .28 * rng.uniform(.3, 1) * max(.15, 1.1 - (at - HS - .15) / 2.6))
    rip = lp(noise(int(1.8 * SR)), 1200) * env_ad(int(1.8 * SR), .05, .6, 2) * (1 + .5 * np.sin(2 * np.pi * 9 * t_of(1.8))); put(out, rip, HS + .2, .22)
    out = room(out, .28, 1.5); finish(out, 'water2')

# ------------------------------------------------------------ ENCOUNTER stinger (the "ENCOUNTER!" cut of js/battle-launcher.js: the black bars sweep in with a flash at once, the arena opens ~1.6 s later)
#   0.00 rising whoosh → 0.10 HIT (crash + brass stab + timpani + sub) → 0.25-1.45 driving ostinato (16th arpeggio · kick/snare/hats, D minor, 160 bpm) → 1.0-1.6 snare-roll riser → 1.6 final accent as the bars open → tail
def saw(f, d, n=10):
    t = t_of(d); y = np.zeros_like(t)
    for k in range(1, n + 1): y += np.sin(2 * np.pi * f * k * t + rng.uniform(0, .5)) / k
    return y
def brass(f, d, g=1.0, attack=.03):
    y = saw(f, d) + saw(f * 1.004, d) * .8
    e = np.minimum(1, t_of(d) / attack) * np.exp(-t_of(d) / (d * .55))
    ef = 1 - np.exp(-t_of(d) / .06)
    return (lp(y, 900) * (1 - ef) + lp(y, 4200) * ef) * e * g
def pluck(f, d=.22, g=1.0):
    y = saw(f, d); return lp(y, 3200) * np.exp(-t_of(d) / .06) * g
def kick(g=1.0):
    t = t_of(.3); return np.sin(2 * np.pi * (48 + 130 * np.exp(-t * 32)) * t) * np.exp(-t * 11) * g
def snare(g=1.0):
    t = t_of(.25); return (band(noise(len(t)), 1700, 8500) * np.exp(-t * 20) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 26) * .7) * g
def hat(g=.4): t = t_of(.06); return hp(noise(len(t)), 7500) * np.exp(-t * 90) * g
def timpani(f=70, g=1.0):
    t = t_of(1.2); return (np.sin(2 * np.pi * (f + 40 * np.exp(-t * 14)) * t) * np.exp(-t * 3.2) + lp(noise(len(t)), 600) * np.exp(-t * 30) * .6) * g
def encounter():
    L = 3.2; n = int(L * SR); out = np.zeros(n)
    BPM = 160; st = 60 / BPM / 4   # a 16th
    put(out, sweep_noise(int(.14 * SR), 600, 9000, .5) * np.linspace(0, 1, int(.14 * SR)) ** 1.5, 0.0, .8)   # the whoosh into the flash
    H = .10   # THE HIT
    put(out, hp(noise(int(1.8 * SR)), 2500) * env_ad(int(1.8 * SR), .002, .55, 2.2), H, .7)   # crash
    for f in (146.8, 220.0, 293.7, 349.2): put(out, brass(f, 1.0), H, .5)
    put(out, np.sin(2 * np.pi * 36.7 * t_of(1.4)) * np.exp(-t_of(1.4) * 2.2), H, .9)           # sub D1
    put(out, timpani(73.4), H, .9); put(out, kick(1.0), H, 1.0); put(out, snare(1.0), H, .8)
    # the driving ostinato: D minor → Bb → C → D, a bar = 16 sixteenths
    bars = [[146.8, 220.0, 293.7, 349.2], [116.5, 174.6, 233.1, 293.7], [130.8, 196.0, 261.6, 329.6], [146.8, 220.0, 293.7, 349.2]]
    t0 = .25; step = 0
    while t0 + step * st < 1.5:
        bar = bars[(step // 16) % 4]; pat = [0, 1, 2, 3, 1, 2, 3, 2, 0, 1, 2, 3, 1, 2, 3, 2]; i = step % 16
        at = t0 + step * st; put(out, pluck(bar[pat[i]] * (2 if i % 4 == 3 else 1), .2, .5 + .18 * (i % 4 == 0)), at, .55)
        if i % 4 == 0: put(out, kick(1.0), at, .85)
        if i in (4, 12): put(out, snare(1.0), at, .7)
        put(out, hat(.4 if i % 2 else .25), at, .6)
        if i == 0: put(out, brass(bar[0] / 2, .45), at, .35)    # low pulse of brass on each bar
        step += 1
    # the riser into the arena: a snare roll that speeds up + a rising saw + a cymbal swell
    t1 = 1.0; k = 0; at = t1
    while at < 1.58:
        put(out, snare(1.0), at, .35 + .5 * (at - t1) / .6); at += .11 * (1 - .6 * (at - t1) / .6) + .02; k += 1
    ry = t_of(.62); fr = 220 * 2 ** (ry / .62 * 2); rs = np.sin(np.cumsum(2 * np.pi * fr / SR)) + .5 * np.sin(np.cumsum(2 * np.pi * fr * 2 / SR)); put(out, lp(rs, 5000) * (ry / .62) ** 1.6 * .5, t1, .5)
    put(out, hp(noise(int(.62 * SR)), 3000) * (t_of(.62) / .62) ** 2, t1, .5)
    # the final accent as the bars open (1.6 s), then a tail
    A = 1.6
    for f in (146.8, 220.0, 293.7, 349.2, 440.0): put(out, brass(f, 1.1), A, .45)
    put(out, timpani(73.4), A, .8); put(out, kick(1.0), A, .9); put(out, hp(noise(int(1.6 * SR)), 2500) * env_ad(int(1.6 * SR), .002, .5, 2.2), A, .6)
    put(out, np.sin(2 * np.pi * 36.7 * t_of(1.3)) * np.exp(-t_of(1.3) * 2.4), A, .8)
    out = room(out, .24, 1.3); finish(out, 'encounter')

# ------------------------------------------------------------ v98.1241 · the five spells built by tools/gen-gl-spells.py (same clocks as their pictures)
def charge_common(out, tone, bright, g=1.0):   # the shared charge: a swell + gathering sparkles, released with a zing at .88
    tc = t_of(.74); k = tc / .74
    sw = band(noise(len(tc)), tone * .6, tone * 4) * k ** 1.5 * .35 + lp(noise(len(tc)), tone * .4) * k * .18
    put(out, sw * np.minimum(1, tc / .1), .18, .8 * g)
    for _ in range(18):
        at = .22 + rng.random() ** .7 * .64; put(out, ping(bright * rng.uniform(.8, 1.4), .2, n=int(.7 * SR)), at, .16 * (.4 + at) * g)
    put(out, sweep_noise(int(.2 * SR), tone, tone * 6, .4) * env_ad(int(.2 * SR), .004, .06, 3), .88, .6 * g)
def chord(fs, d, g=1.0, att=.04):
    y = np.zeros(int(d * SR))
    for f in fs: y += lp(saw(f, d, 6), 2400) * .3
    t = t_of(d); return y * np.minimum(1, t / att) * np.exp(-t / (d * .5)) * g
def earth():
    L = 4.2; n = int(L * SR); out = np.zeros(n); H = 1.15
    charge_common(out, 180, 700, .8)
    put(out, lp(noise(int(.8 * SR)), 260) * np.minimum(1, t_of(.8) / .3) * 1.2, .3, .5)   # rumble under the charge
    nb = int(.3 * SR); put(out, band(noise(nb), 300, 3000) * np.linspace(.3, 1, nb) + lp(noise(nb), 200) * np.linspace(.4, 1.2, nb), .88, .6)   # the fissure tearing
    for _ in range(20): at = .9 + rng.random() * .25; c = band(noise(int(.04 * SR)), 900, 4000) * env_ad(int(.04 * SR), .001, .012, 3); put(out, c, at, .4)
    put(out, band(noise(int(.7 * SR)), 80, 3000) * env_ad(int(.7 * SR), .002, .18, 3), H, 1.0)   # the eruption crash
    th = t_of(.9); put(out, np.sin(2 * np.pi * (38 + 70 * np.exp(-th * 14)) * th) * np.exp(-th * 4), H, 1.0)
    for _ in range(50):   # stones landing
        at = H + .2 + rng.random() ** 1.2 * 1.6; c = band(noise(int(.06 * SR)), 400, 3500) * env_ad(int(.06 * SR), .001, .02, 3); put(out, c, at, .35 * rng.uniform(.3, 1))
    put(out, lp(noise(int(2.2 * SR)), 300) * env_ad(int(2.2 * SR), .05, .9, 2.2), H + .05, .5)
    put(out, band(noise(int(.6 * SR)), 120, 2500) * env_ad(int(.6 * SR), .01, .2, 3), H + 1.05, .7)   # the crumble
    out = room(out, .22, 1.4); finish(out, 'earth')
def holy():
    L = 3.6; n = int(L * SR); out = np.zeros(n); H = 1.10
    charge_common(out, 900, 2600, .9)
    put(out, chord([293.7, 370.0, 440.0, 587.3], 1.4, 1., .5), .2, .45)   # a choir-like swell (D major)
    put(out, sweep_noise(int(.25 * SR), 3000, 600, .4) * np.linspace(.2, 1, int(.25 * SR)), .9, .5)   # the light coming down
    put(out, chord([293.7, 370.0, 440.0, 587.3, 740.0], 2.2, 1., .02), H, .9)
    for i, f in enumerate([1174.7, 1480, 1760, 2349.3, 2960, 3520]): put(out, ping(f, .5, n=int(1.6 * SR), inh=(1, 2.0, 3.0)), H + i * .07, .35)   # an ascending peal
    put(out, hp(noise(int(1.6 * SR)), 5000) * env_ad(int(1.6 * SR), .02, .6, 2), H, .35)
    for _ in range(40): put(out, ping(rng.uniform(3000, 8000), .05, n=int(.3 * SR)), H + .2 + rng.random() * 1.8, .1)
    out = room(out, .35, 2.0); finish(out, 'holy')
def dark():
    L = 4.2; n = int(L * SR); out = np.zeros(n); H = 1.25
    tc = t_of(.74); drone = (np.sin(2 * np.pi * 55 * tc) + .6 * np.sin(2 * np.pi * 58.3 * tc) + .4 * np.sin(2 * np.pi * 82.4 * tc)) * (tc / .74) ** 1.2
    put(out, drone * .5 + band(noise(len(tc)), 300, 1800) * (tc / .74) * .25 * (1 + np.sin(2 * np.pi * 3 * tc)), .18, .8)
    nb = int(.38 * SR); tb = t_of(.38); put(out, (lp(noise(nb), 500) * 1.2 + sweep_noise(nb, 300, 1400, .4)) * np.sin(np.linspace(0, np.pi, nb)), .9, .7)
    sk_ = t_of(.14); put(out, band(noise(len(sk_)), 200, 3000) * (sk_ / .14) ** 2.5, H - .02, .9)   # the implosion: a sucked-in swell
    put(out, band(noise(int(.8 * SR)), 60, 2500) * env_ad(int(.8 * SR), .002, .2, 3), H + .12, 1.0)
    th = t_of(1.2); put(out, np.sin(2 * np.pi * (34 + 60 * np.exp(-th * 10)) * th) * np.exp(-th * 2.6), H + .12, 1.0)
    put(out, (np.sin(2 * np.pi * 61.7 * t_of(2.4)) + .5 * np.sin(2 * np.pi * 92.5 * t_of(2.4))) * env_ad(int(2.4 * SR), .1, .9, 2), H + .15, .4)
    for _ in range(30): put(out, band(noise(int(.25 * SR)), 1500, 5000) * env_ad(int(.25 * SR), .05, .08, 3), H + .3 + rng.random() * 2., .12)   # whispers of smoke
    out = room(out, .32, 2.0); finish(out, 'dark')
def arcane():
    L = 3.8; n = int(L * SR); out = np.zeros(n); H = 1.15
    charge_common(out, 1200, 3000, .8)
    for i, f in enumerate([587.3, 698.5, 880, 1046.5, 1174.7, 1396.9, 1760, 2093]): put(out, pluck(f, .2, .6), .3 + i * .07, .4)   # a rising arpeggio
    for k in range(3):   # three missiles: zips that land one after another
        a0 = .9 + k * .05; nb = int((H + k * .05 - a0) * SR); put(out, sweep_noise(nb, 1500, 7000, .3) * np.linspace(.2, 1, nb), a0, .4)
        put(out, ping(1600 * (1 + k * .25), .18, n=int(.6 * SR), inh=(1, 2.4, 4.1)) * 1.2, H + k * .05, .6)
    put(out, hp(noise(int(.5 * SR)), 2000) * env_ad(int(.5 * SR), .001, .1, 3), H, .7)
    put(out, chord([587.3, 740, 880, 1174.7], 1.4, 1., .01), H, .45)
    put(out, sweep_noise(int(.3 * SR), 6000, 1200, .4) * np.linspace(.3, 1, int(.3 * SR)), H + 1.06, .5)   # the rings collapsing
    put(out, ping(2349, .3, n=int(1. * SR)), H + 1.36, .8); put(out, hp(noise(int(.3 * SR)), 3000) * env_ad(int(.3 * SR), .001, .06, 3), H + 1.36, .6)
    for _ in range(36): put(out, ping(rng.uniform(2500, 9000), .05, n=int(.3 * SR)), H + .1 + rng.random() * 2.2, .1)
    out = room(out, .3, 1.6); finish(out, 'arcane')
def nature():   # v98.1556 · thorned vines: rustle, a whip through the air, wood creaking tight, pollen
    L = 3.4; n = int(L * SR); out = np.zeros(n); H = 1.15
    charge_common(out, 420, 1500, .6)
    for _ in range(26): at = .3 + rng.random() * .8; m = int(.07 * SR); put(out, band(noise(m), 1800, 7000) * env_ad(m, .01, .02, 3), at, .22)   # leaves
    nb = int(.27 * SR); put(out, sweep_noise(nb, 500, 3200, .4) * np.linspace(.2, 1, nb), .88, .7)   # the vines fly
    for k in range(2): m = int(.12 * SR); put(out, band(noise(m), 700, 5000) * env_ad(m, .001, .025, 3), H + k * .045, 1.0)   # they lash round him
    th = t_of(.6); put(out, np.sin(2 * np.pi * (52 + 70 * np.exp(-th * 18)) * th) * np.exp(-th * 7), H, .9)
    for at, f0, d in ((.10, 210, .34), (.34, 165, .42), (.62, 240, .25), (1.0, 140, .4)):   # wood under strain: a stick-slip creak
        t = t_of(d); rate = f0 * .16 * (1 + .5 * np.sin(2 * np.pi * 2.3 * t)); ph = np.cumsum(rate) / SR; clicks = np.maximum(0, np.sin(2 * np.pi * ph)) ** 18
        put(out, band(clicks * noise(len(t)) + clicks * np.sin(2 * np.pi * f0 * 3 * t), 250, 3200) * np.sin(np.pi * t / d) * 1.6, H + at, .6)
    for _ in range(46): at = H + .05 + rng.random() ** 1.3 * 1.5; m = int(.06 * SR); put(out, band(noise(m), 2000, 8000) * env_ad(m, .006, .018, 3), at, .20)
    put(out, chord([196., 246.9, 293.7, 440.], 1.5, 1., .12), H + .05, .28)
    for _ in range(14): put(out, ping(rng.uniform(1800, 4200), .12, n=int(.4 * SR), inh=(1, 2.0)), H + .3 + rng.random() * 1.2, .10)
    out = room(out, .22, 1.2); finish(out, 'nature')
def chaos():   # v98.1556 · the air breaks: detuned voices, jolts on the picture's beats (0 · .30 · .55 · .86 s after the contact), a rift that sucks shut
    L = 3.2; n = int(L * SR); out = np.zeros(n); H = 1.15
    charge_common(out, 700, 1900, .7)
    for k in range(16):   # it stutters while it gathers and while it flies
        at = .34 + k * .05; m = int(.035 * SR); f = rng.choice([233., 311., 466., 622., 932., 1319.]); t = t_of(.035); put(out, np.sign(np.sin(2 * np.pi * f * t))[:m] * env_ad(len(t), .002, .02, 3) * .5, at, .22 + .02 * k)
    def jolt(at, g):
        m = int(.5 * SR); t = t_of(.5); put(out, band(noise(m), 200, 6000) * env_ad(m, .001, .07, 3), at, 1.0 * g)
        put(out, np.sin(2 * np.pi * (44 + 90 * np.exp(-t * 20)) * t) * np.exp(-t * 8), at, .9 * g)
        for _ in range(9): put(out, ping(rng.uniform(1500, 7500), .08, n=int(.4 * SR)), at + rng.random() * .09, .20 * g)
        for f in (155.6, 164.8, 233.1): put(out, lp(saw(f * rng.uniform(.97, 1.03), .28, 8), 2600) * np.exp(-t_of(.28) * 11), at, .26 * g)
    for at, g in ((0, 1.), (.30, .7), (.55, .6), (.86, .7)): jolt(H + at, g)
    t = t_of(1.1); put(out, band(noise(len(t)), 250, 1600) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 19 * t))) * np.sin(np.pi * t / 1.1) * .7, H + .05, .35)
    m = int(.28 * SR); put(out, sweep_noise(m, 700, 5000, .4) * np.linspace(.1, 1, m) ** 2, H + .98, .7); put(out, hp(noise(int(.2 * SR)), 1500) * env_ad(int(.2 * SR), .001, .03, 3), H + 1.27, .8)
    out = room(out, .24, 1.3); finish(out, 'chaos')
def heal():
    L = 3.4; n = int(L * SR); out = np.zeros(n); H = 1.05
    tc = t_of(.74); put(out, chord([392, 493.9, 587.3], .9, .9, .3), .2, .35)
    for i, f in enumerate([392, 493.9, 587.3, 784, 987.8, 1174.7]): put(out, pluck(f, .4, .5), .25 + i * .1, .5); put(out, ping(f * 2, .3, n=int(.6 * SR), inh=(1, 2.0)) * .2, .25 + i * .1, .5)   # a soft harp
    put(out, sweep_noise(int(.2 * SR), 800, 4000, .4) * env_ad(int(.2 * SR), .01, .06, 3), .88, .35)
    put(out, chord([392, 493.9, 587.3, 784], 2.0, 1., .08), H, .6)
    for i, f in enumerate([1568, 1975.5, 2349.3, 3136]): put(out, ping(f, .6, n=int(1.8 * SR), inh=(1, 2.0, 3.0)), H + .05 + i * .12, .3)
    for _ in range(30): put(out, ping(rng.uniform(3000, 7000), .06, n=int(.3 * SR)), H + .2 + rng.random() * 1.6, .1)
    out = room(out, .35, 1.8); finish(out, 'heal')

# ------------------------------------------------------------ v98.1262 · the ordinary attacks (js/vfx-melee-gl.js): one recording per weapon, its strike at the same ms as the picture (TIME in tools/gen-gl-melee.py)
def swish(d, f0, f1, q=.35):
    n = int(d * SR); return sweep_noise(n, f0, f1, q) * np.sin(np.linspace(0, np.pi, n)) ** 1.4
def ring(f, d, g=1.):   # a metal ring: inharmonic partials, long tail
    return ping(f, d, n=int(d * 4 * SR), inh=(1, 2.32, 4.25, 6.63)) * g
def thump(f0, f1, d, g=1.):
    t = t_of(d); return np.sin(2 * np.pi * (f1 + (f0 - f1) * np.exp(-t * 26)) * t) * np.exp(-t / (d * .3)) * g
def flesh(g=1.):   # the blow landing on a body
    n = int(.18 * SR); return (band(noise(n), 200, 2500) * env_ad(n, .001, .03, 3) + thump(160, 60, .18) * .8) * g
def melee(name, L, body):
    out = np.zeros(int(L * SR)); body(out); out = room(out, .16, .9); finish(out, 'w-' + name)
def w_sword(o):
    H = .26; put(o, swish(.22, 900, 5200, .4), H - .17, .9); put(o, ring(1850, .25), H, .35); put(o, ring(2930, .2), H, .2)
    put(o, flesh(), H, .85); put(o, hp(noise(int(.06 * SR)), 4000) * env_ad(int(.06 * SR), .0005, .012, 3), H, .6)
def w_knife(o):
    for i, H in enumerate((.17, .26)):
        put(o, swish(.12, 1500, 7000, .4), H - .09, .75); put(o, ring(2600 + i * 400, .14), H, .22); put(o, flesh(.6), H, .6)
def w_blunt(o):
    H = .36; put(o, swish(.3, 300, 1500, .45), H - .26, .9)
    put(o, thump(110, 42, .5, 1.3), H, 1.); put(o, band(noise(int(.35 * SR)), 120, 2800) * env_ad(int(.35 * SR), .001, .08, 3), H, .9)
    for _ in range(14): put(o, band(noise(int(.04 * SR)), 900, 4500) * env_ad(int(.04 * SR), .001, .012, 3), H + .05 + rng.random() * .3, .25)   # debris
def w_spear(o):
    H = .27; n = int(.2 * SR); put(o, sweep_noise(n, 600, 4200, .3) * np.linspace(.2, 1, n) ** 2, H - .2, .9)
    put(o, hp(noise(int(.05 * SR)), 2500) * env_ad(int(.05 * SR), .0005, .01, 3), H, .8); put(o, flesh(1.1), H, .9)
    put(o, swish(.22, 3000, 600, .4), H + .01, .35)   # the shock behind the tip
def w_rapier(o):
    for i in range(3):
        H = .2 + i * .07; put(o, swish(.07, 2500, 8000, .3), H - .05, .5); put(o, ring(3200 + i * 260, .12), H, .35); put(o, flesh(.4), H, .4)
def w_arrow(o):
    t = t_of(.25); put(o, np.sin(2 * np.pi * (180 + 40 * np.exp(-t * 30)) * t) * np.exp(-t * 18) + band(noise(len(t)), 600, 3000) * np.exp(-t * 40) * .5, 0., .8)   # the twang
    n = int(.4 * SR); put(o, sweep_noise(n, 2500, 1200, .2) * np.linspace(.3, 1, n), .03, .45)   # the whiz
    H = .43; put(o, thump(220, 90, .15, .9), H, 1.); put(o, band(noise(int(.08 * SR)), 1500, 6000) * env_ad(int(.08 * SR), .001, .02, 3), H, .5)
    for _ in range(8): put(o, band(noise(int(.03 * SR)), 2000, 6000) * env_ad(int(.03 * SR), .001, .008, 3), H + .03 + rng.random() * .2, .2)
def w_shield(o):
    t = t_of(.85); hum = (np.sin(2 * np.pi * 220 * t) + .5 * np.sin(2 * np.pi * 330 * t) + .25 * np.sin(2 * np.pi * 440 * t)) * (1 + .3 * np.sin(2 * np.pi * 6 * t))
    put(o, hum * np.minimum(1, t / .06) * np.exp(-t * 2.4) * .5, .05, .7)
    put(o, sweep_noise(int(.3 * SR), 800, 5000, .3) * env_ad(int(.3 * SR), .01, .1, 3), .05, .45)
    for i, f in enumerate((1320, 1760, 2200)): put(o, ping(f, .4, n=int(1.2 * SR), inh=(1, 2.0, 3.0)), .08 + i * .06, .25)
def w_parry(o):
    H = .2; put(o, swish(.12, 1200, 6000, .35), H - .1, .5)
    put(o, ring(1480, .5, 1.2), H, .7); put(o, ring(2350, .4), H, .45); put(o, ring(3710, .3), H, .3)
    put(o, hp(noise(int(.05 * SR)), 3500) * env_ad(int(.05 * SR), .0003, .008, 3), H, .9)
    for _ in range(12): put(o, ping(rng.uniform(4000, 9000), .03, n=int(.15 * SR)), H + .02 + rng.random() * .15, .12)   # sparks

# ------------------------------------------------------------ v98.1262 · status sounds: a sting when a status takes hold ('s-<kind>') and a short tick when it bites at the start of a turn ('t-<kind>', burn / poison)
def st(name, L, body):
    out = np.zeros(int(L * SR)); body(out); out = room(out, .25, 1.2); finish(out, name, peak=.7)
def s_burn(o):
    n = int(.7 * SR); put(o, sweep_noise(n, 300, 2500, .5) * env_ad(n, .02, .3, 2), 0., .8)   # the fire catching
    for _ in range(40): put(o, band(noise(int(.02 * SR)), 1500, 7000) * env_ad(int(.02 * SR), .0005, .006, 3), rng.random() * .9, .3)   # crackle
    put(o, lp(noise(int(.8 * SR)), 300) * env_ad(int(.8 * SR), .05, .35, 2), 0., .5)
def s_poison(o):
    for _ in range(14):
        at = rng.random() * .7; f0 = rng.uniform(250, 700); d = rng.uniform(.04, .09); tt = t_of(d)
        put(o, np.sin(np.cumsum(2 * np.pi * f0 * (1 + 3 * tt / d) / SR)) * np.exp(-tt / d * 3), at, .45)   # bubbles
    t = t_of(.9); put(o, np.sin(2 * np.pi * (300 - 120 * t) * t) * (1 + .5 * np.sin(2 * np.pi * 7 * t)) * np.exp(-t * 2.5) * .3, 0., .7)   # a sickly falling wobble
    put(o, band(noise(int(.9 * SR)), 400, 1500) * env_ad(int(.9 * SR), .1, .3, 2) * .5, 0., .5)
def s_sleep(o):
    for i, f in enumerate((1046.5, 880, 698.5, 587.3)): put(o, ping(f, .5, n=int(1.4 * SR), inh=(1, 2.0, 3.0)), i * .13, .35)   # a descending lullaby chime
    t = t_of(1.2); put(o, (np.sin(2 * np.pi * 220 * t) + .5 * np.sin(2 * np.pi * 330 * t)) * np.minimum(1, t / .3) * np.exp(-t * 2) * .3, 0., .5)
def s_freeze(o):
    put(o, hp(noise(int(.25 * SR)), 1500) * env_ad(int(.25 * SR), .0005, .05, 3), 0., .7)   # the crack
    for _ in range(22): put(o, ping(rng.uniform(2500, 8000), rng.uniform(.04, .12), n=int(.4 * SR)), rng.random() ** 1.5 * .6, .2)
    n = int(.8 * SR); put(o, band(noise(n), 3000, 9000) * env_ad(n, .05, .3, 2), 0., .3)   # frost hiss
def s_shock(o):
    for i in range(4):
        at = i * .09 + rng.random() * .03; c = np.zeros(int(.12 * SR))
        for _ in range(30): j = int(rng.random() * (len(c) - 200)); c[j:j + 200] += hp(noise(200), 2000) * np.exp(-np.arange(200) / 30)
        put(o, c * (1 - i * .15), at, .7)
    t = t_of(.5); put(o, np.sin(2 * np.pi * 120 * t) * (np.sin(2 * np.pi * 60 * t) > 0) * np.exp(-t * 6) * .3, 0., .5)   # a buzz
def s_weak(o):
    t = t_of(1.); put(o, (np.sin(np.cumsum(2 * np.pi * (440 * 2 ** (-t * 1.2)) / SR)) + .4 * np.sin(np.cumsum(2 * np.pi * (660 * 2 ** (-t * 1.2)) / SR))) * np.minimum(1, t / .03) * np.exp(-t * 2.2) * .35, 0., .8)
    put(o, lp(noise(int(.6 * SR)), 400) * env_ad(int(.6 * SR), .05, .2, 2) * .5, .05, .5)
def s_silence(o):
    put(o, thump(180, 90, .3, .9), 0., .8); put(o, lp(noise(int(.2 * SR)), 500) * env_ad(int(.2 * SR), .001, .05, 3), 0., .5)   # a muffled thud
    put(o, ping(1567, .5, n=int(1.4 * SR), inh=(1, 2.76)), .08, .25)   # a sealed bell
    put(o, sweep_noise(int(.4 * SR), 3000, 400, .3) * env_ad(int(.4 * SR), .01, .15, 3), .02, .4)
def s_bind(o):
    for _ in range(10): put(o, band(noise(int(.06 * SR)), 300, 2500) * env_ad(int(.06 * SR), .005, .02, 3), rng.random() * .6, .4)   # rustle
    t = t_of(.6); cr = np.sin(np.cumsum(2 * np.pi * (90 + 40 * np.sin(2 * np.pi * 3 * t)) / SR)) * (np.sin(2 * np.pi * 28 * t) > .2) * np.exp(-t * 3)
    put(o, lp(cr, 1200) * .45, .1, .7)   # the creak of the vines tightening
    put(o, thump(140, 70, .2, .6), .35, .6)
def t_burn(o):
    put(o, sweep_noise(int(.35 * SR), 400, 2200, .5) * env_ad(int(.35 * SR), .01, .12, 3), 0., .7)
    for _ in range(14): put(o, band(noise(int(.02 * SR)), 1500, 7000) * env_ad(int(.02 * SR), .0005, .006, 3), rng.random() * .35, .25)
def t_poison(o):
    for _ in range(6):
        at = rng.random() * .25; f0 = rng.uniform(250, 600); d = rng.uniform(.04, .08); tt = t_of(d)
        put(o, np.sin(np.cumsum(2 * np.pi * f0 * (1 + 3 * tt / d) / SR)) * np.exp(-tt / d * 3), at, .5)
    put(o, lp(noise(int(.3 * SR)), 600) * env_ad(int(.3 * SR), .01, .1, 3), 0., .4)

def melee_and_status():
    for n, L, f in (('sword', .65, w_sword), ('knife', .65, w_knife), ('blunt', .9, w_blunt), ('spear', .65, w_spear), ('rapier', .6, w_rapier), ('arrow', .8, w_arrow), ('shield', .95, w_shield), ('parry', .65, w_parry)): melee(n, L, f)
    for n, L, f in (('s-burn', 1., s_burn), ('s-poison', 1., s_poison), ('s-sleep', 1.4, s_sleep), ('s-freeze', .9, s_freeze), ('s-shock', .6, s_shock), ('s-weak', 1., s_weak), ('s-silence', .8, s_silence), ('s-bind', .9, s_bind), ('t-burn', .45, t_burn), ('t-poison', .4, t_poison)): st(n, L, f)

# v98.1467 · TODO "เสียง Encounter แยกตามชนิด": three more stingers in the same family (same kit, same D tonic) — boss · ambush · night
def encounter_boss():
    # slower and heavier: a long low brass swell, two timpani hits, a tolling low bell, half-time drums
    L = 3.4; n = int(L * SR); out = np.zeros(n)
    put(out, sweep_noise(int(.3 * SR), 200, 4000, .4) * np.linspace(0, 1, int(.3 * SR)) ** 2, 0.0, .7)
    H = .3
    for f in (73.4, 110.0, 146.8, 174.6): put(out, brass(f, 1.8, attack=.08), H, .6)
    put(out, np.sin(2 * np.pi * 36.7 * t_of(2.2)) * np.exp(-t_of(2.2) * 1.2), H, 1.0)
    put(out, timpani(55.0), H, 1.0); put(out, kick(1.0), H, 1.0); put(out, hp(noise(int(2.2 * SR)), 2000) * env_ad(int(2.2 * SR), .002, .9, 2.0), H, .6)
    bell = lambda f: sum(np.sin(2 * np.pi * f * m * t_of(2.0)) * np.exp(-t_of(2.0) * (1.4 + m)) / m for m in (1, 2.76, 5.4))
    for k, at in enumerate((1.05, 1.75)):
        put(out, timpani(55.0 if k == 0 else 49.0), at, .9); put(out, kick(1.0), at, .9); put(out, bell(110.0 if k == 0 else 103.8), at, .35)
    for f in (73.4, 103.8, 146.8, 207.7): put(out, brass(f, 1.2, attack=.05), 2.25, .5)   # the tritone at the end: something is wrong here
    put(out, timpani(49.0), 2.25, 1.0); put(out, hp(noise(int(1.2 * SR)), 2500) * env_ad(int(1.2 * SR), .002, .6, 2.2), 2.25, .5)
    out = room(out, .32, 1.8); finish(out, 'encounter-boss')
def encounter_ambush():
    # sudden: no whoosh, a dissonant stab right away, fast 16ths with off-beat snares, a short cut-off end
    L = 2.4; n = int(L * SR); out = np.zeros(n)
    H = .0
    for f in (146.8, 207.7, 293.7, 415.3): put(out, brass(f, .5, attack=.005), H, .6)
    put(out, kick(1.0), H, 1.0); put(out, snare(1.0), H, 1.0); put(out, hp(noise(int(.8 * SR)), 3000) * env_ad(int(.8 * SR), .001, .3, 2.5), H, .8)
    BPM = 184; st = 60 / BPM / 4; step = 0; t0 = .2
    notes = [146.8, 155.6, 146.8, 207.7]
    while t0 + step * st < 1.7:
        at = t0 + step * st; i = step % 16
        put(out, pluck(notes[(step // 2) % 4] * (2 if i % 3 == 2 else 1), .12, .6), at, .5)
        if i % 4 == 0: put(out, kick(1.0), at, .8)
        if i % 4 == 2: put(out, snare(1.0), at, .55)
        put(out, hat(.35), at, .5); step += 1
    for f in (146.8, 207.7, 293.7): put(out, brass(f, .35, attack=.004), 1.75, .55)
    put(out, kick(1.0), 1.75, 1.0); put(out, snare(1.0), 1.75, .9)
    out = room(out, .18, .9); finish(out, 'encounter-ambush')
def encounter_night():
    # quieter and colder: a high shimmering pad, a slow heartbeat kick, a low pluck motif in D minor, a dark swell at the end
    L = 3.2; n = int(L * SR); out = np.zeros(n)
    pad_t = t_of(3.0)
    pad = sum(np.sin(2 * np.pi * f * pad_t + .4 * np.sin(2 * np.pi * .7 * pad_t)) for f in (587.3, 698.5, 880.0, 1174.7)) * np.minimum(1, pad_t / 1.2) * np.exp(-np.maximum(0, pad_t - 2.2) * 3)
    put(out, lp(pad, 3000) * .25, 0.0, .5)
    put(out, np.sin(2 * np.pi * 36.7 * t_of(1.6)) * np.exp(-t_of(1.6) * 1.6), .1, .9); put(out, timpani(73.4), .1, .7)
    for k in range(4):
        at = .55 + k * .55; put(out, kick(1.0), at, .7); put(out, kick(1.0), at + .16, .45)
    motif = [146.8, 174.6, 220.0, 207.7, 146.8, 174.6, 233.1, 220.0]
    for k, f in enumerate(motif): put(out, pluck(f, .35, .7), .5 + k * .2, .45)
    for f in (73.4, 110.0, 146.8, 174.6): put(out, brass(f, 1.0, attack=.25), 2.0, .4)
    put(out, hp(noise(int(1.2 * SR)), 4000) * (t_of(1.2) / 1.2) ** 2 * np.exp(-np.maximum(0, t_of(1.2) - .9) * 8), 1.0, .3)
    out = room(out, .4, 2.2); finish(out, 'encounter-night', peak=.7)

# ------------------------------------------------------------ THE LEVELS (v98.1560): laid UNDER the element's own recording, on the level's own clock (js/vfx-great-gl.js LEVELS)
def boom(f0, f1, d, g=1.):   # a deep blow: a falling sine with a torn front
    t = t_of(d); y = np.sin(2 * np.pi * (f1 * t + (f0 - f1) / 9 * (1 - np.exp(-t * 9)))) * np.exp(-t * 3.2 / d)
    return (y + band(noise(len(t)), 60, 900) * np.exp(-t * 9 / d) * .55 + band(noise(len(t)), 900, 5200) * np.exp(-t * 26 / d) * .22) * g
def rush(d, f0, f1, g=1.):   # the wave that runs out over the ground
    n = int(d * SR); t = t_of(d); return sweep_noise(n, f0, f1, .45) * np.minimum(1, t / .03) * np.exp(-t * 3 / d) * g
def drawn(d, g=1.):          # power drawn in: grows and is cut off at the release
    n = int(d * SR); k = np.arange(n) / n; return (sweep_noise(n, 120, 900, .5) * k ** 2.2 + lp(noise(n), 110) * k * .9) * np.minimum(1, (1 - k) * 30) * g
# ------------------------------------------------------------ THE SIGNATURE MOVES (v98.1562), on the clock of js/vfx-sig-gl.js TIME
def swish(d, f0, f1, g=1.):   # a blade through the air: rises fast, thins out
    n = int(d * SR); k = np.arange(n) / n; return (sweep_noise(n, f0, f1, .35) + .35 * hp(noise(n), 5200)) * np.minimum(1, k * 9) * np.exp(-k * 4.6) * g
def glint(f, d, g=1.):        # struck glass / steel: a few partials that do not agree
    t = t_of(d); return sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * (4 + 2.2 * r) / d) * a for r, a in ((1, .5), (2.76, .3), (5.4, .16), (8.9, .07))) * np.minimum(1, t / .002) * g
def signature():
    out = np.zeros(int(1.5 * SR)); H = .09   # two crossing cuts, then they burn open
    put(out, swish(.24, 5200, 900), 0, .9); put(out, glint(1480, .5), H, .30); put(out, boom(210, 80, .22), H, .5)
    put(out, swish(.26, 900, 5600), H + .10, .9); put(out, glint(1870, .55), H + .16, .28)
    put(out, boom(170, 58, .5), H + .42, .75); put(out, glint(990, .7), H + .42, .22); put(out, hp(noise(int(.4 * SR)), 3800) * np.exp(-t_of(.4) * 12), H + .42, .35); finish(room(out, .16, .8), 'sig-m1', .72)
    out = np.zeros(int(2.6 * SR)); H = .13   # the great cleave
    put(out, swish(.34, 3200, 300), 0, 1.0); put(out, boom(130, 34, 1.2), H, 1.25); put(out, glint(620, .7), H, .25); put(out, rush(1.0, 1300, 160), H + .03, .5)
    for j in range(9): put(out, boom(260 - 14 * j, 90, .13), H + .05 + .045 * j + .02 * (j % 3), .30)   # the ground tearing, away from him
    for j in range(14): put(out, band(noise(int(.05 * SR)), 500, 2600) * np.exp(-t_of(.05) * 70), H + .45 + .055 * j + .02 * ((j * 7) % 5), .16)   # stones falling back
    finish(room(out, .22, 1.3), 'sig-m2', .80)
    out = np.zeros(int(2.4 * SR)); C, H = .42, .66   # the arrow of light
    for j, f in enumerate((587, 784, 988, 1319)): put(out, glint(f, .6), .02 + .09 * j, .20)
    put(out, drawn(.42), 0, .22); n = int(.24 * SR); put(out, sweep_noise(n, 900, 4200, .25) * np.linspace(.3, 1, n), C, .55)
    put(out, boom(240, 90, .3), H, .65); put(out, glint(1760, .9), H, .34)
    for j, f in enumerate((1319, 1175, 988, 880, 740, 659, 587)): put(out, glint(f, .7), H + .12 + .13 * j, .13)   # his strength going out of him
    finish(room(out, .34, 1.7), 'sig-f1', .66)
    out = np.zeros(int(3.4 * SR)); C, H = .54, .88   # the star, the wave, the stakes
    put(out, drawn(.54), 0, .45)
    for j, f in enumerate((440, 587, 659, 880, 1175)): put(out, glint(f, .8), .02 + .09 * j, .18)
    n = int(.34 * SR); k = np.arange(n) / n; put(out, sweep_noise(n, 3000, 500, .3) * k ** 1.3, C, .75)
    put(out, boom(120, 40, 1.1), H, 1.0); put(out, glint(880, 1.4), H, .30)
    for w in range(3): put(out, rush(.7, 1500 - 250 * w, 260), H + .02 + .20 * w, .34 - .07 * w)
    for j in range(15): put(out, glint(1250 + 95 * ((j * 7) % 11), .3), H + .09 + .030 * j, .15); put(out, boom(320, 140, .07), H + .09 + .030 * j, .16)   # the stakes going in
    for j in range(16): put(out, glint(1900 + 170 * ((j * 5) % 13), .35), H + 1.50 + .30 * ((j * 7) % 16) / 16, .12)   # and breaking
    finish(room(out, .32, 1.8), 'sig-f2', .74)

def allies():   # the weapon companions' signature skills, on the clock of js/vfx-ally-gl.js
    out = np.zeros(int(1.3 * SR)); H = .085   # Mil: two quick cuts, .24 s apart
    for j, (f0, f1) in enumerate(((6200, 1800), (1500, 6800))):
        put(out, swish(.17, f0, f1), H - .075 + .24 * j, .95); put(out, glint(2090 + 420 * j, .35), H + .24 * j, .24); put(out, boom(260, 110, .16), H + .24 * j, .42 + .15 * j)
    put(out, rush(.5, 3200, 700), H + .27, .20); finish(room(out, .14, .7), 'ally-twin', .70)
    out = np.zeros(int(2.4 * SR)); H = .12   # Sigrid: the axe goes into the ground
    put(out, swish(.26, 2400, 260), 0, .95); put(out, boom(105, 30, 1.3), H, 1.3); put(out, boom(210, 70, .3), H, .7); put(out, glint(480, .5), H, .20); put(out, rush(.9, 1000, 140), H + .02, .55)
    for j in range(16): put(out, band(noise(int(.05 * SR)), 450, 2300) * np.exp(-t_of(.05) * 65), H + .30 + .055 * j + .02 * ((j * 7) % 5), .17)
    finish(room(out, .22, 1.2), 'ally-axe', .80)
    out = np.zeros(int(1.9 * SR)); C, H = .46, .60   # Ren: the wind drawn in, the shot, through him
    n = int(C * SR); put(out, sweep_noise(n, 500, 2600, .3) * np.linspace(0, 1, n) ** 1.6, 0, .50); put(out, drawn(.46), 0, .16)
    put(out, boom(330, 120, .14), C, .55); n = int(.30 * SR); put(out, sweep_noise(n, 6500, 1200, .3) * np.exp(-np.arange(n) / n * 3), C, .85)
    put(out, boom(190, 62, .45), H, .95); put(out, glint(1320, .6), H, .26); put(out, rush(.6, 2600, 400), H + .02, .30); finish(room(out, .22, 1.1), 'ally-aim', .74)
    out = np.zeros(int(2.0 * SR)); H = .30   # Nadia: breath of the dark, the cut, rags of it blown off
    n = int(H * SR); put(out, sweep_noise(n, 160, 700, .5) * np.linspace(0, 1, n) ** 1.4, 0, .75); put(out, boom(70, 52, .5), 0, .35)
    put(out, swish(.20, 1200, 7000), H - .09, 1.0); put(out, glint(1660, .7), H, .28); put(out, boom(150, 44, .6), H, .85); put(out, rush(.9, 900, 200), H + .05, .42); finish(room(out, .32, 1.6), 'ally-shade', .72)
    out = np.zeros(int(2.7 * SR)); C, H = .26, .43   # Berg: the heavy bolt, ropes whipping out and biting, creaking
    put(out, boom(280, 90, .16), C, .7); n = int(.22 * SR); put(out, sweep_noise(n, 3000, 900, .3) * np.exp(-np.arange(n) / n * 2.5), C, .6); put(out, boom(170, 55, .4), H, .95)
    for j in range(6): put(out, swish(.09, 1400, 4200), H + .02 + .024 * j, .34); put(out, boom(420, 180, .07), H + .10 + .026 * j, .34)
    for j in range(5): n = int(.13 * SR); k = np.arange(n) / SR; put(out, band(np.sign(np.sin(6.283 * (62 + 9 * j) * k * (1 + .5 * k))) * np.sin(3.1416 * np.arange(n) / n), 250, 1500), H + .35 + .20 * j, .10)
    finish(room(out, .18, .9), 'ally-snare', .74)

# ------------------------------------------------------------ THE WEIGHT OF A HIT (v98.1656): imp-<element>.mp3 starts ON the contact (t = 0) and is laid over the element's recording by Sfx.strike (js/sfx.js), louder and lower
# with the level; lv1 – lv5 lie under both from the start of the spell. Every one is built in layers: a click that is over in 4 ms, a body that falls in pitch, the matter of the element, a wide tail.
def drive(x, k=1.6):   # presses the peaks together, so a short blow is heard as loud as it is
    return np.tanh(x / (np.abs(x).max() + 1e-9) * k)
def master(x, name, peak=.92, k=1.6, wet=.22, rt=1.1):   # the blow in the middle, the room to both sides
    x = drive(x, k); n = int(rt * SR); out = []
    for _ in range(2):
        ir = noise(n) * np.exp(-np.arange(n) / SR / (rt / 5.5)); ir = hp(lp(ir, 6200), 140); ir[:int(.006 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum()) + 1e-9; out.append(x + signal.fftconvolve(x, ir)[:len(x)] * wet * 1.6)
    st = np.stack(out, 1); f = int(.06 * SR); st[-f:] *= np.linspace(1, 0, f)[:, None]; st = st / np.abs(st).max() * peak
    tmp = f'/tmp/{name}.raw'; (st * 32767).astype(np.int16).tofile(tmp); path = os.path.join(os.path.dirname(__file__), '..', 'assets', 'audio', 'sfx', 'vfx', name + '.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', tmp, '-codec:a', 'libmp3lame', '-b:a', '112k', path], check=True); print(name, round(len(x) / SR, 2), 's', os.path.getsize(path) // 1024, 'KB')
def click(g=1.): n = int(.012 * SR); return hp(noise(n), 1800) * np.exp(-np.arange(n) / 70) * g
def hiss(d, lo, hi, at=.002, g=1.): n = int(d * SR); return band(noise(n), lo, hi) * env_ad(n, at, d * .30, 1.6) * g
def grains(o, n, at, span, f0, f1, d, g, p=1.6):   # many small pieces, thick at first and thinning out
    for _ in range(n): t = rng.random() ** p; f = rng.uniform(f0, f1); m = int(d * rng.uniform(.5, 1.5) * SR); put(o, band(noise(m), f * .7, f * 1.6) * np.exp(-np.arange(m) / m * 5), at + t * span, g * (1 - .65 * t) * rng.uniform(.5, 1))
def impacts():
    def new(L): return np.zeros(int(L * SR))
    o = new(1.5); put(o, click(), 0); put(o, boom(150, 40, .75), 0, 1.25); put(o, hiss(.9, 180, 1500), 0, 1.0); put(o, sweep_noise(int(.8 * SR), 2600, 260, .5) * env_ad(int(.8 * SR), .015, .25, 2), .01, 1.1); grains(o, 60, .06, 1.1, 1400, 5200, .014, .55); master(o, 'imp-fire')
    o = new(1.4); put(o, click(1.4), 0); put(o, hp(noise(int(.09 * SR)), 2600) * env_ad(int(.09 * SR), .0005, .018, 2), 0, 1.0); put(o, boom(190, 60, .40), 0, .95)
    for _ in range(34): put(o, ping(rng.uniform(1700, 7400), rng.uniform(.03, .16), n=int(.5 * SR)), rng.random() ** 2.2 * .55, rng.uniform(.08, .26))
    grains(o, 26, .10, .9, 3200, 8000, .010, .35); master(o, 'imp-ice', wet=.30)
    o = new(1.4); put(o, click(.6), 0); put(o, boom(170, 52, .42), 0, 1.1); put(o, hiss(.30, 500, 5200, .001), 0, 1.3); put(o, sweep_noise(int(.9 * SR), 3800, 700, .6) * env_ad(int(.9 * SR), .03, .28, 2), .02, 1.0)
    for _ in range(30): t = t_of(.07); f = rng.uniform(380, 1300); put(o, np.sin(6.283 * np.cumsum(f * (1 + 1.6 * t / .07)) / SR) * np.exp(-t * 46), .10 + rng.random() ** 1.4 * .85, rng.uniform(.10, .30))
    master(o, 'imp-water')
    o = new(1.7); put(o, click(2.), 0); put(o, hp(noise(int(.16 * SR)), 900) * env_ad(int(.16 * SR), .0003, .030, 2), 0, 1.7); put(o, boom(130, 36, .8), .004, 1.2)
    n = int(1.5 * SR); w = np.arange(n) / SR; put(o, lp(noise(n), 420) * (.5 + .5 * np.abs(lp(noise(n), 9)) / .02).clip(0, 1.6) * np.exp(-w * 2.4), .05, 1.1)
    for at in (.07, .13, .24): put(o, hp(noise(int(.05 * SR)), 2200) * env_ad(int(.05 * SR), .0004, .010, 2), at, .75)
    master(-o, 'imp-lightning', k=2.1, wet=.28, rt=1.5)
    o = new(1.3); put(o, boom(120, 46, .40), 0, .9); put(o, sweep_noise(int(.22 * SR), 700, 6400, .5) * env_ad(int(.22 * SR), .004, .07, 2), 0, 1.4); put(o, sweep_noise(int(1.1 * SR), 3400, 420, .35) * env_ad(int(1.1 * SR), .05, .32, 2), .02, 1.2); put(o, swish(.18, 6000, 1500), .09, .7); put(o, swish(.18, 5000, 1300), .19, .5); master(o, 'imp-wind')
    o = new(1.7); put(o, click(.8), 0); put(o, boom(110, 30, .95), 0, 1.6); put(o, hiss(.34, 90, 1100, .001), 0, 1.5); grains(o, 34, .01, .22, 500, 2400, .035, .9, 1.2); grains(o, 26, .22, 1.2, 260, 1500, .05, .7); master(o, 'imp-earth', k=2.0)
    o = new(1.8); put(o, click(.6), 0); put(o, boom(150, 56, .5), 0, .95); put(o, hiss(.5, 2500, 9000, .002), 0, .5)
    for f, g in ((523.3, .55), (784, .45), (1046.5, .5), (1568, .30), (2093, .20)): put(o, ping(f, .55, n=int(1.7 * SR), inh=(1, 2.0, 3.01, 4.2)), 0, g)
    master(o, 'imp-holy', k=1.3, wet=.34, rt=1.6)
    o = new(1.8); put(o, boom(92, 27, 1.2), 0, 1.6); put(o, hiss(.5, 120, 900, .004), 0, 1.0); t = t_of(1.3); put(o, lp(np.sin(6.283 * 58 * t + 3.5 * np.sin(6.283 * 31 * t)), 700) * np.exp(-t * 3), 0, .8)
    n = int(1.2 * SR); put(o, sweep_noise(n, 1500, 200, .5) * env_ad(n, .08, .35, 2) * (.6 + .4 * np.sin(6.283 * 13 * np.arange(n) / SR)), .03, .8); master(o, 'imp-dark', k=1.9, wet=.32, rt=1.6)
    o = new(1.5); put(o, click(), 0); put(o, boom(180, 58, .45), 0, .95); t = t_of(.5); put(o, np.sin(6.283 * np.cumsum(420 + 2600 * np.exp(-t * 16)) / SR + 4 * np.exp(-t * 9) * np.sin(6.283 * 690 * t)) * np.exp(-t * 8), 0, .75)
    for i, f in enumerate((1174.7, 1568, 1864.7, 2349.3, 3136)): put(o, ping(f, .22, n=int(.9 * SR), inh=(1, 2.4, 4.1)), .03 + i * .035, .28)
    put(o, hiss(.6, 2600, 8000, .01), .02, .35); master(o, 'imp-arcane', wet=.30, rt=1.3)
    o = new(1.3); put(o, click(1.2), 0); put(o, boom(170, 62, .40), 0, 1.0)
    for at in (0, .035, .085): put(o, band(noise(int(.06 * SR)), 500, 3400) * env_ad(int(.06 * SR), .0005, .012, 2), at, 1.1)   # wood that snaps
    grains(o, 60, .04, .95, 1900, 6400, .030, .42); put(o, swish(.16, 900, 4600), .05, .6); master(o, 'imp-nature')
    o = new(1.4); t = t_of(.9); c = sum(np.sign(np.sin(6.283 * f * t * (1 + .10 * np.exp(-t * 7)))) for f in (77, 109.3, 163.1)) * np.exp(-t * 5.5); put(o, lp(np.round(c * 3) / 3, 3200), 0, .5); put(o, click(1.4), 0); put(o, boom(140, 38, .7), 0, 1.2)
    for at in (0, .05, .09, .17, .28, .31): put(o, sweep_noise(int(.045 * SR), rng.uniform(700, 5000), rng.uniform(700, 5000), .4), at, .9)
    master(o, 'imp-chaos', k=2.4)
    o = new(1.1); put(o, click(1.6), 0); put(o, boom(200, 58, .34), 0, 1.25); put(o, hiss(.14, 900, 5600, .0005), 0, 1.0); put(o, ring(1240, .22), 0, .22); put(o, ring(2110, .16), 0, .16); put(o, flesh(1.1), .004, .8); master(o, 'imp-steel', k=1.9, wet=.16, rt=.8)
def levels():
    """each level is heard to be heavier than the one below: longer, lower, wider (tools/measure-spell-loudness.py)"""
    o = np.zeros(int(.9 * SR)); H = .40; put(o, click(.8), H); put(o, boom(210, 92, .20), H, .8); put(o, swish(.13, 1400, 4200), H - .12, .35); master(o, 'lv1', .30, 1.2, .10, .5)
    o = np.zeros(int(1.6 * SR)); H = .66; put(o, swish(.24, 700, 3600), H - .23, .32); put(o, click(), H); put(o, boom(165, 58, .45), H, 1.1); put(o, rush(.5, 1500, 260), H + .01, .35); master(o, 'lv2', .46, 1.4, .16, .8)
    o = np.zeros(int(2.4 * SR)); H = .80; put(o, drawn(.54), 0, .28); put(o, swish(.26, 500, 3200), H - .25, .40); put(o, click(), H); put(o, boom(135, 42, .9), H, 1.35); put(o, rush(.9, 1200, 180), H + .02, .55); grains(o, 18, H + .12, .8, 300, 1400, .04, .28); master(o, 'lv3', .62, 1.7, .22, 1.2)
    o = np.zeros(int(3.6 * SR)); H = 1.04; E = H + 1.05; put(o, drawn(.78), 0, .60); put(o, swish(.26, 300, 2600), H - .25, .45); put(o, click(1.3), H); put(o, boom(120, 33, 1.3), H, 1.6); put(o, boom(62, 29, 1.5), H + .03, .7); put(o, rush(1.1, 1300, 150), H + .02, .6)
    n = int(1.05 * SR); w = np.arange(n) / SR; put(o, band(noise(n), 120, 760) * (.55 + .45 * np.sin(6.283 * (4.2 + 3 * w) * w)) * np.minimum(1, w / .2) * (.5 + .7 * w), H + .08, .50); put(o, click(), E); put(o, boom(105, 32, 1.3), E, 1.2); put(o, rush(1.1, 1700, 200), E + .01, .60); master(o, 'lv4', .80, 1.9, .26, 1.6)
    o = np.zeros(int(4.9 * SR)); H = 1.30; E = H + 1.5; put(o, drawn(.80), 0, .55); n = int(.5 * SR); k = np.arange(n) / n; put(o, sweep_noise(n, 3000, 300, .3) * k ** 1.6 * 1.4 + lp(noise(n), 160) * k ** 2, .80, .95)
    o[int((H - .045) * SR):int(H * SR)] *= .12   # a held breath: the last moment before it lands is almost silent
    put(o, click(1.6), H); put(o, boom(135, 26, 2.0), H, 2.0); put(o, boom(58, 23, 2.4), H + .04, 1.0); put(o, hiss(.7, 90, 1600, .001), H, .9); put(o, rush(1.5, 1500, 120), H + .02, .75)
    n = int(1.7 * SR); w = np.arange(n) / SR; put(o, lp(noise(n), 210) * np.exp(-w * .8) * np.minimum(1, w / .08), H + .1, 1.2)
    for j in range(8): put(o, boom(165 + 14 * j, 58, .42), H + .28 + .135 * j, .42); grains(o, 5, H + .28 + .135 * j, .1, 400, 1900, .04, .35)
    put(o, click(1.2), E); put(o, boom(115, 27, 1.8), E, 1.5); put(o, rush(1.5, 2000, 170), E + .01, .75); master(o, 'lv5', .97, 2.2, .30, 2.0)

import sys
if len(sys.argv) > 1 and sys.argv[1] == 'impacts':
    impacts(); sys.exit()
if len(sys.argv) > 1 and sys.argv[1] == 'levels':
    levels(); sys.exit()
if len(sys.argv) > 1 and sys.argv[1] == 'allies':
    allies(); sys.exit()
if len(sys.argv) > 1 and sys.argv[1] == 'signature':
    signature(); sys.exit()
if len(sys.argv) > 1 and sys.argv[1] == 'encounters':
    encounter_boss(); encounter_ambush(); encounter_night(); sys.exit()
if len(sys.argv) > 1 and sys.argv[1] == 'nature-chaos':
    nature(); chaos(); sys.exit()
if len(sys.argv) > 1 and sys.argv[1] == 'melee':
    melee_and_status(); sys.exit()
lightning(); ice(); water(); wind(); ice2(); water2(); encounter(); earth(); holy(); dark(); arcane(); heal(); melee_and_status(); nature(); chaos(); levels(); impacts(); signature(); allies()
