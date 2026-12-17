#!/usr/bin/env python3
"""Hoja de control: junta en una sola imagen los fotogramas de `render.mjs --stills` (build/<proyecto>/stills/t*.png).

    python tools/hoja_stills.py build/cea-apa7-01/stills build/hoja.jpg 6

Cada fotograma se reduce al 62 % y lleva su nombre (el segundo). Borra la carpeta de stills antes de cada tanda
(`rm -rf build/<proyecto>/stills`): el script toma todos los t*.png que encuentre.
"""
import glob
import os
import sys

from PIL import Image, ImageDraw

d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
files = sorted(glob.glob(os.path.join(d, 't*.png')))
if not files:
    raise SystemExit(f'No hay t*.png en {d}')
ims = [Image.open(f).convert('RGB') for f in files]
w, h = ims[0].size
s = 0.62
tw, th = int(w * s), int(h * s)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (tw + 8) + 8, rows * (th + 30) + 8), (20, 20, 20))
dr = ImageDraw.Draw(sheet)
for i, (f, im) in enumerate(zip(files, ims)):
    r, c = divmod(i, cols)
    x, y = 8 + c * (tw + 8), 8 + r * (th + 30)
    sheet.paste(im.resize((tw, th)), (x, y + 22))
    dr.text((x + 4, y + 4), os.path.basename(f), fill=(255, 220, 120))
sheet.save(out, quality=88)
print(out, sheet.size, len(ims))
