"""v98.1652 · is a higher level of a spell heard as heavier? Mixes what the battle plays for every element and level (element recording + lvN + imp-<element>, with the gains of js/town-battle.js HIT_GAIN) and prints
   the loudest 400 ms after the contact (dB) and its share below 120 Hz. Exit 1 when a level is not louder than the one below it.   python3 tools/measure-spell-loudness.py   (numpy, ffmpeg) """
import subprocess, numpy as np, os, re, sys
SR = 22050; ROOT = os.path.join(os.path.dirname(__file__), '..'); D = os.path.join(ROOT, 'assets', 'audio', 'sfx', 'vfx')
def rd(n): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{D}/{n}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
src = open(os.path.join(ROOT, 'js', 'town-battle.js'), encoding='utf8').read(); G = [float(x) for x in re.search(r'HIT_GAIN = \[([^\]]+)\]', src).group(1).split(',')]
HIT = [0, .40, .66, .80, 1.04, 1.30]; EL = {'fire': ('fireball', 1.30), 'ice': ('ice', 1.30), 'water': ('water2', 1.25), 'lightning': ('lightning', 1.05), 'wind': ('wind', 1.2), 'earth': ('earth', 1.15), 'holy': ('holy', 1.10), 'dark': ('dark', 1.25), 'arcane': ('arcane', 1.15), 'nature': ('nature', 1.15), 'chaos': ('chaos', 1.15)}
def put(o, x, at, g):
    i = int(at * SR); x = x[max(0, -i):]; i = max(0, i); n = min(len(x), len(o) - i); o[i:i + n] += x[:n] * g
bad = 0; w = int(.4 * SR)
for k, (rec, h0) in EL.items():
    row = []
    for l in range(1, 6):
        H = HIT[l]; o = np.zeros(int(5 * SR)); put(o, rd(rec), H - h0, .72); put(o, rd(f'lv{l}'), 0, .72); put(o, rd(f'imp-{k}'), H, G[l]); i = int(H * SR); c = np.cumsum(np.r_[0, o[i:i + int(1.2 * SR)] ** 2]); db = 10 * np.log10((c[w:] - c[:-w]).max() / w)
        f = np.abs(np.fft.rfft(o[i:i + w])) ** 2; row.append((db, f[:int(120 * w / SR)].sum() / f.sum()))
    ok = all(b[0] > a[0] + .5 for a, b in zip(row, row[1:])); bad += not ok; print(('ok ' if ok else 'BAD'), k.ljust(10), '  '.join(f'{d:6.1f} dB {s * 100:3.0f}%' for d, s in row))
sys.exit(bad > 0)
