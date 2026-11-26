#!/usr/bin/env python3
"""Gráfico de control de las marcas por palabra de una locución.

Energía (azul), sibilantes > 4 kHz (rojo), pausas detectadas (gris) y marcas de align_words.py (verde) en una
ventana de tiempo, para corregir a mano las palabras cortas o fundidas que el DTW ubica mal.

Uso:  python tools/plot_align.py clip.wav "texto" salida.png t0 t1
"""
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.io import wavfile
from scipy.signal import butter, sosfilt


def main():
    if len(sys.argv) < 6:
        sys.exit(__doc__)
    clip, texto, out, t0, t1 = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), float(sys.argv[5])
    tools = Path(__file__).resolve().parent
    res = subprocess.run([sys.executable, str(tools / 'align_words.py'), clip, texto], capture_output=True, text=True)
    lines = res.stdout.strip().splitlines()
    head = lines[-2] if len(lines) >= 2 else ''
    pauses = [(float(a), float(b)) for a, b in re.findall(r'(\d+\.\d+)–(\d+\.\d+)', head.split('pausas:')[-1])] if 'pausas:' in head else []
    marks = [(w, float(v)) for w, v in re.findall(r'"([^"]+)": (\d+\.\d+)', lines[-1] if lines else '')]

    sr, x = wavfile.read(clip)
    x = x.astype(np.float32)
    if x.ndim > 1:
        x = x.mean(1)
    x /= (np.abs(x).max() + 1e-9)
    hop, win = int(sr * 0.01), int(sr * 0.025)
    xh = sosfilt(butter(4, 4000, 'highpass', fs=sr, output='sos'), x)
    n = (len(x) - win) // hop
    rms = np.array([np.sqrt(np.mean(x[i * hop:i * hop + win] ** 2)) for i in range(n)])
    hf = np.array([np.sqrt(np.mean(xh[i * hop:i * hop + win] ** 2)) for i in range(n)])
    dbn = np.clip((20 * np.log10(rms + 1e-5) + 50) / 50, 0, 1)
    ratio = np.clip(hf / (rms + 1e-5), 0, 1)

    W, H = 2400, 300
    im = Image.new('RGB', (W, H), 'white')
    d = ImageDraw.Draw(im)
    X = lambda t: int((t - t0) / (t1 - t0) * (W - 40)) + 20
    for a, b in pauses:
        if b >= t0 and a <= t1:
            d.rectangle([X(max(a, t0)), 30, X(min(b, t1)), 250], fill=(228, 228, 228))
    pe, ph = [], []
    for i in range(n):
        t = i * 0.01 + 0.0125
        if t0 <= t <= t1:
            pe.append((X(t), 250 - dbn[i] * 200))
            ph.append((X(t), 250 - ratio[i] * 70))
    if len(pe) > 1:
        d.line(pe, fill=(20, 60, 200), width=3)
        d.line(ph, fill=(220, 50, 20), width=2)
    for w, t in marks:
        if t0 <= t <= t1:
            d.line([X(t), 22, X(t), 252], fill=(0, 140, 0), width=2)
            d.text((X(t) + 3, 8), w, fill=(0, 110, 0))
    k = int(np.ceil(t0 * 10))
    while k / 10 <= t1:
        d.line([X(k / 10), 252, X(k / 10), 262 if k % 5 else 270], fill=(60, 60, 60), width=1)
        if k % 5 == 0:
            d.text((X(k / 10) - 8, 274), f'{k / 10:.1f}', fill=(30, 30, 30))
        k += 1
    im.save(out)
    print(out)


if __name__ == '__main__':
    main()
