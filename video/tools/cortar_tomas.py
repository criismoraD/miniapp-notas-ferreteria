#!/usr/bin/env python3
"""Corta una toma TTS con las réplicas de un personaje en varios videos del Nivel 3 en una toma por video.

    python tools/cortar_tomas.py build/tts/buho_A.wav buho 3 4 5 7

Los textos salen de tools/explica_seg.py · JURADO3 (las escenas de cada video cuyo src es jurado3_NN_<voz>.wav, en el
orden del guion): alinea la toma completa (align_words, DTW sin reconocimiento de voz) y corta en el centro de la pausa
que precede a la primera palabra de cada video. Escribe assets/audio/raw/jurado3_NN_<voz>.wav (misma frecuencia).
Sirve para pedir pocas tomas largas a la voz (una por personaje para varios videos) en vez de muchas cortas.
"""
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile

sys.path.insert(0, str(Path(__file__).resolve().parent))
from align_words import alinear  # noqa: E402
from explica_seg import JURADO3, RAW, TOKEN, repartir  # noqa: E402


def main():
    if len(sys.argv) < 4:
        raise SystemExit(__doc__)
    src, voz, *nums = sys.argv[1:]
    textos = []
    for n in nums:
        nombre = f'jurado3_{int(n):02d}_{voz}.wav'
        lineas = [e[3] for e in JURADO3[f'cea-jurado3-{int(n):02d}'] if e[1] == nombre]
        if not lineas:
            raise SystemExit(f'{nombre}: no hay réplicas con ese src en JURADO3')
        textos.append((nombre, ' '.join(lineas)))
    completo = ' '.join(t for _, t in textos)
    r = alinear(src, completo)
    inicios = repartir(r)
    if len(inicios) != sum(len(TOKEN.findall(t)) for _, t in textos):
        raise SystemExit(f'{src}: {len(inicios)} palabras alineadas, el texto tiene otra cantidad')
    sr, x = wavfile.read(src)
    cortes, i = [0.0], 0
    for nombre, t in textos[:-1]:
        i += len(TOKEN.findall(t))
        tb = inicios[i]
        # entre dos videos hay la pausa más larga de la zona (≈ 1 s); se busca algo después también, por si el DTW
        # adelantó unas palabras (pasa con comas seguidas de pausas largas)
        prev = [(a, b) for a, b in r['pausas'] if tb - 1.2 <= b <= tb + 1.8]
        if not prev:
            raise SystemExit(f'{src}: no hay pausa antes de «{TOKEN.findall(textos[len(cortes)][1])[0]}» ({tb:.2f} s)')
        a, b = max(prev, key=lambda p: (p[1] - p[0], p[1]))       # la pausa más larga justo antes del video siguiente
        cortes.append((a + b) / 2)
        print(f'  corte {len(cortes) - 1}: pausa {a:.2f}–{b:.2f} ({b - a:.2f} s) → {cortes[-1]:.2f} s')
    cortes.append(len(x) / sr)
    for (nombre, t), c0, c1 in zip(textos, cortes, cortes[1:]):
        seg = x[int(c0 * sr):int(c1 * sr)]
        wavfile.write(RAW / nombre, sr, seg.astype(np.int16) if seg.dtype != np.int16 else seg)
        print(f'{nombre}: {c0:6.2f}–{c1:6.2f} s ({c1 - c0:5.2f} s) · «{t[:46]}…»')


if __name__ == '__main__':
    main()
