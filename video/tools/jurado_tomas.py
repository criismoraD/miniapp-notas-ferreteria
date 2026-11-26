#!/usr/bin/env python3
"""Serie «EL JURADO PREGUNTA» (GROUP CEA): separa las tomas TTS grabadas de a dos videos.

    python tools/jurado_tomas.py [carpeta]        (por defecto build/tts)

Cada toma `jurado_par_AA-BB.wav` tiene la locución completa del video AA y, tras una pausa, la del video BB
(textos en tools/explica_seg.py → JURADO). Se alinean todas las palabras de la toma (align_words.alinear), se
busca el silencio entre la última palabra de AA y la primera de BB y se corta en su centro:
assets/audio/raw/jurado_AA.wav y jurado_BB.wav (mismo formato que la toma, sin recodificar).
Después: python tools/explica_seg.py cea-jurado-01 … (alinea cada video por separado).
"""
import re
import sys
from pathlib import Path

from scipy.io import wavfile

sys.path.insert(0, str(Path(__file__).resolve().parent))
from align_words import alinear  # noqa: E402
from explica_seg import EXPLICA, RAW, TOKEN  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent


def texto(n):
    return ' '.join(s[1] for s in EXPLICA[f'cea-jurado-{n:02d}'][1])


def separar(path, a, b):
    ta, tb = texto(a), texto(b)
    r = alinear(str(path), f'{ta} {tb}')
    na = len(TOKEN.findall(ta))
    if len(r['palabras']) != na + len(TOKEN.findall(tb)):
        raise SystemExit(f'{path.name}: {len(r["palabras"])} palabras alineadas')
    t_ult_a, t_pri_b = r['inicios'][na - 1], r['inicios'][na]
    cands = [(pa, pb) for pa, pb in r['pausas'] if pa >= t_ult_a and pb <= t_pri_b + 0.06]
    if not cands:
        raise SystemExit(f'{path.name}: no hay silencio entre los videos {a} y {b}')
    pa, pb = max(cands, key=lambda p: p[1] - p[0])
    corte = (pa + pb) / 2
    sr, x = wavfile.read(path)
    i = int(round(corte * sr))
    RAW.mkdir(parents=True, exist_ok=True)
    wavfile.write(RAW / f'jurado_{a:02d}.wav', sr, x[:i])
    wavfile.write(RAW / f'jurado_{b:02d}.wav', sr, x[i:])
    print(f'{path.name}: {len(x) / sr:.2f} s · silencio {pa:.2f}–{pb:.2f} → corte {corte:.2f} s · '
          f'video {a}: {i / sr:.2f} s · video {b}: {(len(x) - i) / sr:.2f} s')


if __name__ == '__main__':
    carpeta = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'build' / 'tts'
    for f in sorted(carpeta.glob('jurado_par_*.wav')):
        a, b = map(int, re.match(r'jurado_par_(\d+)-(\d+)\.wav$', f.name).groups())
        separar(f, a, b)
