# Endbilder zusammensetzen: setzen.py <quelle> <ziel>
import sys, os, json
from PIL import Image, ImageDraw, ImageFilter
Q, Z = sys.argv[1:3]; os.makedirs(Z, exist_ok=True); pos = {}
for n in 'varga solvang krail baronin omun hohenfels pirat vesta echo'.split():
    b = Image.open(f'{Q}/{n}_0.png').convert('RGB'); b.save(f'{Z}/{n}.jpg', quality=90, optimize=True, subsampling=0); pos[n] = {}
    for k in (1, 2, 3):
        f = f'{Q}/{n}_{k}.png'
        if not os.path.exists(f): continue
        x, y, w, h, W, H = map(int, open(f + '.txt').read().split()); o = Image.open(f).convert('RGB'); w, h = o.size
        m = Image.new('L', (w, h), 0); r = max(8, min(w, h) // 7); ImageDraw.Draw(m).rounded_rectangle((r, r, w - r, h - r), r * 2, fill=255); o.putalpha(m.filter(ImageFilter.GaussianBlur(r * .45)))
        o.save(f'{Z}/{n}_{k}.webp', quality=88, method=6); pos[n][k] = [round(v, 2) for v in (x / W * 100, y / H * 100, w / W * 100, h / H * 100)]
print(json.dumps(pos, separators=(',', ':')))
