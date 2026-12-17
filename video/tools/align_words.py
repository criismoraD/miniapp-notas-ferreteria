#!/usr/bin/env python3
"""Alinea las palabras de una locución TTS con el audio, sin reconocimiento de voz (≈ ±0.1 s).

    python tools/align_words.py assets/audio/raw/clip.wav "Texto exacto de la locución."

Detecta el tramo con voz, las pausas y los núcleos silábicos (picos de energía entre 300 y 3000 Hz),
cuenta las sílabas del texto (reglas del español: diptongos, hiatos, «qu»/«gu») y las empareja con los
núcleos mediante DTW: las pausas largas deben coincidir con la puntuación (, . ? ! :) y las sílabas que
se funden entre palabras (sinalefa: «de‿una») cuestan poco.
Imprime el inicio de cada palabra en tiempo del archivo original: sirve para las «marks» de
tools/audio_prep.py, que después las lleva al tiempo final del video.
"""
import re
import sys
import unicodedata

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, find_peaks, sosfiltfilt

HOP = 0.01
FUERTES = set("aeoáéóíú")          # una débil acentuada (í, ú) forma hiato
VOCALES = set("aeiouáéíóúü")


def load(path):
    sr, x = wavfile.read(path)
    if x.dtype == np.int16:
        x = x.astype(np.float32) / 32768.0
    elif x.dtype == np.int32:
        x = x.astype(np.float32) / 2147483648.0
    else:
        x = x.astype(np.float32)
    if x.ndim > 1:
        x = x.mean(axis=1)
    return sr, x


# siglas sin vocales que la voz deletrea («SPSS» → «ese pe ese ese»): sílabas del nombre de cada letra
LETRAS = dict(b=1, c=1, d=1, f=2, g=1, h=2, j=2, k=1, l=2, m=2, n=2, p=1, q=1, r=2, s=2, t=1, v=1, w=3, x=2, z=2)


def silabas(palabra):
    sigla = re.sub(r"[^A-Za-z]", "", palabra)
    if len(sigla) > 1 and sigla.isupper() and not re.search(r"[AEIOU]", sigla):
        return sum(LETRAS.get(ch, 1) for ch in sigla.lower())
    w = re.sub(r"[^a-záéíóúüñ]", "", palabra.lower())
    if not w:
        return 0
    if w == "y":
        return 1
    w = re.sub(r"([qg])u(?=[eiéí])", r"\1", w)
    n, prev = 0, None
    for ch in w:
        if ch in VOCALES:
            if prev is None or (prev in FUERTES and ch in FUERTES):
                n += 1
            prev = ch
        else:
            prev = None
    return max(1, n)


def clave(palabra):
    s = unicodedata.normalize("NFD", palabra.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9ñ]", "", s)


