#!/usr/bin/env python3
"""Prepara la locución del anuncio.

1. Acelera levemente la narración (rubberband, sin cambiar el tono).
2. La corta por frases (en los silencios) y acorta las pausas internas largas.
3. Arma la línea de tiempo del video, alineando cada frase a la grilla musical.
4. Exporta:
   - build/voice.wav        pista de voz mono 48 kHz ya ubicada en el tiempo
   - build/timeline.json    segmentos, marcas (palabras clave) y envolventes
                            de volumen a 100 Hz (lip-sync y ondas de audio)

Las marcas se expresan en segundos del audio *original* generado por TTS;
el script las traslada automáticamente al tiempo final del video.
"""
import json
import os
import subprocess

import imageio_ffmpeg
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, resample_poly, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
RAW = os.path.join(ROOT, "assets", "audio", "raw")
BUILD = os.path.join(ROOT, "build")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

SR = 48000
NARR_TEMPO = 1.04      # narración un 4 % más ágil (formato de anuncio de 30 s)
BPM = 120.0
BEAT = 60.0 / BPM
GRID = BEAT / 2        # corcheas: 0.25 s
ENV_RATE = 100         # envolventes a 100 Hz
MAX_INNER_PAUSE = 0.22  # pausas internas (comas) más largas que esto se acortan
OUTRO_TAIL = 1.55      # cola final tras la última frase (cierre musical)

# --------------------------------------------------------------------------
# Guion. raw = tiempos aproximados en el audio original; los cortes se ajustan
# solos al silencio más cercano. Las marcas sirven para sincronizar animaciones.
# --------------------------------------------------------------------------
SEGMENTS = [
    dict(id="dj_cuentas", src="donjose_cuentas.wav", speaker="donjose",
         text="¡Uy, otra vez no me cuadran las cuentas!",
         cut=(0.0, 3.68),
         marks={"uy": 0.30, "otra": 0.97, "cuadran": 2.15, "cuentas": 2.86}),
    dict(id="n_marca", src="narracion.wav", speaker="narradora",
         text="Con Manos a la Obra, tu ferretería cabe en tu celular.",
         cut=(2.95, 6.87),
         marks={"marca": 3.45, "marca_fin": 4.42, "ferreteria": 4.64, "celular": 6.10}),
    dict(id="n_hablando", src="narracion.wav", speaker="narradora",
         text="Registra tus ventas solo hablando.",
         cut=(6.87, 9.16),
         marks={"registra": 7.03, "solo": 8.09, "hablando": 8.44}),
    dict(id="dj_pedido", src="donjose_pedido.wav", speaker="donjose",
         text="Tres martillos de uña y dos cajas de clavos.",
         cut=(0.0, 3.64),
         marks={"tres": 0.28, "martillos": 0.82, "una_fin": 1.71, "dos": 1.89,
                "cajas": 2.10, "clavos": 2.55}),
    dict(id="n_listo", src="narracion.wav", speaker="narradora",
         text="¡Y listo, el total al instante!",
         cut=(9.16, 11.88),
         marks={"listo": 9.50, "total": 10.15, "instante": 10.95}),
    dict(id="n_foto", src="narracion.wav", speaker="narradora",
         text="Tómale foto a tu lista escrita a mano, y la inteligencia artificial la lee por ti.",
         cut=(11.88, 16.89),
         marks={"foto": 12.49, "lista": 13.03, "mano": 13.85, "ia": 14.59,
                "artificial": 15.30, "lee": 15.86}),
    dict(id="n_cobra", src="narracion.wav", speaker="narradora",
         text="Cobra con Yape, Plin o efectivo, y revisa cuánto vendiste hoy.",
         cut=(16.89, 22.11),
         marks={"cobra": 17.21, "yape": 17.86, "plin": 18.49, "efectivo": 19.20,
                "revisa": 20.08, "cuanto": 20.76, "hoy": 21.62}),
    dict(id="n_cierre", src="narracion.wav", speaker="narradora",
         text="Manos a la Obra: vende más, anota menos.",
         cut=(22.11, 25.93),
         marks={"marca": 22.43, "vende": 23.75, "anota": 24.79}),
    dict(id="n_whatsapp", src="narracion.wav", speaker="narradora",
         text="¡Escríbenos por WhatsApp!",
         cut=(25.93, 27.56),
         marks={"escribenos": 26.17, "whatsapp": 26.75}),
]

# Separación mínima (s) antes de cada frase y alineación a la grilla.
SCHEDULE = {
    "dj_cuentas": dict(at=0.30),
    "n_marca": dict(gap=0.30, grid=BEAT),     # el "drop" musical cae en un tiempo fuerte
    "n_hablando": dict(gap=0.28, grid=GRID),
    "dj_pedido": dict(gap=0.22, grid=GRID),
    "n_listo": dict(gap=0.20, grid=GRID),
    "n_foto": dict(gap=0.32, grid=GRID),
    "n_cobra": dict(gap=0.32, grid=GRID),
    "n_cierre": dict(gap=0.36, grid=GRID),
    "n_whatsapp": dict(gap=0.18, grid=GRID),
}


