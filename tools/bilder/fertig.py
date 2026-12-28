# Entwickelt die gerenderten Bilder: Schein, Filmkurve des Spiels, Vignette, Korn. Aufruf: python fertig.py <ordner mit .npy> <ziel> [namen ...]
import sys, os, glob
import numpy as np
from PIL import Image
q, z, *n = sys.argv[1:]; os.makedirs(z, exist_ok=True); rng = np.random.default_rng(2)
def klein(a): h, w = a.shape[0] // 2 * 2, a.shape[1] // 2 * 2; a = a[:h, :w]; return (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4
def weich(a):
    k = np.array([1, 4, 6, 4, 1], np.float32) / 16
    for ax in (0, 1): p = np.pad(a, [(2, 2) if i == ax else (0, 0) for i in range(3)], 'edge'); a = sum(k[i] * np.take(p, range(i, i + a.shape[ax]), ax) for i in range(5))
    return a
def gross(a, h, w): return np.stack([np.asarray(Image.fromarray(a[..., i]).resize((w, h), Image.BICUBIC)) for i in range(3)], -1)
for f in ([f'{q}/{x}.npy' for x in n] or glob.glob(q + '/*.npy')):
    if not os.path.exists(f): print('fehlt', f); continue
    a = np.nan_to_num(np.load(f).astype(np.float32)).clip(0, 80); H, W, _ = a.shape; l = a.max(-1, keepdims=True); b = a * np.clip((l - .85) / np.maximum(l, 1e-4), 0, 1); b = np.minimum(b, 14); s = np.zeros_like(a); c = b
    for i, g in enumerate((.30, .26, .20, .14, .10)): c = weich(weich(klein(c))); s += g * gross(c, H, W)
    x = a + s * .55; x = x * 1.05; x = np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1); y, u = np.mgrid[0:H, 0:W]; d = ((u / W - .5) ** 2 + (y / H - .5) ** 2 * .8); x = x * (1 - d * .8)[..., None]; x = x ** (1 / 2.2); g = x @ np.array([.3, .6, .1], np.float32); x = g[..., None] + (x - g[..., None]) * 1.05; x = x + (rng.random((H, W, 1)) - .5) * .022
    Image.fromarray((x.clip(0, 1) * 255).astype('uint8')).save(f'{z}/{os.path.basename(f)[:-4]}.webp', quality=82, method=6)