def envolvente(x, sr):
    sos = butter(4, [300, 3000], btype="band", fs=sr, output="sos")
    y = sosfiltfilt(sos, x)
    hop, win = int(sr * HOP), int(sr * 0.03)
    c = np.concatenate([[0.0], np.cumsum(y.astype(np.float64) ** 2)])
    n = 1 + max(0, (len(y) - win) // hop)
    idx = np.arange(n) * hop
    rms = np.sqrt((c[idx + win] - c[idx]) / win + 1e-12)
    db = 20 * np.log10(rms + 1e-9)
    db -= db.max()
    k = np.hanning(7)
    k /= k.sum()
    return np.convolve(db, k, mode="same")


def alinear(path, texto, umbral=-36.0, pausa_min=0.07):
    sr, x = load(path)
    db = envolvente(x, sr)
    voz = db > umbral
    frames = np.flatnonzero(voz)
    if len(frames) == 0:
        raise SystemExit("no se detectó voz")
    v0, v1 = frames[0], frames[-1]
    pausas = []
    i = v0
    while i <= v1:
        if not voz[i]:
            j = i
            while j <= v1 and not voz[j]:
                j += 1
            if (j - i) * HOP >= pausa_min:
                pausas.append((i * HOP, j * HOP))
            i = j
        else:
            i += 1
    picos, _ = find_peaks(db, prominence=3.0, distance=7, height=umbral + 5)
    nuc = picos * HOP
    nuc = nuc[(nuc >= v0 * HOP - 0.01) & (nuc <= v1 * HOP + 0.01)]
    L = len(nuc)

    def silencio_entre(a, b):
        return sum(max(0.0, min(b, pb) - max(a, pa)) for pa, pb in pausas)

    gap = [silencio_entre(nuc[l], nuc[l + 1]) for l in range(L - 1)]

    # sílabas del texto
    tokens = re.findall(r"[¿¡]?[\wáéíóúüñÁÉÍÓÚÜÑ]+[^\s\w]*", texto)
    palabras = [re.sub(r"[^\wáéíóúüñÁÉÍÓÚÜÑ]", "", t) for t in tokens]
    sil = [silabas(p) for p in palabras]
    syl_w, corte, fin_pal, sinalefa = [], [], [], []
    for w, (tok, n) in enumerate(zip(tokens, sil)):
        for q in range(n):
            ultimo = q == n - 1
            syl_w.append(w)
            fin_pal.append(ultimo)
            corte.append(2 if ultimo and re.search(r"[.?!:]$", tok) else 1 if ultimo and re.search(r"[,;]$", tok) else 0)
            sig = palabras[w + 1].lower() if w + 1 < len(palabras) else ""
            sinalefa.append(ultimo and not corte[-1] and palabras[w][-1:].lower() in "aeiouáéíóúy"
                            and sig[:1] in "aeiouáéíóúhy")
    K = len(syl_w)

    # DTW sílabas ↔ núcleos: las pausas largas deben caer en la puntuación
    def frontera(k, l):
        if k == 0 or l == 0:
            return 0.0
        g = gap[l - 1]
        b = corte[k - 1]
        if g >= 0.15:
            if b:
                return -2.0
            return 0.5 if fin_pal[k - 1] else 1.5
        return 0.9 if b == 2 else 0.4 if b == 1 else 0.0

    INF = 1e18
    D = np.full((K + 1, L + 1), INF)
    B = np.zeros((K + 1, L + 1), dtype=np.int8)
    D[0, 0] = 0.0
    for k in range(K + 1):
        for l in range(L + 1):
            d = D[k, l]
            if d >= INF:
                continue
            if k < K and l < L:
                c = d + frontera(k, l)
                if c < D[k + 1, l + 1]:
                    D[k + 1, l + 1], B[k + 1, l + 1] = c, 1
            if l < L:
                c = d + 1.0
                if c < D[k, l + 1]:
                    D[k, l + 1], B[k, l + 1] = c, 2
            if k < K:
                c = d + (0.25 if k > 0 and sinalefa[k - 1] else 0.9)
                if c < D[k + 1, l]:
                    D[k + 1, l], B[k + 1, l] = c, 3
    asign = [None] * K
    k, l = K, L
    while k > 0 or l > 0:
        mv = B[k, l]
        if mv == 1:
            asign[k - 1] = l - 1
            k, l = k - 1, l - 1
        elif mv == 2:
            l -= 1
        else:
            k -= 1
    # sílabas fusionadas: toman el núcleo anterior
    ult = 0
    for q in range(K):
        if asign[q] is None:
            asign[q] = ult
        ult = asign[q]

    inicios = []
    primera = 0
    for w, n in enumerate(sil):
        lq = asign[primera]
        if w == 0:
            t = v0 * HOP
        else:
            t = nuc[lq] - 0.09
            prev = [pb for pa, pb in pausas if pb <= nuc[lq] + 0.005 and (lq == 0 or pa >= nuc[lq - 1] - 0.005)]
            if prev:
                t = max(t, prev[-1])
            if asign[primera - 1] == lq:            # sinalefa: misma sílaba que la palabra anterior
                t = nuc[lq] - 0.03
        inicios.append(round(float(t), 3))
        primera += n
    return dict(palabras=palabras, sil=sil, inicios=inicios, voz=(v0 * HOP, v1 * HOP), dur=len(x) / sr,
                pausas=pausas, nucleos=L)


def main():
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    r = alinear(sys.argv[1], sys.argv[2])
    print(f"{sys.argv[1]}: {r['dur']:.2f} s · voz {r['voz'][0]:.2f}–{r['voz'][1]:.2f} s · "
          f"{sum(r['sil'])} sílabas / {r['nucleos']} núcleos · pausas: "
          + ", ".join(f"{a:.2f}–{b:.2f}" for a, b in r["pausas"]))
    vistos = {}
    marcas = []
    for p, t in zip(r["palabras"], r["inicios"]):
        k = clave(p)
        vistos[k] = vistos.get(k, 0) + 1
        k = k if vistos[k] == 1 else f"{k}_{vistos[k]}"
        marcas.append(f'"{k}": {t:.2f}')
    print("  " + ", ".join(marcas))


if __name__ == "__main__":
    main()