# ------------------------------- utilidades -------------------------------
def load_wav(path):
    sr, x = wavfile.read(path)
    if x.dtype == np.int16:
        x = x.astype(np.float32) / 32768.0
    elif x.dtype == np.int32:
        x = x.astype(np.float32) / 2147483648.0
    else:
        x = x.astype(np.float32)
    if x.ndim > 1:
        x = x.mean(axis=1)
    if sr != SR:
        g = np.gcd(sr, SR)
        x = resample_poly(x, SR // g, sr // g).astype(np.float32)
    return x


def stretch(src, dst, tempo):
    subprocess.run([
        FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-i", src,
        "-af", f"rubberband=tempo={tempo}:pitchq=quality:transients=mixed",
        "-ar", str(SR), "-ac", "1", dst], check=True)


def rms_frames(x, win=0.01):
    n = int(SR * win)
    m = len(x) // n
    fr = x[: m * n].reshape(m, n)
    return np.sqrt((fr ** 2).mean(axis=1) + 1e-12)


def find_silences(x, thr_db=-42.0, min_len=0.07):
    env = rms_frames(x)
    db = 20 * np.log10(env / (env.max() + 1e-9))
    quiet = db < thr_db
    out, i, n = [], 0, len(quiet)
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            if (j - i) * 0.01 >= min_len:
                out.append((i * 0.01, j * 0.01))
            i = j
        else:
            i += 1
    return out


def speech_bounds(x, a, b):
    """Primer y último instante con voz dentro de [a, b]."""
    seg = x[int(a * SR): int(b * SR)]
    env = rms_frames(seg)
    db = 20 * np.log10(env / (np.abs(x).max() + 1e-9) + 1e-9)
    idx = np.where(db > -40.0)[0]
    if len(idx) == 0:
        return a, b
    return a + idx[0] * 0.01, a + (idx[-1] + 1) * 0.01


def snap_cut(silences, t, total):
    """Devuelve el silencio más cercano al corte aproximado t."""
    if t <= 0.0:
        return (0.0, 0.0)
    if t >= total - 0.02:
        return (total, total)
    best = min(silences, key=lambda s: 0 if s[0] <= t <= s[1] else min(abs(s[0] - t), abs(s[1] - t)))
    return best


class TimeMap:
    """Mapa lineal por tramos: tiempo del audio fuente -> tiempo de salida."""

    def __init__(self):
        self.pts = []

    def add(self, src, out):
        self.pts.append((src, out))

    def __call__(self, t):
        p = self.pts
        if t <= p[0][0]:
            return p[0][1] + (t - p[0][0])
        for (s0, o0), (s1, o1) in zip(p, p[1:]):
            if s0 <= t <= s1:
                if s1 - s0 < 1e-9:
                    return o1
                return o0 + (t - s0) * (o1 - o0) / (s1 - s0)
        return p[-1][1] + (t - p[-1][0])


def compress_pauses(x, t0, t1, fade=0.012):
    """Extrae x[t0:t1] acortando pausas internas largas. Devuelve audio y TimeMap
    (tiempo fuente absoluto -> tiempo relativo al inicio del recorte)."""
    seg = x[int(t0 * SR): int(t1 * SR)].copy()
    sil = [s for s in find_silences(seg, thr_db=-40.0, min_len=0.12)
           if s[0] > 0.05 and s[1] < (len(seg) / SR) - 0.05]
    tm = TimeMap()
    pieces, cursor, out_t = [], 0.0, 0.0
    tm.add(t0, 0.0)
    for a, b in sil:
        if b - a <= MAX_INNER_PAUSE:
            continue
        keep = MAX_INNER_PAUSE
        cut_a = a + keep / 2
        cut_b = b - keep / 2
        piece = seg[int(cursor * SR): int(cut_a * SR)]
        pieces.append(piece)
        out_t += len(piece) / SR
        tm.add(t0 + cut_a, out_t)
        tm.add(t0 + cut_b, out_t)
        cursor = cut_b
    pieces.append(seg[int(cursor * SR):])
    out_t += len(pieces[-1]) / SR
    tm.add(t1, out_t)
    # Unión con fundidos cortos para evitar clics
    nf = int(fade * SR)
    res = pieces[0]
    for p in pieces[1:]:
        if len(res) > nf and len(p) > nf:
            ramp = np.linspace(0, 1, nf, dtype=np.float32)
            res[-nf:] *= 1 - ramp
            p = p.copy()
            p[:nf] *= ramp
        res = np.concatenate([res, p])
    return res, tm


def fade_edges(x, fin=0.008, fout=0.03):
    x = x.copy()
    a, b = int(fin * SR), int(fout * SR)
    if len(x) > a + b:
        x[:a] *= np.linspace(0, 1, a, dtype=np.float32)
        x[-b:] *= np.linspace(1, 0, b, dtype=np.float32) ** 1.5
    return x


def normalize_speech(x, target_db=-19.0):
    env = rms_frames(x)
    active = env[20 * np.log10(env + 1e-9) > -45]
    if len(active) == 0:
        return x
    rms = np.sqrt((active ** 2).mean())
    g = 10 ** (target_db / 20) / (rms + 1e-9)
    y = x * g
    peak = np.abs(y).max()
    if peak > 0.89:
        y *= 0.89 / peak
    return y.astype(np.float32)


def ceil_grid(t, g):
    return np.ceil(t / g - 1e-6) * g


# ---------------------------------- main ----------------------------------
def main():
    os.makedirs(BUILD, exist_ok=True)
    hp = butter(2, 75, btype="highpass", fs=SR, output="sos")

    narr_fast = os.path.join(BUILD, "narracion_tempo.wav")
    stretch(os.path.join(RAW, "narracion.wav"), narr_fast, NARR_TEMPO)
    sources = {
        "narracion.wav": (load_wav(narr_fast), 1.0 / NARR_TEMPO),
        "donjose_cuentas.wav": (load_wav(os.path.join(RAW, "donjose_cuentas.wav")), 1.0),
        "donjose_pedido.wav": (load_wav(os.path.join(RAW, "donjose_pedido.wav")), 1.0),
    }
    sil_cache = {k: find_silences(v[0], min_len=0.06) for k, v in sources.items()}

    placed = []
    prev_end = 0.0
    for seg in SEGMENTS:
        x, k = sources[seg["src"]]
        total = len(x) / SR
        sils = sil_cache[seg["src"]]
        ca, cb = seg["cut"][0] * k, seg["cut"][1] * k
        sa = snap_cut(sils, ca, total)
        sb = snap_cut(sils, cb, total)
        win_a, win_b = sa[1] if ca > 0 else 0.0, sb[0] if cb < total - 0.02 else total
        s0, s1 = speech_bounds(x, win_a, win_b)
        pre, post = 0.04, 0.08
        t0, t1 = max(0.0, s0 - pre), min(total, s1 + post)
        audio, tm = compress_pauses(x, t0, t1)
        audio = sosfilt(hp, audio).astype(np.float32)
        audio = normalize_speech(fade_edges(audio))

        sch = SCHEDULE[seg["id"]]
        if "at" in sch:
            speech_start = sch["at"]
        else:
            speech_start = ceil_grid(prev_end + sch["gap"], sch["grid"])
        start = speech_start - (s0 - t0)
        dur = len(audio) / SR
        speech_end = start + tm(s1)
        marks = {name: round(start + tm(v * k), 3) for name, v in seg["marks"].items()}
        placed.append(dict(id=seg["id"], speaker=seg["speaker"], text=seg["text"],
                           start=round(start, 3), end=round(start + dur, 3),
                           speechStart=round(speech_start, 3), speechEnd=round(speech_end, 3),
                           marks=marks, audio=audio))
        prev_end = speech_end

    total = float(np.ceil((prev_end + OUTRO_TAIL) * 30) / 30)
    n = int(total * SR)
    voice = np.zeros(n, dtype=np.float32)
    tracks = {"donjose": np.zeros(n, dtype=np.float32), "narradora": np.zeros(n, dtype=np.float32)}
    for p in placed:
        i0 = int(round(p["start"] * SR))
        a = p["audio"][: max(0, n - i0)]
        voice[i0: i0 + len(a)] += a
        tracks[p["speaker"]][i0: i0 + len(a)] += a
    wavfile.write(os.path.join(BUILD, "voice.wav"), SR, voice)

    def env_db(sig):
        hop = SR // ENV_RATE
        m = len(sig) // hop
        e = np.sqrt((sig[: m * hop].reshape(m, hop) ** 2).mean(axis=1) + 1e-12)
        db = 20 * np.log10(e + 1e-9)
        # 0 = silencio (-50 dB), 1 = voz fuerte (-12 dB)
        v = np.clip((db + 50) / 38, 0, 1)
        return [round(float(z), 3) for z in v]

    timeline = dict(
        fps=30, width=1080, height=1920, duration=total, bpm=BPM, beat=BEAT,
        envRate=ENV_RATE,
        segments=[{k: v for k, v in p.items() if k != "audio"} for p in placed],
        env={name: env_db(sig) for name, sig in tracks.items()},
    )
    with open(os.path.join(BUILD, "timeline.json"), "w", encoding="utf-8") as f:
        json.dump(timeline, f, ensure_ascii=False)

    print(f"Duración total: {total:.2f} s")
    for p in placed:
        print(f"  {p['id']:<11} {p['speechStart']:6.2f} → {p['speechEnd']:6.2f}  "
              f"{p['text'][:52]}")
        print("              " + "  ".join(f"{k}={v:.2f}" for k, v in p["marks"].items()))


if __name__ == "__main__":
    main()
