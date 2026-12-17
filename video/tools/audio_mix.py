"""Música original + efectos de sonido + mezcla final del anuncio.

Todo se sintetiza aquí (sin samples externos) a 48 kHz estéreo:
  * Música a 120 BPM: intro en La menor (problema) → drop en Do mayor (marca),
    groove C–G–Am–F, quiebre antes del cierre y resolución final tras el CTA.
  * Efectos (whoosh, pop, tap, obturador, monedas, escaneo…) leídos de build/cues.json.
  * Ducking de música/efectos bajo la locución, limitador y loudnorm (−14 LUFS).

Uso:  python tools/audio_mix.py      (requiere build/voice.wav, timeline.json, cues.json)
"""
import json
import re
import os
import subprocess
import sys

import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
VIDEO = os.path.dirname(HERE)
PROJECT = 'anuncio'
for _i, _a in enumerate(sys.argv[1:]):
    if _a == '--project' and _i + 2 <= len(sys.argv[1:]):
        PROJECT = sys.argv[1:][_i + 1]
BUILD = os.path.join(VIDEO, 'build', PROJECT)
rng = np.random.default_rng(1234)


# ----------------------------------------------------------------- utilidades
def ffmpeg_exe():
    if os.environ.get('FFMPEG'):
        return os.environ['FFMPEG']
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def tvec(dur):
    return np.arange(int(dur * SR)) / SR


def pan_gains(p):
    a = (p + 1) * np.pi / 4
    return np.cos(a), np.sin(a)


class Bus:
    def __init__(self, n):
        self.x = np.zeros((n, 2), dtype=np.float64)

    def add(self, sig, t, gain=1.0, pan=0.0):
        i = int(round(t * SR))
        if sig.ndim == 1:
            gl, gr = pan_gains(pan)
            st = np.stack([sig * gl, sig * gr], axis=1)
        else:
            st = sig
        if i < 0:
            st = st[-i:]
            i = 0
        n = min(len(st), len(self.x) - i)
        if n > 0:
            self.x[i:i + n] += st[:n] * gain


def sos_filter(x, kind, f, order=2):
    sos = signal.butter(order, f, btype=kind, fs=SR, output='sos')
    return signal.sosfilt(sos, x, axis=0)


def noise(n):
    return rng.standard_normal(n)


def exp_env(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def adsr(n, a=0.005, d=0.1, s=0.7, r=0.1):
    e = np.ones(n) * s
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na = max(1, min(na, n)); e[:na] = np.linspace(0, 1, na)
    nd2 = max(0, min(nd, n - na)); e[na:na + nd2] = np.linspace(1, s, nd2) if nd2 else e[na:na + nd2]
    if nr > 0 and n > nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def saw_blep(freq, n, phase0=0.0):
    dt = np.full(n, freq / SR)
    ph = (phase0 + np.cumsum(dt)) % 1.0
    y = 2 * ph - 1
    m = ph < dt
    x = ph[m] / dt[m]
    y[m] -= x + x - x * x - 1
    m = ph > 1 - dt
    x = (ph[m] - 1) / dt[m]
    y[m] -= x * x + x + x + 1
    return y


# ------------------------------------------------------------- instrumentos
def kick(gain=1.0):
    t = tvec(0.42)
    f = 46 + 110 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.16)
    click = sos_filter(noise(len(t)), 'highpass', 1800) * np.exp(-t / 0.004) * 0.35
    return np.tanh((body + click) * 1.6) * 0.9 * gain


def clap():
    t = tvec(0.35)
    n = noise(len(t))
    e = np.zeros(len(t))
    for k, d in enumerate([0.0, 0.011, 0.022]):
        i = int(d * SR)
        e[i:] += np.exp(-(t[: len(t) - i]) / 0.006) * (0.8 if k < 2 else 1)
    e += np.exp(-t / 0.09) * 0.55 * (t > 0.022)
    y = sos_filter(n, 'bandpass', [900, 4200]) * e
    return y * 0.55


def hat(open_=False):
    t = tvec(0.25 if open_ else 0.06)
    y = sos_filter(noise(len(t)), 'highpass', 7000) * np.exp(-t / (0.07 if open_ else 0.014))
    return y * (0.26 if open_ else 0.2)


def shaker():
    t = tvec(0.07)
    e = np.minimum(t / 0.012, 1) * np.exp(-t / 0.02)
    return sos_filter(noise(len(t)), 'bandpass', [4500, 11000]) * e * 0.12


def snare():
    t = tvec(0.25)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05) * 0.5
    nz = sos_filter(noise(len(t)), 'bandpass', [1500, 8000]) * np.exp(-t / 0.08)
    return (tone + nz) * 0.45


def crash(dur=2.2):
    t = tvec(dur)
    y = sos_filter(noise(len(t)), 'highpass', 4500) * np.exp(-t / 0.65)
    y += sos_filter(noise(len(t)), 'bandpass', [3000, 6000]) * np.exp(-t / 0.3) * 0.5
    return y * 0.22


def woodblock(f=1100):
    t = tvec(0.09)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.7 * t)) * np.exp(-t / 0.018) * 0.35


def bass_note(n, dur, bright=1.0):
    f = midi(n)
    k = int(dur * SR)
    y = saw_blep(f, k) * 0.6 + np.sin(2 * np.pi * f * np.arange(k) / SR) * 0.7
    dark = sos_filter(y, 'lowpass', 260)
    br = sos_filter(y, 'lowpass', 1400 * bright)
    fe = np.exp(-np.arange(k) / (0.07 * SR))
    out = dark * (1 - fe) + br * fe
    return out * adsr(k, 0.004, 0.12, 0.75, 0.04) * 0.5


def pad_chord(notes, dur, cutoff=1800):
    k = int(dur * SR)
    y = np.zeros(k)
    for n in notes:
        for det in (-0.09, 0.0, 0.1):
            y += saw_blep(midi(n + det), k, rng.random())
    y = sos_filter(y, 'lowpass', cutoff) / (len(notes) * 3)
    return y * adsr(k, 0.08, 0.3, 0.8, 0.25) * 0.55


def pluck(n, dur=0.45, bright=1.0):
    f = midi(n)
    t = tvec(dur)
    y = np.zeros(len(t))
    for h in range(1, 12):
        if f * h > 16000:
            break
        y += np.sin(2 * np.pi * f * h * t) * (1 / h ** 1.25) * np.exp(-t * (4 + 3.2 * h / bright))
    y *= np.minimum(t / 0.002, 1)
    return y * 0.32


def marimba(n, dur=0.6):
    f = midi(n)
    t = tvec(dur)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 7)
    y += 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 26)
    y += 0.12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 60)
    y *= np.minimum(t / 0.0015, 1)
    return y * 0.3


def pizz(n, dur=0.3):
    f = midi(n)
    t = tvec(dur)
    y = np.zeros(len(t))
    for h in range(1, 9):
        y += np.sin(2 * np.pi * f * h * t * (1 + 0.0007 * h)) * (0.9 / h ** 1.1) * np.exp(-t * (9 + 4 * h))
    y *= np.minimum(t / 0.003, 1)
    return sos_filter(y, 'lowpass', 3500) * 0.42


def bell(n, dur=1.6, idx=2.2, ratio=3.5, decay=2.6):
    f = midi(n)
    t = tvec(dur)
    I = idx * np.exp(-t * 4)
    y = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * ratio * t)) * np.exp(-t * decay)
    y += 0.25 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * decay * 1.8)
    return y * np.minimum(t / 0.002, 1) * 0.3


# ------------------------------------------------------------------- música
CHORDS = {
    'C': ([60, 64, 67], 36), 'G': ([59, 62, 67], 43), 'Am': ([57, 60, 64], 45),
    'F': ([57, 60, 65], 41), 'E7': ([56, 59, 62, 64], 40), 'Dm': ([57, 62, 65], 38),
}


def closing_chords(close, final, step=1.0, cycle=('F', 'G', 'Am', 'F')):
    """Acordes del cierre: ciclo F–G–Am–F de 1 s y dominante (G) hasta la resolución."""
    out, t, i = [], close, 0
    while t < final - 1.5 - 1e-6:
        out.append((cycle[i % len(cycle)], t, min(t + step, final - 1.5)))
        t += step
        i += 1
    out.append(('G', t, final))
    return out


def build_music(dur, marks):
    n = int(dur * SR) + SR
    drums, bass, harm, lead, fx = Bus(n), Bus(n), Bus(n), Bus(n), Bus(n)
    B = 0.5  # negra a 120 BPM
    S = B / 4  # semicorchea

    drop = marks['drop']        # 4.0
    close = marks['logo6'] - 0.02  # ~25.0: cierre
    brk = close - 1.0           # quiebre (compás de 2/4)
    final = dur - 1.4           # resolución tras el CTA con el número
    closing = closing_chords(close, final)

    # ---- Intro (0 → drop): pizzicato en La menor, tic-tac de woodblock
    intro_prog = [('Am', 0, 2), ('Am', 2, 3), ('E7', 3, drop)]
    pat = [0, 2, 1, 2, 0, 2, 1, 3]  # índices de notas del acorde
    for name, a, b in intro_prog:
        notes, root = CHORDS[name]
        t = a
        k = 0
        while t < b - 1e-6:
            nn = notes[pat[k % len(pat)] % len(notes)] + 12
            harm.add(pizz(nn), t, 0.8, pan=0.25 if k % 2 else -0.25)
            if k % 4 == 0:
                bass.add(pizz(root + 12, 0.45), t, 0.9)
            t += B / 2
            k += 1
    for i in range(int(drop / B)):
        fx.add(woodblock(1250 if i % 2 else 900), i * B + B / 2, 0.5, pan=0.3)
    for i in range(int(drop / S)):
        if i % 2:
            drums.add(shaker(), i * S, 0.6, pan=0.35)
    # redoble de caja creciente antes del drop
    t = drop - 1.0
    while t < drop - 1e-6:
        step = S if t < drop - 0.5 else S / 2
        g = 0.25 + 0.75 * (t - (drop - 1.0))
        drums.add(snare(), t, 0.55 * g)
        t += step

    # ---- Progresión principal y cierre
    def prog_at(t):
        if t < brk:
            seq = ['C', 'G', 'Am', 'F']
            return seq[int((t - drop) // 2) % 4]
        if t < close:
            return 'Am'
        for name, a, b in closing:
            if a <= t < b:
                return name
        return 'C'

    # Bloques de acordes (pad + bajo + stabs)
    segs = []
    t = drop
    while t < brk - 1e-6:
        segs.append((prog_at(t), t, t + 2))
        t += 2
    segs.append(('Am', brk, close))
    segs += closing

    for name, a, b in segs:
        notes, root = CHORDS[name]
        in_break = brk <= a < close
        harm.add(pad_chord(notes, b - a + 0.25, 1300 if in_break else 2000), a, 0.55 if in_break else 0.5)
        if in_break:
            continue
        # bajo sincopado
        bpat = [(0, 0), (3, 0), (6, 7), (8, 0), (10, 12), (11, 0), (14, 7)]
        bar_len = b - a
        for st, iv in bpat:
            tt = a + st * S
            if tt >= b - 1e-6:
                continue
            dur_n = S * (2 if st in (0, 8) else 1.4)
            bass.add(bass_note(root + iv, dur_n + 0.05), tt, 0.95)
        # stabs en contratiempo (plucks del acorde)
        for st in (2, 6, 10, 14):
            tt = a + st * S
            if tt >= b - 1e-6:
                continue
            for j, nn in enumerate(notes):
                harm.add(pluck(nn + 12, 0.32, 0.8), tt, 0.33, pan=(-0.35, 0.0, 0.35, 0.2)[j % 4])

    # Arpegios de marimba: sección de la IA y el cierre
    def arps(a, b, gain=0.42):
        t = a
        k = 0
        while t < b - 1e-6:
            notes, _ = CHORDS[prog_at(t)]
            seq = [notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[1] + 24]
            lead.add(marimba(seq[k % 4]), t, gain, pan=0.45 if k % 2 else -0.45)
            t += S
            k += 1
    arps(marks['tr34'] + 0.25, marks['tr45'] - 0.05, 0.38)
    arps(close, final, 0.36)
    # gancho melódico breve en el drop (antes de que entre la voz)
    hook = [(0.0, 76, 0.25), (0.25, 79, 0.25), (0.5, 84, 0.5)]
    for dt, nn, d in hook:
        lead.add(bell(nn, 1.2, 1.6), drop + dt, 0.45)

    # Batería del groove
    def groove(a, b, full=True):
        t0 = a
        i = 0
        while t0 + i * S < b - 1e-6:
            tt = t0 + i * S
            st = i % 16
            if st % 4 == 0:
                drums.add(kick(), tt, 1.0)
            if st in (4, 12):
                drums.add(clap(), tt, 0.85)
            if st in (2, 6, 10, 14):
                drums.add(hat(True), tt, 0.75, pan=0.2)
            elif full:
                drums.add(hat(False), tt, 0.5, pan=-0.2)
            drums.add(shaker(), tt + (0.012 if i % 2 else 0), 0.45 if i % 2 else 0.25, pan=0.4)
            i += 1
    groove(drop, brk)
    groove(close, final)
    # rellenos de caja antes de cada transición de escena
    for tr in (marks['tr23'], marks['tr34'], marks['tr45']):
        tt = tr - 0.25
        for k in range(4):
            drums.add(snare(), tt + k * S / 2 * 2, 0.35 + 0.12 * k)
    # quiebre: redoble suave
    tt = brk + 0.5
    while tt < close - 1e-6:
        drums.add(snare(), tt, 0.25 + 0.5 * (tt - brk))
        tt += S / 2
    # platillos
    for tc in (drop, close, final):
        drums.add(crash(2.6), tc, 0.9)
    # resolución final: acorde de Do + campanas
    notes, root = CHORDS['C']
    harm.add(pad_chord(notes + [72], dur - final + 0.6, 2200), final, 0.7)
    bass.add(bass_note(root, 1.2, 0.8), final, 1.0)
    bass.add(kick(1.1), final, 1.0)
    for j, nn in enumerate([72, 76, 79, 84]):
        lead.add(bell(nn, 2.2, 1.8), final + j * 0.06, 0.4, pan=(-0.3, -0.1, 0.1, 0.3)[j])

    # Sidechain (bombeo) en bajo y armonía
    tt = np.arange(n) / SR
    beat_times = []
    for a, b in ((drop, brk), (close, final)):
        beat_times += list(np.arange(a, b - 1e-6, B))
    pump = np.ones(n)
    for bt in beat_times:
        i = int(bt * SR)
        k = int(0.35 * SR)
        seg = 1 - 0.55 * np.exp(-np.arange(min(k, n - i)) / (0.07 * SR))
        pump[i:i + len(seg)] = np.minimum(pump[i:i + len(seg)], seg)
    bass.x *= pump[:, None]
    harm.x *= pump[:, None] ** 0.8

    mix = drums.x * 0.9 + bass.x * 0.95 + harm.x * 0.85 + lead.x * 0.8 + fx.x * 0.8
    # reverb corta
    mix = mix + reverb(mix, 1.2, 0.16)
    # fundido de salida final
    fade_n = int(1.2 * SR)
    end_i = int(dur * SR)
    mix[end_i - fade_n:end_i] *= np.linspace(1, 0, fade_n)[:, None] ** 1.5
    mix[end_i:] = 0
    return mix[: int(dur * SR)]


def reverb(x, decay=1.4, wet=0.2):
    k = int(decay * SR)
    t = np.arange(k) / SR
    ir_l = noise(k) * np.exp(-t * 6.9 / decay)
    ir_r = noise(k) * np.exp(-t * 6.9 / decay)
    ir_l = sos_filter(ir_l, 'lowpass', 6000)
    ir_r = sos_filter(ir_r, 'lowpass', 6000)
    ir_l /= np.sqrt(np.sum(ir_l ** 2))
    ir_r /= np.sqrt(np.sum(ir_r ** 2))
    pre = int(0.012 * SR)
    yl = signal.fftconvolve(x[:, 0], ir_l)[: len(x)]
    yr = signal.fftconvolve(x[:, 1], ir_r)[: len(x)]
    y = np.zeros_like(x)
    y[pre:, 0] = yl[:-pre]
    y[pre:, 1] = yr[:-pre]
    return y * wet


def build_music_tutorial(dur, marks):
    """Música del tutorial: amable y ligera (C–Am–F–G), más suave que el anuncio."""
    n = int(dur * SR) + SR
    drums, bass, harm, lead = Bus(n), Bus(n), Bus(n), Bus(n)
    B = 0.5
    S = B / 4
    start = marks['step1'] + 0.25     # entra el groove con el paso 1
    close = marks['word']             # aparece "Manos a la Obra" en el cierre
    brk = close - 1.25                # quiebre antes del cierre
    final = max(close + 2.5, dur - 1.35)   # acorde final tras el número de WhatsApp
    closing = closing_chords(close, final, cycle=('F', 'G', 'Am', 'G'))
    prog_main = ['C', 'Am', 'F', 'G']

    # Intro: arpegio de pluck + pad
    for name, a, b in [('C', 0.0, 2.0), ('Am', 2.0, start)]:
        notes, root = CHORDS[name]
        harm.add(pad_chord(notes, b - a + 0.3, 1400), a, 0.42)
        tt, k = a, 0
        while tt < b - 1e-6:
            seq = [notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[1] + 24]
            lead.add(pluck(seq[k % 4], 0.5, 1.2), tt, 0.4, pan=0.35 if k % 2 else -0.35)
            tt += B / 2
            k += 1
    for i in range(int(2.0 / S), int(start / S)):
        drums.add(shaker(), i * S, 0.35 if i % 2 else 0.18, pan=0.35)

    def chord_at(t):
        if t < brk:
            return prog_main[int((t - start) // 2) % 4]
        if t < close:
            return 'G'
        for name, a, b in closing:
            if a <= t < b:
                return name
        return 'C'

    segs = []
    t = start
    while t < brk - 1e-6:
        segs.append((chord_at(t), t, min(t + 2, brk)))
        t += 2
    segs.append(('G', brk, close))
    segs += closing
    for name, a, b in segs:
        notes, root = CHORDS[name]
        in_break = brk <= a < close
        harm.add(pad_chord(notes, b - a + 0.25, 1200 if in_break else 1700), a, 0.4)
        if in_break:
            continue
        # bajo: negras con rebote en contratiempo
        for st, iv in [(0, 0), (6, 0), (8, 7), (14, 12)]:
            tt = a + st * S
            if tt < b - 1e-6:
                bass.add(bass_note(root + iv, S * 2.2, 0.7), tt, 0.8)
        # acordes de pluck en 2 y 4 (estilo "explainer")
        for st in (4, 12):
            tt = a + st * S
            if tt < b - 1e-6:
                for j, nn in enumerate(notes):
                    harm.add(pluck(nn + 12, 0.4, 0.9), tt, 0.3, pan=(-0.3, 0.0, 0.3)[j % 3])
        # marimba: motivo de 8 corcheas
        motif = [0, 2, 1, 2, 3, 2, 1, 2]
        for k2, ix in enumerate(motif):
            tt = a + k2 * B / 2
            if tt >= b - 1e-6:
                break
            seq = [notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[0] + 24]
            lead.add(marimba(seq[ix]), tt, 0.3 if k2 % 2 else 0.38, pan=0.4 if k2 % 2 else -0.4)

    def groove(a, b, full=False):
        i = 0
        while a + i * S < b - 1e-6:
            tt = a + i * S
            st = i % 16
            if st in (0, 8) or (full and st in (4, 12)):
                drums.add(kick(0.85), tt, 0.85)
            if st in (4, 12):
                drums.add(clap(), tt, 0.55 if not full else 0.75)
            if st % 2 == 0:
                drums.add(hat(False), tt, 0.35, pan=-0.2)
            if full and st in (2, 6, 10, 14):
                drums.add(hat(True), tt, 0.45, pan=0.2)
            drums.add(shaker(), tt + (0.012 if i % 2 else 0), 0.35 if i % 2 else 0.2, pan=0.4)
            i += 1
    groove(start, brk)
    groove(close, final, full=True)
    # pequeños rellenos al cambiar de paso (cada ~7 s) y redoble en el quiebre
    for tt0 in (marks['step2'], marks['step3'], marks['step4'], marks['step5']):
        for k in range(3):
            drums.add(snare(), tt0 - 0.19 + k * S / 2 * 1.5, 0.22 + 0.08 * k)
    tt = brk + 0.25
    while tt < close - 1e-6:
        drums.add(snare(), tt, 0.18 + 0.4 * (tt - brk) / (close - brk))
        tt += S / 2
    for tc in (start, close, final):
        drums.add(crash(2.4), tc, 0.6 if tc == start else 0.85)
    # resolución
    notes, root = CHORDS['C']
    harm.add(pad_chord(notes + [72], dur - final + 0.6, 2000), final, 0.6)
    bass.add(bass_note(root, 1.4, 0.7), final, 1.0)
    bass.add(kick(1.0), final, 0.9)
    for j, nn in enumerate([72, 76, 79, 84]):
        lead.add(bell(nn, 2.2, 1.6), final + j * 0.06, 0.36, pan=(-0.3, -0.1, 0.1, 0.3)[j])

    # bombeo suave
    pump = np.ones(n)
    for a, b in ((start, brk), (close, final)):
        for bt in np.arange(a, b - 1e-6, B * 2):
            i = int(bt * SR)
            k = int(0.35 * SR)
            seg = 1 - 0.35 * np.exp(-np.arange(min(k, n - i)) / (0.08 * SR))
            pump[i:i + len(seg)] = np.minimum(pump[i:i + len(seg)], seg)
    bass.x *= pump[:, None]
    harm.x *= pump[:, None] ** 0.8
    mix = drums.x * 0.8 + bass.x * 0.9 + harm.x * 0.85 + lead.x * 0.85
    mix = mix + reverb(mix, 1.3, 0.18)
    fade_n = int(1.3 * SR)
    end_i = int(dur * SR)
    mix[end_i - fade_n:end_i] *= np.linspace(1, 0, fade_n)[:, None] ** 1.5
    mix[end_i:] = 0
    return mix[: int(dur * SR)]


def sfx_step(c):
    """Campanita al cambiar de paso."""
    p = c.get('pitch', 1.0)
    out = np.zeros(int(1.2 * SR))
    for j, (dt, nn) in enumerate([(0.0, 84), (0.07, 91)]):
        b = bell(nn + 12 * np.log2(p), 1.0, 1.3, 2.0, 4.0)
        i = int(dt * SR)
        out[i: i + len(b)] += b[: len(out) - i] * (1.0 if j == 0 else 0.7)
    return out * 0.6


# ------------------------------------------------------------------- efectos
def sweep_noise(dur, f0, f1, q=1.2, env_peak=0.5, gain=1.0):
    n = int(dur * SR)
    x = noise(n)
    out = np.zeros(n)
    blk = 256
    for i in range(0, n, blk):
        p = i / n
        f = f0 * (f1 / f0) ** p
        lo, hi = max(40, f / (1 + 0.5 / q)), min(20000, f * (1 + 0.5 / q))
        sos = signal.butter(2, [lo, hi], btype='bandpass', fs=SR, output='sos')
        seg = x[max(0, i - 2048): i + blk]
        y = signal.sosfilt(sos, seg)
        out[i: i + blk] = y[-len(out[i: i + blk]):]
    t = np.arange(n) / n
    env = np.where(t < env_peak, (t / env_peak) ** 2, ((1 - t) / (1 - env_peak)) ** 1.6)
    return out * env * gain


def sfx_whoosh(c):
    d = c.get('dur', 0.5)
    y = sweep_noise(d, 350, 2600, 0.9, 0.55, 1.4)
    y += sweep_noise(d, 180, 700, 0.8, 0.55, 0.8)
    return y * 0.5


def sfx_swoosh_up(c):
    return sweep_noise(0.55, 250, 4000, 1.0, 0.7, 1.2) * 0.5


def sfx_swipe(c):
    return sweep_noise(0.26, 1200, 5000, 1.1, 0.4, 1.0) * 0.45


def sfx_pop(c, big=False):
    p = c.get('pitch', 1.0)
    t = tvec(0.16 if not big else 0.3)
    f = (520 + 700 * np.exp(-t / 0.018)) * p
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (0.035 if not big else 0.07))
    y += sos_filter(noise(len(t)), 'bandpass', [1500, 6000]) * np.exp(-t / 0.004) * 0.25
    if big:
        y += np.sin(2 * np.pi * 110 * t) * np.exp(-t / 0.08) * 0.6
    return y * 0.5


def sfx_tap(c):
    t = tvec(0.06)
    y = sos_filter(noise(len(t)), 'bandpass', [2000, 7000]) * np.exp(-t / 0.003) * 0.6
    y += np.sin(2 * np.pi * 1700 * t) * np.exp(-t / 0.012) * 0.35
    return y * 0.6


def sfx_boing(c):
    p = c.get('pitch', 1.0)
    t = tvec(0.42)
    f = (300 + 180 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / 0.15) + 140 * np.exp(-t / 0.05)) * p
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.14)
    return y * 0.4


def sfx_scribble(c):
    d = c.get('dur', 0.4)
    n = int(d * SR)
    t = np.arange(n) / SR
    x = sos_filter(noise(n), 'bandpass', [1800, 6500])
    strokes = 0.5 + 0.5 * np.sin(2 * np.pi * (11 + 3 * np.sin(2 * np.pi * 1.7 * t)) * t)
    grain = sos_filter(np.abs(noise(n)), 'lowpass', 60)
    grain /= grain.max() + 1e-9
    e = np.minimum(t / 0.02, 1) * np.minimum((d - t) / 0.04, 1)
    return x * strokes * (0.5 + grain) * e * 0.22


def sfx_riser(c):
    d = c.get('dur', 0.85)
    n = int(d * SR)
    t = np.arange(n) / SR
    y = sweep_noise(d, 300, 9000, 1.4, 0.98, 1.0) * 0.5
    f = 220 * (8 ** (t / d))
    y += np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) ** 2 * 0.18
    return y


def sfx_impact(c):
    t = tvec(1.4)
    boom = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t / 0.08)) / SR) * np.exp(-t / 0.45)
    crack = sos_filter(noise(len(t)), 'bandpass', [400, 5000]) * np.exp(-t / 0.05) * 0.6
    tail = sos_filter(noise(len(t)), 'lowpass', 1800) * np.exp(-t / 0.4) * 0.2
    return np.tanh((boom * 1.2 + crack + tail) * 1.2) * 0.7


def sfx_shimmer(c):
    t = tvec(1.0)
    y = np.zeros(len(t))
    r = np.random.default_rng(int(c['t'] * 1000))
    for k in range(14):
        on = r.random() * 0.45
        f = 2600 + r.random() * 4200
        i = int(on * SR)
        tt = t[: len(t) - i]
        y[i:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.12) * (0.4 + 0.6 * r.random())
    return y * 0.09


def sfx_mic_on(c):
    t = tvec(0.22)
    f = np.where(t < 0.09, 660, 990)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(t / 0.005, 1)
    y *= np.where(t < 0.09, np.exp(-t / 0.05), np.exp(-(t - 0.09) / 0.05))
    return y * 0.3


def sfx_success(c, small=False):
    notes = [76, 84] if small else [72, 76, 79, 84]
    out = np.zeros(int(1.6 * SR))
    for j, nn in enumerate(notes):
        b = bell(nn, 1.2, 1.4, 2.0, 3.5)
        i = int(j * 0.07 * SR)
        out[i: i + len(b)] += b[: len(out) - i]
    return out * 0.7


def sfx_confetti(c):
    t = tvec(0.9)
    pop = sos_filter(noise(len(t)), 'bandpass', [600, 4000]) * np.exp(-t / 0.03) * 0.8
    crackle = np.zeros(len(t))
    r = np.random.default_rng(7)
    for k in range(40):
        i = int((0.03 + r.random() * 0.75) * SR)
        m = int(0.004 * SR)
        crackle[i: i + m] += r.standard_normal(m) * np.exp(-np.arange(m) / (0.001 * SR)) * (0.3 + r.random() * 0.5)
    crackle = sos_filter(crackle, 'highpass', 2500)
    return (pop + crackle * np.exp(-t / 0.5)) * 0.4


def sfx_ticks(c):
    d = c.get('dur', 0.8)
    out = np.zeros(int((d + 0.1) * SR))
    k = 14
    for i in range(k):
        tt = d * (1 - (1 - i / k) ** 1.6)
        click = woodblock(2200 + i * 40)[: int(0.03 * SR)] * 0.5
        j = int(tt * SR)
        out[j: j + len(click)] += click[: len(out) - j]
    return out


def sfx_paper(c):
    t = tvec(0.5)
    x = sos_filter(noise(len(t)), 'bandpass', [1200, 7000])
    am = sos_filter(np.abs(noise(len(t))), 'lowpass', 35)
    am /= am.max() + 1e-9
    e = np.sin(np.pi * np.minimum(t / 0.5, 1))
    return x * am * e * 0.35


def sfx_focus(c):
    out = np.zeros(int(0.3 * SR))
    for k in range(2):
        t = tvec(0.06)
        b = np.sin(2 * np.pi * 1450 * t) * np.minimum(t / 0.003, 1) * np.minimum((0.06 - t) / 0.01, 1)
        i = int(k * 0.11 * SR)
        out[i: i + len(b)] += b
    return out * 0.18


def sfx_shutter(c):
    t = tvec(0.25)
    out = np.zeros(len(t))
    for d, g in ((0.0, 1.0), (0.075, 0.8)):
        i = int(d * SR)
        tt = t[: len(t) - i]
        clk = sos_filter(noise(len(tt)), 'bandpass', [1500, 9000]) * np.exp(-tt / 0.006)
        res = np.sin(2 * np.pi * 2300 * tt) * np.exp(-tt / 0.01) * 0.3
        thump = np.sin(2 * np.pi * 140 * tt) * np.exp(-tt / 0.02) * 0.4
        out[i:] += (clk + res + thump) * g
    return out * 0.6


def sfx_scan(c):
    d = c.get('dur', 0.9)
    t = tvec(d)
    f = 700 + 900 * (t / d)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 24 * t)) * 0.12
    y += sos_filter(noise(len(t)), 'bandpass', [3000, 8000]) * 0.05
    e = np.minimum(t / 0.08, 1) * np.minimum((d - t) / 0.12, 1)
    return y * e


def sfx_typing(c):
    d = c.get('dur', 0.25)
    out = np.zeros(int((d + 0.08) * SR))
    k = 6
    for i in range(k):
        t = tvec(0.03)
        clk = sos_filter(noise(len(t)), 'bandpass', [2500, 8000]) * np.exp(-t / 0.004)
        j = int(i * d / k * SR + rng.random() * 0.01 * SR)
        out[j: j + len(clk)] += clk * (0.6 + 0.4 * rng.random())
    return out * 0.35


def sfx_coins(c):
    t = tvec(0.8)
    out = np.zeros(len(t))
    r = np.random.default_rng(3)
    for k in range(9):
        on = k * 0.05 + r.random() * 0.04
        i = int(on * SR)
        tt = t[: len(t) - i]
        f = 3200 + r.random() * 2600
        ping = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.48 * tt) + 0.3 * np.sin(2 * np.pi * f * 2.13 * tt))
        out[i:] += ping * np.exp(-tt / (0.05 + r.random() * 0.06)) * (0.5 + 0.5 * r.random())
    return out * 0.12


def sfx_blip(c):
    p = c.get('pitch', 1.0)
    t = tvec(0.07)
    return np.sin(2 * np.pi * 880 * p * t) * np.exp(-t / 0.02) * 0.25


def sfx_logo(c):
    out = np.zeros(int(2.2 * SR))
    for j, (dt, nn) in enumerate([(0.0, 79), (0.14, 84), (0.14, 88)]):
        b = bell(nn, 1.8, 1.6, 2.0, 2.2)
        i = int(dt * SR)
        out[i: i + len(b)] += b[: len(out) - i]
    return out * 0.6


def build_music_cea(dur, marks):
    """Música de GROUP CEA: corporativa e inspiradora en Do (C–G–Am–F), con intro en menor
    (la pregunta), quiebre emotivo en «¡Y recuerda!», subida hacia el templo y final con el logo.
    Marcas opcionales: 'warn' (golpe grave y pulso tenso Am–F–E7 en la intro, p. ej. «¡Cuidado!»)
    y 'build' (inicio de la subida; por defecto 4 s después del quiebre)."""
    n = int(dur * SR) + SR
    drums, bass, harm, lead = Bus(n), Bus(n), Bus(n), Bus(n)
    B = 0.5
    S = B / 4
    lift = marks['morph']          # «¡Aquí te explicamos…!»: la música se ilumina
    start = marks['step1']         # entra el groove con el paso 1
    rec = marks['recuerda']        # quiebre
    bld = marks.get('build', rec + 4.0)   # subida (pila tachada → templo)
    end = marks['end']             # cierre de marca
    final = marks['final']         # acorde final
    warn = marks.get('warn')       # opcional: advertencia en la intro

    def arp(name, a, b, gain=0.34, step=B / 2, inst=pluck):
        notes, _ = CHORDS[name]
        seq = [notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[1] + 24]
        tt, k = a, 0
        while tt < b - 1e-6:
            lead.add(inst(seq[k % 4]) if inst is marimba else inst(seq[k % 4], 0.5, 1.1), tt,
                     gain if k % 2 else gain * 1.15, pan=0.35 if k % 2 else -0.35)
            tt += step
            k += 1

    # 1) pregunta: Am → F, pad y campanitas espaciadas (con advertencia: Am → F → E7)
    if warn is not None and 0.5 < warn < lift - 0.5:
        mid2 = warn + (lift - warn) * 0.55
        intro = [('Am', 0.0, warn), ('F', warn, mid2), ('E7', mid2, lift)]
    else:
        mid = min(lift, 2.2)
        intro = [('Am', 0.0, mid), ('F', mid, lift)]
    for name, a, b in intro:
        if b - a < 0.05:
            continue
        notes, _ = CHORDS[name]
        harm.add(pad_chord(notes, b - a + 0.4, 1200), a, 0.45)
        tt = a
        while tt < b - 1e-6:
            lead.add(bell(notes[2] + 12, 1.4, 1.4, 3.5, 3.0), tt, 0.13, pan=-0.25)
            tt += B * 2
    if warn is not None and 0.5 < warn < lift - 0.5:
        drums.add(kick(1.0), warn, 0.9)                       # golpe grave
        bass.add(bass_note(CHORDS['F'][1], 1.6, 0.6), warn, 0.9)
        drums.add(crash(1.6), warn, 0.22)
        tt = warn + B
        while tt < lift - 1e-6:                               # pulso tenso hasta el paso 1
            drums.add(hat(False), tt, 0.2, pan=0.25)
            tt += B / 2
    # 2) respuesta: C → G con arpegio y shaker (si hay tiempo entre la intro y el paso 1)
    if start - lift > 0.3:
        half = lift + (start - lift) / 2
        for name, a, b in [('C', lift, half), ('G', half, start)]:
            harm.add(pad_chord(CHORDS[name][0], b - a + 0.3, 1500), a, 0.42)
            arp(name, a, b, 0.3)
        i = 0
        while lift + i * S < start - 1e-6:
            drums.add(shaker(), lift + i * S, 0.3 if i % 2 else 0.16, pan=0.35)
            i += 1
        drums.add(crash(1.6), lift, 0.35)

    # 3) groove principal: C–G–Am–F, 2 s por acorde
    prog_main = ['C', 'G', 'Am', 'F']
    t, i = start, 0
    while t < rec - 1e-6:
        name, a, b = prog_main[i % 4], t, min(t + 2, rec)
        notes, root = CHORDS[name]
        harm.add(pad_chord(notes, b - a + 0.25, 1700), a, 0.36)
        for st, iv in [(0, 0), (6, 0), (8, 7), (12, 12)]:
            if a + st * S < b - 1e-6:
                bass.add(bass_note(root + iv, S * 2.2, 0.7), a + st * S, 0.8)
        for st in (4, 12):
            if a + st * S < b - 1e-6:
                for j, nn in enumerate(notes):
                    harm.add(pluck(nn + 12, 0.4, 0.9), a + st * S, 0.26, pan=(-0.3, 0.0, 0.3)[j % 3])
        arp(name, a, b, 0.24, B / 2, marimba)
        t += 2
        i += 1

    soft = bool(marks.get('soft'))     # serie CEA EXPLICA: instrumental suave (sin palmas, percusión baja)

    def groove(a, b, full=False):
        k = 0
        while a + k * S < b - 1e-6:
            tt = a + k * S
            st = k % 16
            if st in (0, 8) or (full and st in (4, 12)):
                drums.add(kick(0.85), tt, 0.5 if soft else 0.85)
            if st in (4, 12) and not soft:
                drums.add(clap(), tt, 0.5 if not full else 0.72)
            if st % 2 == 0:
                drums.add(hat(False), tt, 0.18 if soft else 0.32, pan=-0.2)
            if full and st in (2, 6, 10, 14):
                drums.add(hat(True), tt, 0.42, pan=0.2)
            drums.add(shaker(), tt + (0.012 if k % 2 else 0), (0.16 if k % 2 else 0.09) if soft else (0.3 if k % 2 else 0.17), pan=0.4)
            k += 1
    groove(start, rec, full=bool(marks.get('full')))   # 'full': groove completo (promo dinámica)
    for tt0 in (marks.get('fills') or (marks['h2'], marks['h3'])):   # rellenos al cambiar de paso / de tema
        for k in range(3):
            drums.add(snare(), tt0 - 0.19 + k * S / 2 * 1.5, 0.2 + 0.08 * k)
    drums.add(crash(2.4), start, 0.6)

    # 4) quiebre emotivo: Am → F, sin batería, melodía de campanas
    brk = marks.get('brk', 2.0)    # duración del Am (más corta si el cierre del contenido es breve)
    for name, a, b in [('Am', rec, rec + brk), ('F', rec + brk, bld)]:
        notes, root = CHORDS[name]
        harm.add(pad_chord(notes, b - a + 0.4, 1300), a, 0.5)
        bass.add(bass_note(root, b - a, 0.5), a, 0.55)
        arp(name, a, b, 0.2, B / 2)
    for j, (dt, nn) in enumerate([(0.0, 76), (0.5, 79), (1.0, 81), (2.0, 77), (2.5, 81), (3.0, 84)]):
        if rec + dt < bld:
            lead.add(bell(nn, 1.6, 1.5, 3.0, 2.6), rec + dt, 0.2, pan=(-0.2, 0.2)[j % 2])
    drums.add(crash(2.0), rec, 0.45)

    # 5) subida: C → G (dominante) con bombo en negras y redoble creciente
    for name, a, b in [('C', bld, bld + (end - bld) / 2), ('G', bld + (end - bld) / 2, end)]:
        notes, root = CHORDS[name]
        harm.add(pad_chord(notes, b - a + 0.25, 1900), a, 0.42)
        for st in range(0, int((b - a) / S)):
            if st % 2 == 0:
                bass.add(bass_note(root, S * 1.8, 0.8), a + st * S, 0.7)
        arp(name, a, b, 0.26, B / 4)
    tt = bld
    while tt < end - 1e-6:
        drums.add(kick(0.8), tt, 0.7)
        tt += B
    tt = bld + (end - bld) * 0.5
    while tt < end - 1e-6:
        drums.add(snare(), tt, 0.15 + 0.45 * (tt - bld) / (end - bld))
        tt += S if tt > end - 1.0 else S * 2

    # 6) final con el logo: ciclo de acordes, groove completo y resolución en Do
    closing = closing_chords(end, final, cycle=('C', 'G', 'Am', 'F'))
    for name, a, b in closing:
        notes, root = CHORDS[name]
        harm.add(pad_chord(notes, b - a + 0.25, 1800), a, 0.4)
        for st, iv in [(0, 0), (6, 0), (8, 7), (12, 12)]:
            if a + st * S < b - 1e-6:
                bass.add(bass_note(root + iv, S * 2.2, 0.7), a + st * S, 0.8)
        arp(name, a, b, 0.26, B / 2, marimba)
    groove(end, final, full=True)
    drums.add(crash(2.4), end, 0.85)
    notes, root = CHORDS['C']
    harm.add(pad_chord(notes + [72], dur - final + 0.6, 2000), final, 0.6)
    bass.add(bass_note(root, 1.4, 0.7), final, 1.0)
    drums.add(kick(1.0), final, 0.9)
    drums.add(crash(2.4), final, 0.6)
    for j, nn in enumerate([72, 76, 79, 84]):
        lead.add(bell(nn, 2.2, 1.6), final + j * 0.06, 0.34, pan=(-0.3, -0.1, 0.1, 0.3)[j])

    # bombeo suave
    pump = np.ones(n)
    for a, b in ((start, rec), (bld, end), (end, final)):
        for bt in np.arange(a, b - 1e-6, B * 2):
            i0 = int(bt * SR)
            k = int(0.35 * SR)
            seg = 1 - 0.32 * np.exp(-np.arange(min(k, n - i0)) / (0.08 * SR))
            pump[i0:i0 + len(seg)] = np.minimum(pump[i0:i0 + len(seg)], seg)
    bass.x *= pump[:, None]
    harm.x *= pump[:, None] ** 0.8
    mix = drums.x * 0.78 + bass.x * 0.9 + harm.x * 0.85 + lead.x * 0.85
    mix = mix + reverb(mix, 1.4, 0.2)
    fade_n = int(1.2 * SR)
    end_i = int(dur * SR)
    mix[end_i - fade_n:end_i] *= np.linspace(1, 0, fade_n)[:, None] ** 1.5
    mix[end_i:] = 0
    return mix[: int(dur * SR)]


def build_music_jurado2(dur, marks):
    """Música de «EL JURADO PREGUNTA – NIVEL 2» (nueva, distinta de las demás series): pulso tecnológico y
    misterioso en Re menor (Dm–B♭–F–C) a 120 bpm con ostinato de pizzicato.
      · gancho: golpe grave con «¡Cuidado!», tic-tac de reloj y bajo en corcheas (tensión); con «teorías», B♭ y destello;
      · introducción e información: groove a medio tiempo (bombo sincopado, caja suave), bajo y ostinato;
      · cada pregunta del jurado: suspenso sin batería (latido + reloj), Gm → A (dominante) y motivo de campana que
        queda «en pregunta» (no resuelve);
      · cada respuesta modelo: luminoso en F–C–Dm–B♭, e-piano y poca percusión (la voz manda; ritmo más pausado);
      · llamado a la acción: subida B♭ → C con redoble; logo: groove completo y resolución en Fa mayor con campanas.
    Marcas: sw (cambios de bloque), preguntas, respuestas, fin (tarjeta de cierre), cea («CEA EXPLICA»),
    cuidado y brillo (opcionales)."""
    n = int(dur * SR) + SR
    drums, bass, harm, lead = Bus(n), Bus(n), Bus(n), Bus(n)
    B = 0.5
    S = B / 4
    BAR = 2.0
    sw = list(marks['sw'])
    preg = marks.get('preguntas') or []
    resp = marks.get('respuestas') or []
    fin = marks['fin']
    final = marks.get('cea', fin + 1.6) - 0.02
    hit = marks.get('cuidado', 0.3)
    brillo = marks.get('brillo')
    K = {'Dm': ([57, 62, 65, 69], 38), 'Bb': ([58, 62, 65, 70], 34), 'F': ([57, 60, 65, 69], 41),
         'C': ([55, 60, 64, 67], 36), 'Gm': ([55, 58, 62, 67], 43), 'A': ([57, 61, 64, 69], 45)}

    def tick(f=2600, g=1.0):
        t = tvec(0.04)
        return np.sin(2 * np.pi * f * t) * np.exp(-t / 0.005) * 0.3 * g

    def epiano(nn, d=1.4):
        f = midi(nn)
        t = tvec(d)
        y = np.sin(2 * np.pi * f * t + 1.4 * np.exp(-t * 4.5) * np.sin(2 * np.pi * f * t)) * np.exp(-t * 1.9)
        y += 0.18 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t * 12)
        return y * np.minimum(t / 0.003, 1) * 0.22

    def acorde(name, a, b, cutoff=1500, g=0.4):
        notes, root = K[name]
        if b - a > 0.05:
            harm.add(pad_chord(notes, b - a + 0.35, cutoff), a, g)
        return notes, root

    def ostinato(notes, a, b, step=S, g=0.16):
        seq = [notes[1] + 12, notes[2] + 12, notes[0] + 12, notes[2] + 12, notes[3] + 12, notes[2] + 12, notes[1] + 12, notes[2]]
        k = 0
        while a + k * step < b - 1e-6:
            lead.add(pizz(seq[k % len(seq)]), a + k * step, g * (1.15 if k % 4 == 0 else 1.0), pan=0.3 if k % 2 else -0.3)
            k += 1

    def ciclo(cyc, a, b, fn, bar=BAR):
        t, i = a, 0
        while t < b - 1e-6:
            fn(cyc[i % len(cyc)], t, min(t + bar, b), i)
            t += bar
            i += 1

    pumps = []

    # --- tipo de cada bloque
    tipos = []
    for k in range(len(sw) - 1):
        a = sw[k]
        if k == 0:
            tipos.append('gancho')
        elif k == len(sw) - 2:
            tipos.append('cta')
        elif any(a - 0.05 <= x <= a + 0.4 for x in preg):
            tipos.append('preg')
        elif any(a - 0.05 <= x <= a + 0.4 for x in resp):
            tipos.append('resp')
        else:
            tipos.append('info')

    def gancho(a, b):
        drums.add(kick(1.0), hit, 0.95)
        drums.add(crash(2.0), hit, 0.28)
        bass.add(bass_note(26, 1.8, 0.5), hit, 0.85)
        b1 = brillo if brillo is not None and hit + 1 < brillo < b - 0.3 else b
        acorde('Dm', hit, b1, 850, 0.42)
        tt, k = hit + B, 0
        while tt < b - 1e-6:
            drums.add(tick(2600 if k % 2 == 0 else 2050), tt, 0.14 if k % 2 == 0 else 0.09, pan=0.15)
            if tt < b1:
                bass.add(bass_note(38, S * 1.2, 0.45), tt, 0.4)
            tt += B / 2
            k += 1
        if b1 < b:
            acorde('Bb', b1, b, 1500, 0.45)
            bass.add(bass_note(34, b - b1, 0.5), b1, 0.6)
            for j, nn in enumerate([86, 89, 93, 98]):
                lead.add(bell(nn, 1.6, 1.4, 3.5, 3.0), b1 + j * 0.07, 0.13, pan=(-0.3, -0.1, 0.1, 0.3)[j])
        tt = max(a, b - 0.75)
        while tt < b - 1e-6:   # redoble corto hacia la introducción
            drums.add(snare(), tt, 0.08 + 0.3 * (tt - (b - 0.75)) / 0.75)
            tt += S

    def info(a, b, i0):
        def bar(name, x, y, i):
            notes, root = acorde(name, x, y, 1300, 0.3)
            for st, iv, ln in [(0, 0, 6), (6, 0, 2), (10, 7, 2), (14, 12, 2)]:
                if x + st * S < y - 1e-6:
                    bass.add(bass_note(root + iv, S * ln, 0.7), x + st * S, 0.78)
            for st in range(16):
                tt = x + st * S
                if tt >= y - 1e-6:
                    break
                if st in (0, 10):
                    drums.add(kick(0.85), tt, 0.72)
                    pumps.append(tt)
                if st == 8:
                    drums.add(snare(), tt, 0.26)
                if st % 2 == 0:
                    drums.add(hat(False), tt + (0.018 if st % 4 == 2 else 0), 0.14, pan=-0.2)
                drums.add(shaker(), tt, 0.07 if st % 2 else 0.04, pan=0.4)
            ostinato(notes, x, y, S, 0.15)
        ciclo(['Dm', 'Bb', 'F', 'C'][i0 % 4:] + ['Dm', 'Bb', 'F', 'C'][:i0 % 4], a, b, bar)
        drums.add(crash(2.0), a, 0.42)

    def pregunta(a, b):
        mid = a + (b - a) * 0.55
        acorde('Gm', a, mid, 1000, 0.42)
        acorde('A', mid, b, 1100, 0.42)
        bass.add(bass_note(31, mid - a, 0.45), a, 0.6)
        bass.add(bass_note(33, b - mid, 0.45), mid, 0.6)
        tt, k = a + 0.12, 0
        while tt < b - 0.2:
            drums.add(kick(0.55), tt, 0.5)            # latido
            drums.add(kick(0.4), tt + 0.2, 0.32)
            tt += 1.0
        tt, k = a, 0
        while tt < b - 1e-6:
            drums.add(tick(2600 if k % 2 == 0 else 2050), tt, 0.12 if k % 2 == 0 else 0.08, pan=-0.15)
            tt += B / 2
            k += 1
        for dt, nn in [(0.3, 74), (0.8, 77), (1.3, 81), (2.3, 79), (2.8, 76)]:
            if a + dt < b - 0.3:
                lead.add(bell(nn, 1.5, 1.6, 3.5, 2.8), a + dt, 0.12, pan=-0.2)
                lead.add(bell(nn, 1.2, 1.2, 3.5, 3.2), a + dt + 0.375, 0.05, pan=0.3)   # eco

    def respuesta(a, b, extra=False):
        def bar(name, x, y, i):
            notes, root = acorde(name, x, y, 1600, 0.3)
            bass.add(bass_note(root, min(y - x, BAR) * 0.92, 0.5), x, 0.7)
            if x + 12 * S < y - 1e-6:
                bass.add(bass_note(root + 7, S * 2, 0.5), x + 12 * S, 0.55)
            for j, nn in enumerate(notes[:3]):
                harm.add(epiano(nn + 12, 1.7), x, 0.17, pan=(-0.25, 0.0, 0.25)[j])
                if x + 10 * S < y - 1e-6:
                    harm.add(epiano(nn + 12, 0.6), x + 10 * S, 0.09, pan=(-0.25, 0.0, 0.25)[j])
            for st in range(0, 16, 2):
                tt = x + st * S
                if tt >= y - 1e-6:
                    break
                if st in (0, 8):
                    drums.add(kick(0.7), tt, 0.48)
                    pumps.append(tt)
                if st in (4, 12):
                    drums.add(woodblock(1500), tt, 0.1, pan=0.2)
                drums.add(hat(False), tt, 0.09, pan=-0.25)
            ostinato(notes, x, y, B / 2, 0.11)
            if extra:
                lead.add(bell(notes[2] + 24, 1.4, 1.2, 3.5, 3.0), x + 0.02, 0.07, pan=0.25)
        ciclo(['F', 'C', 'Dm', 'Bb'], a, b, bar)
        drums.add(crash(1.8), a, 0.3)

    def cta(a, b):
        mid = a + (b - a) / 2
        for name, x, y in [('Bb', a, mid), ('C', mid, b)]:
            notes, root = acorde(name, x, y, 2000, 0.4)
            tt = x
            while tt < y - 1e-6:
                bass.add(bass_note(root, B * 0.45, 0.8), tt, 0.7)
                tt += B / 2
            ostinato(notes, x, y, S, 0.17)
        tt = a
        while tt < b - 1e-6:
            drums.add(kick(0.8), tt, 0.66)
            tt += B
        tt = a
        while tt < b - 1e-6:
            drums.add(snare(), tt, 0.12 + 0.4 * (tt - a) / max(0.1, b - a))
            tt += S if tt > b - 0.6 else S * 2

    def marca(a, b):
        def bar(name, x, y, i):
            notes, root = acorde(name, x, y, 1900, 0.36)
            for st, iv in [(0, 0), (6, 0), (8, 7), (12, 12)]:
                if x + st * S < y - 1e-6:
                    bass.add(bass_note(root + iv, S * 2.2, 0.7), x + st * S, 0.8)
            for st in range(8):
                tt = x + st * S
                if tt >= y - 1e-6:
                    break
                if st in (0, 4):
                    drums.add(kick(0.9), tt, 0.8)
                    pumps.append(tt)
                if st == 4:
                    drums.add(clap(), tt, 0.38)
                if st % 2 == 0:
                    drums.add(hat(False), tt, 0.2, pan=-0.2)
                drums.add(shaker(), tt, 0.1, pan=0.4)
            ostinato(notes, x, y, S, 0.18)
        ciclo(['Dm', 'Bb', 'F', 'C'], a, b, bar, bar=1.0)
        drums.add(crash(2.4), a, 0.6)

    for k, tp in enumerate(tipos):
        a, b = sw[k], sw[k + 1]
        if tp == 'gancho':
            gancho(a, b)
        elif tp == 'info':
            prev = sum(1 for x in tipos[:k] if x == 'info')
            info(a, b, 0 if prev == 0 else 2)
        elif tp == 'preg':
            pregunta(a, b)
        elif tp == 'resp':
            respuesta(a, b, extra=sum(1 for x in tipos[:k] if x == 'resp') > 0)
        elif tp == 'cta':
            cta(a, fin)
    marca(fin, final)

    # resolución en Fa mayor con el logo
    harm.add(pad_chord([60, 65, 69, 72, 79], dur - final + 0.6, 2100), final, 0.55)
    bass.add(bass_note(29, 1.6, 0.7), final, 1.0)
    drums.add(kick(1.0), final, 0.9)
    drums.add(crash(2.6), final, 0.55)
    for j, nn in enumerate([77, 81, 84, 89]):
        lead.add(bell(nn, 2.2, 1.6), final + j * 0.07, 0.3, pan=(-0.3, -0.1, 0.1, 0.3)[j])
    for j, nn in enumerate([84, 81, 77, 72, 69]):
        lead.add(pizz(nn), final + 1.0 + j * S * 2, 0.16 * (1 - j * 0.12), pan=(-0.3, 0.3)[j % 2])

    # bombeo suave en los bombos de los grooves
    pump = np.ones(n)
    for bt in pumps:
        i0 = int(bt * SR)
        if i0 >= n:
            continue
        k = int(0.3 * SR)
        seg = 1 - 0.3 * np.exp(-np.arange(min(k, n - i0)) / (0.07 * SR))
        pump[i0:i0 + len(seg)] = np.minimum(pump[i0:i0 + len(seg)], seg)
    bass.x *= pump[:, None]
    harm.x *= pump[:, None] ** 0.8
    mix = drums.x * 0.76 + bass.x * 0.88 + harm.x * 0.82 + lead.x * 0.9
    mix = mix + reverb(mix, 1.6, 0.22)
    fade_n = int(1.3 * SR)
    end_i = int(dur * SR)
    mix[end_i - fade_n:end_i] *= np.linspace(1, 0, fade_n)[:, None] ** 1.5
    mix[end_i:] = 0
    return mix[: int(dur * SR)]


# ------------------------------------------------------------ Nivel 3 (meme)
# Efectos de la tercera tanda de «EL JURADO PREGUNTA» (gancho tipo meme y más drama): golpe grave tipo «vine boom»,
# chicharra de respuesta incorrecta, grillos del silencio incómodo, rayón de disco, rebobinado de cinta, pausa del búho
# (tiempo detenido), latidos, silbato del «¡ALTO!», «¡ding!» de respuesta correcta y error suave. Todo sintetizado.
def sfx_boom(c):
    d = c.get('dur', 1.3)
    t = tvec(d)
    f = 42 + 70 * np.exp(-t / 0.09)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.42)
    sub = np.sin(2 * np.pi * np.cumsum(f * 0.5) / SR) * np.exp(-t / 0.6) * 0.5
    click = sos_filter(noise(len(t)), 'lowpass', 2500) * np.exp(-t / 0.012) * 0.6
    y = np.tanh((body + sub + click) * 1.6)
    return sos_filter(y, 'lowpass', 1800) * 0.85


def sfx_buzzer(c):
    d = c.get('dur', 0.62)
    n = int(d * SR)
    t = np.arange(n) / SR
    y = saw_blep(116, n) + saw_blep(123.5, n, 0.3) + 0.5 * saw_blep(58, n, 0.6)
    y *= 1 + 0.18 * np.sin(2 * np.pi * 21 * t)
    y = sos_filter(y, 'bandpass', [150, 2600])
    env = np.minimum(t / 0.01, 1) * np.clip((d - t) / 0.06, 0, 1)
    return np.tanh(y * env * 1.4) * 0.42


def sfx_crickets(c):
    d = c.get('dur', 1.4)
    n = int(d * SR)
    out = np.zeros(n)
    t = np.arange(n) / SR
    for f, off, per in [(4400, 0.0, 0.52), (4720, 0.26, 0.61)]:
        k = off
        while k < d - 0.2:
            i0 = int(k * SR)
            for p in range(3):        # tres pulsos por chirrido
                j0 = i0 + int(p * 0.034 * SR)
                m = int(0.022 * SR)
                if j0 + m >= n:
                    break
                tt = np.arange(m) / SR
                out[j0:j0 + m] += np.sin(2 * np.pi * f * tt) * np.sin(np.pi * tt / 0.022) ** 2
            k += per
    out = sos_filter(out, 'highpass', 2500)
    out += sos_filter(noise(n), 'bandpass', [300, 1500]) * 0.01
    fade = np.minimum(t / 0.05, 1) * np.clip((d - t) / 0.2, 0, 1)
    return out * fade * 0.25


def sfx_scratch(c):
    d = 0.42
    n = int(d * SR)
    t = np.arange(n) / SR
    v = np.interp(t, [0, 0.08, 0.16, 0.26, 0.42], [0.2, 1.6, -1.2, 1.0, 0.1])    # velocidad del plato
    ph = np.cumsum(np.abs(v)) / SR
    tono = np.sin(2 * np.pi * 1080 * ph) + 0.5 * np.sign(np.sin(2 * np.pi * 720 * ph))
    nz = sos_filter(noise(n), 'bandpass', [800, 4000])
    y = (tono * 0.5 + nz * 0.6) * np.abs(v) / 1.6
    return np.tanh(y * 1.5) * 0.35 * np.clip((d - t) / 0.05, 0, 1)


def sfx_rewind(c):
    d = max(0.3, c.get('dur', 0.9))
    n = int(d * SR)
    t = np.arange(n) / SR
    rate = 9 + 26 * (t / d) ** 1.4
    ph = np.cumsum(rate) / SR
    gate = 0.5 + 0.5 * np.sin(2 * np.pi * ph)
    f = 600 + 2600 * (t / d) ** 1.2
    tono = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.25 * np.sin(2 * np.pi * ph * 0.5))) / SR)
    nz = sos_filter(noise(n), 'bandpass', [1500, 7000]) * 0.5
    y = (tono * 0.5 + nz) * gate * np.minimum(t / 0.03, 1)
    m = int(0.012 * SR)
    clic = np.zeros(n)
    clic[n - m - 1:n - 1] = noise(m) * np.exp(-np.arange(m) / (0.002 * SR))
    return y * 0.6 + clic * 0.3      # el chirrido de la cinta se oye claro; el clic final, suave


def sfx_sirena(c):
    """Sirena de alerta «tipo meme» (la apertura «¡ATENCIÓN!»): sube y baja n veces (wiu-wiu) con timbre de bocina y se
    agacha bajo la voz (duck = [desde, hasta] en s desde el inicio de la señal)."""
    d = max(0.4, c.get('dur', 0.95))
    n = int(d * SR)
    t = np.arange(n) / SR
    fase = (t / d * c.get('n', 2)) % 1.0
    f = 640 + 720 * np.sin(np.pi * fase) ** 1.5
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph) / k for k in range(1, 8))
    y = np.tanh(sos_filter(y, 'bandpass', [380, 4200]) * 1.4)
    env = np.minimum(t / 0.012, 1) * np.clip((d - t) / 0.14, 0, 1)
    a, b = c.get('duck', (99.0, 99.0))
    g = c.get('duck_g', 0.4)
    r_in, r_out = np.clip((t - a) / 0.05, 0, 1), np.clip((t - b) / 0.08, 0, 1)
    return y * env * (1 - (1 - g) * r_in * (1 - r_out)) * 0.35


def sfx_freeze(c):
    pre = 0.3                          # el «ting» cae 0,3 s después de la señal
    n = int(1.6 * SR)
    out = np.zeros(n)
    tr = np.arange(int(pre * SR)) / SR
    out[:len(tr)] += sos_filter(noise(len(tr)), 'highpass', 1800) * (tr / pre) ** 3 * 0.6
    i = len(tr)
    b = bell(96, 1.3, 2.6, 3.5, 3.0)
    out[i:i + len(b)] += b[:n - i] * 0.9
    tt = np.arange(n - i) / SR
    out[i:] += np.sin(2 * np.pi * np.cumsum(40 + 50 * np.exp(-tt / 0.06)) / SR) * np.exp(-tt / 0.35) * 0.7
    return np.tanh(out * 1.2) * 0.6


def sfx_heartbeat(c):
    nb, per = int(c.get('n', 2)), c.get('per', 0.62)
    n = int((nb * per + 0.6) * SR)
    out = np.zeros(n)
    tt = np.arange(int(0.25 * SR)) / SR
    for k in range(nb):
        for dt, g in [(0.0, 1.0), (0.16, 0.7)]:
            i = int((k * per + dt) * SR)
            th = np.sin(2 * np.pi * np.cumsum(48 + 30 * np.exp(-tt / 0.03)) / SR) * np.exp(-tt / 0.07) * g
            out[i:i + len(th)] += th[:n - i]
    return np.tanh(out * 1.5) * 0.7


def sfx_whistle(c):
    d = c.get('dur', 0.42)
    n = int(d * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * np.cumsum(2950 * (1 + 0.035 * np.sin(2 * np.pi * 38 * t))) / SR)
    y *= 0.75 + 0.25 * np.sin(2 * np.pi * 38 * t + 1)
    y += sos_filter(noise(n), 'bandpass', [2000, 6000]) * 0.25
    return y * np.minimum(t / 0.02, 1) * np.clip((d - t) / 0.05, 0, 1) * 0.32


def sfx_ding(c):
    out = np.zeros(int(1.8 * SR))
    for j, nn in enumerate([88, 95]):
        b = bell(nn, 1.6, 1.8, 2.0, 2.6)
        i = int(j * 0.09 * SR)
        out[i:i + len(b)] += b[:len(out) - i] * (1.0 if j == 0 else 0.8)
    return out * 0.6


def sfx_error(c):
    out = np.zeros(int(0.6 * SR))
    for j, nn in enumerate([64, 59]):
        n = int(0.18 * SR)
        t = np.arange(n) / SR
        f = midi(nn)
        y = np.sign(np.sin(2 * np.pi * f * t)) * 0.6 + np.sin(2 * np.pi * f * t) * 0.4
        y = sos_filter(y, 'lowpass', 1800) * np.minimum(t / 0.005, 1) * np.exp(-t / 0.12)
        i = int(j * 0.16 * SR)
        out[i:i + n] += y[:len(out) - i]
    return out * 0.32


# Aperturas de los videos 2 a 10 (src/lib/cea/jurado3/aperturas.mjs): TV que se apaga, cortina de noticiero, mecha
# encendida, ratonera que se dispara, fanfarria de concurso y fantasma. Las que suenan bajo la voz se agachan con duck=[a, b].
def _agachar(y, c, n_rampa=(0.05, 0.08)):
    """Agacha una señal entre duck=[desde, hasta] (s desde el inicio de la señal) a duck_g de su nivel."""
    a, b = c.get('duck', (99.0, 99.0))
    g = c.get('duck_g', 0.4)
    t = np.arange(len(y)) / SR
    r_in, r_out = np.clip((t - a) / n_rampa[0], 0, 1), np.clip((t - b) / n_rampa[1], 0, 1)
    return y * (1 - (1 - g) * r_in * (1 - r_out))


def sfx_tv_off(c):
    """Televisor de tubo que se apaga: zumbido agudo que cae, ráfaga de estática y un «tuc» final."""
    d = 0.5
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 3800 * np.exp(-t / 0.09) + 180
    zum = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    est = sos_filter(noise(n), 'bandpass', [1200, 7000]) * np.exp(-t / 0.05) * 0.7
    tuc = np.sin(2 * np.pi * np.cumsum(90 + 120 * np.exp(-t / 0.02)) / SR) * np.exp(-np.maximum(t - 0.22, 0) / 0.05) * (t > 0.22)
    y = zum * 0.45 + est + tuc * 0.6
    return np.tanh(y * 1.3) * np.clip((d - t) / 0.04, 0, 1) * 0.42


def sfx_noticia(c):
    """Cortina de «ÚLTIMA HORA»: dos golpes de metales sintéticos (ta-TAAN) con timbal, cortos para no tapar la voz."""
    d = 1.3
    n = int(d * SR)
    out = np.zeros(n)
    for t0, notas, g, dec in [(0.0, [50, 57, 62, 66], 0.7, 0.12), (0.16, [53, 60, 65, 69], 1.0, 0.32)]:
        i = int(t0 * SR)
        m = n - i
        tt = np.arange(m) / SR
        acorde = sum(saw_blep(midi(k), m, 0.17 * j) for j, k in enumerate(notas))
        acorde = sos_filter(acorde, 'lowpass', 2600) * np.minimum(tt / 0.008, 1) * np.exp(-tt / dec)
        timbal = np.sin(2 * np.pi * np.cumsum(70 + 60 * np.exp(-tt / 0.03)) / SR) * np.exp(-tt / (dec + 0.08))
        out[i:] += (acorde * 0.22 + timbal * 0.8) * g
    t = np.arange(n) / SR
    out += sos_filter(noise(n), 'highpass', 5000) * np.exp(-np.abs(t - 0.16) / 0.02) * 0.3     # platillo corto
    return _agachar(np.tanh(out * 1.2) * 0.5, c)


def sfx_mecha(c):
    """Mecha encendida: siseo continuo con chispazos al azar durante dur s; se agacha bajo la voz."""
    d = max(0.5, c.get('dur', 2.0))
    n = int(d * SR)
    t = np.arange(n) / SR
    r = np.random.default_rng(11)
    sis = sos_filter(noise(n), 'bandpass', [2500, 9000]) * (0.55 + 0.25 * np.sin(2 * np.pi * 6.3 * t + 1) * np.sin(2 * np.pi * 2.1 * t))
    chis = np.zeros(n)
    for _ in range(int(d * 22)):
        i = int(r.random() * (n - 400))
        m = int((0.002 + r.random() * 0.006) * SR)
        chis[i:i + m] += noise(m) * (0.6 + r.random()) * np.exp(-np.arange(m) / (0.0015 * SR))
    chis = sos_filter(chis, 'highpass', 1500)
    y = np.tanh((sis * 0.5 + chis) * 1.2) * np.minimum(t / 0.03, 1) * np.clip((d - t) / 0.06, 0, 1)
    return _agachar(y * 0.45, c)


def sfx_snap(c):
    """Ratonera que se dispara: chasquido metálico seco, resorte que vibra y golpe de madera."""
    d = 0.42
    n = int(d * SR)
    t = np.arange(n) / SR
    clic = sos_filter(noise(n), 'highpass', 2500) * np.exp(-t / 0.004)
    metal = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / dd) for f, dd in [(2210, 0.05), (3470, 0.035), (5130, 0.02)])
    resorte = np.sin(2 * np.pi * np.cumsum(420 + 60 * np.sin(2 * np.pi * 31 * t)) / SR) * np.exp(-t / 0.09) * 0.4
    madera = np.sin(2 * np.pi * np.cumsum(160 + 90 * np.exp(-t / 0.01)) / SR) * np.exp(-t / 0.035)
    y = clic * 1.1 + metal * 0.35 + resorte + madera * 0.9
    return np.tanh(y * 1.6) * 0.5


def sfx_millon(c):
    """Fanfarria de concurso («la pregunta del millón»): barrido brillante hacia arriba, acorde mayor con brillo y timbal;
    la cola queda suave bajo la voz."""
    d = 1.6
    n = int(d * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    m = int(0.22 * SR)
    tt = np.arange(m) / SR
    glis = np.sin(2 * np.pi * np.cumsum(500 * 2 ** (tt / 0.22 * 2)) / SR) * np.minimum(tt / 0.01, 1) * 0.35
    out[:m] += glis
    i = int(0.2 * SR)
    tt = np.arange(n - i) / SR
    acorde = sum(saw_blep(midi(k), n - i, 0.13 * j) for j, k in enumerate([60, 64, 67, 72, 76]))
    acorde = sos_filter(acorde, 'lowpass', 3200) * np.minimum(tt / 0.01, 1) * np.exp(-tt / 0.5) * 0.16
    timbal = np.sin(2 * np.pi * np.cumsum(62 + 50 * np.exp(-tt / 0.03)) / SR) * np.exp(-tt / 0.35) * 0.8
    brillo = sum(np.sin(2 * np.pi * midi(k) * tt) * np.exp(-tt / 0.7) for k in (84, 88, 91)) * 0.05 * (1 + np.sin(2 * np.pi * 9 * tt)) / 2
    out[i:] += acorde + timbal + brillo
    return _agachar(np.tanh(out * 1.2) * 0.55 * np.clip((d - t) / 0.2, 0, 1), c)


def sfx_fantasma(c):
    """Fantasma de caricatura (apertura del video 2, «¿tu problema existe… o es un fantasma?»): «uuuuh» tipo theremin
    que ondula y cae, con aire y eco; se agacha bajo la voz (duck)."""
    d = max(0.8, c.get('dur', 2.2))
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 330 + 190 * np.exp(-t / 0.9) + 26 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(t / 0.3, 1)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) + 0.28 * np.sin(2 * ph + 0.4) + 0.1 * np.sin(3 * ph)
    aire = sos_filter(noise(n), 'bandpass', [600, 2600]) * (0.35 + 0.25 * np.sin(2 * np.pi * 0.9 * t))
    y = (y * 0.8 + aire * 0.22) * np.minimum(t / 0.12, 1) * np.clip((d - t) / 0.3, 0, 1)
    out = y.copy()
    for dt, g in ((0.11, 0.42), (0.23, 0.28), (0.37, 0.16)):     # eco
        k = int(dt * SR)
        out[k:] += y[:-k] * g
    out = sos_filter(out, 'lowpass', 3200)
    return _agachar(np.tanh(out * 0.9) * 0.4, c)


def build_music_jurado3(dur, marks):
    """Música de «EL JURADO PREGUNTA – NIVEL 3» (tercera tanda: dramática, con remates de meme), Re menor → Fa mayor.
      · pregunta del jurado: dron grave, reloj y latido suave; «dun… dun… ¡DUUUN!» con el zoom dramático y el corte;
      · pánico: cuerdas tensas que se apagan bajo la respuesta floja; con la chicharra, silencio (suenan los grillos);
      · pausa del búho: colchón «congelado» (agudo, sin ritmo) con campanitas; rebobinado: silencio (la cinta);
      · «así sí se responde»: groove luminoso en Fa (e-piano, bombo suave, palmas) que sigue con la lección;
      · llamado a la acción: subida B♭ → C y resolución en Fa mayor con el logo.
    Marcas: inicio (empieza el suspenso; antes, la alerta: solo sirena y voz), dun [3], panico, habla2, buzz, freeze,
    rew [2], resp, aprueba, lec, cta, fin, cea."""
    n = int(dur * SR) + SR
    drums, bass, harm, lead = Bus(n), Bus(n), Bus(n), Bus(n)
    B = 0.5
    S = B / 4
    dun = list(marks.get('dun') or [])
    panico = marks.get('panico', 5.0)
    habla2 = marks.get('habla2', panico + 1.0)
    buzz = marks.get('buzz', habla2 + 3.0)
    freeze = marks.get('freeze', buzz + 1.2)
    rew0, rew1 = (marks.get('rew') or [freeze + 7.0, freeze + 8.0])
    resp = marks.get('resp', rew1)
    aprueba = marks.get('aprueba', resp + 9.0)
    lec = marks.get('lec', aprueba + 0.8)
    cta = marks.get('cta', lec + 4.5)
    fin = marks['fin']
    final = marks.get('cea', fin + 1.2) - 0.02
    K = {'Dm': ([57, 62, 65, 69], 38), 'Bb': ([58, 62, 65, 70], 34), 'F': ([57, 60, 65, 69], 41),
         'C': ([55, 60, 64, 67], 36), 'Gm': ([55, 58, 62, 67], 43), 'A': ([57, 61, 64, 69], 45)}
    pumps = []

    def tick(f=2600):
        t = tvec(0.04)
        return np.sin(2 * np.pi * f * t) * np.exp(-t / 0.005) * 0.3

    def epiano(nn, d=1.4):
        f = midi(nn)
        t = tvec(d)
        y = np.sin(2 * np.pi * f * t + 1.4 * np.exp(-t * 4.5) * np.sin(2 * np.pi * f * t)) * np.exp(-t * 1.9)
        y += 0.18 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t * 12)
        return y * np.minimum(t / 0.003, 1) * 0.22

    def acorde(name, a, b, cutoff=1500, g=0.4):
        notes, root = K[name]
        if b - a > 0.05:
            harm.add(pad_chord(notes, b - a + 0.35, cutoff), a, g)
        return notes, root

    def stab(t0, notes, d, g, timbal=True, largo=False):
        m = int(d * SR)
        t = np.arange(m) / SR
        y = sum(saw_blep(midi(nn), m, 0.17 * j) for j, nn in enumerate(notes))
        env = np.minimum(t / 0.008, 1) * (np.exp(-t / (0.9 if largo else 0.16)))
        y = sos_filter(y * env, 'lowpass', 2400 if largo else 1900)
        harm.add(np.tanh(y * 0.7), t0, g)
        if timbal:
            tt = tvec(1.6 if largo else 0.7)
            tb = np.sin(2 * np.pi * np.cumsum(73.4 + 25 * np.exp(-tt / 0.05)) / SR) * np.exp(-tt / (0.6 if largo else 0.25))
            drums.add(tb, t0, 0.9 if largo else 0.7)
            drums.add(kick(1.0), t0, 0.6)

    # 1 · suspenso con la pregunta (hasta el corte al pánico)
    t0 = marks.get('inicio', 0.0)
    acorde('Dm', t0, panico, 650, 0.36)
    bass.add(bass_note(26, panico - t0 + 0.2, 0.35), t0, 0.6)
    tt, k = t0 + 0.25, 0
    while tt < panico - 0.3:
        drums.add(tick(2600 if k % 2 == 0 else 2050), tt, 0.1 if k % 2 == 0 else 0.07, pan=0.15)
        if k % 2 == 0:
            drums.add(kick(0.4), tt, 0.25)
        tt += B
        k += 1
    if len(dun) >= 3:
        stab(dun[0], [50, 57, 62, 65], 0.32, 0.5)
        stab(dun[1], [50, 57, 62, 65], 0.32, 0.55)
        stab(dun[2], [50, 51, 57, 62, 63], 1.6, 0.62, largo=True)      # ¡DUUUN! (disonante)
        drums.add(crash(2.4), dun[2], 0.5)
    # 2 · pánico: cuerdas tensas (trémolo lento) que se apagan bajo la respuesta floja
    a, b = panico + 0.05, min(buzz, habla2 + 1.2)
    if b - a > 0.2:
        notes, _ = K['A']
        p = pad_chord([nn + 12 for nn in notes], b - a + 0.4, 2600)
        tm = np.arange(len(p)) / SR
        trem = (0.78 + 0.22 * np.sin(2 * np.pi * 6.5 * tm)) * np.clip(1 - (tm - (habla2 - a)) / 1.0, 0.25, 1)
        harm.add(p * (trem[:, None] if p.ndim > 1 else trem), a, 0.32)
        bass.add(bass_note(33, b - a, 0.4), a, 0.42)
    if buzz - habla2 > 0.5:   # bajo la respuesta floja: apenas un dron
        bass.add(bass_note(33, buzz - habla2, 0.3), habla2, 0.25)
    # 3 · con la chicharra: silencio (grillos) · 4 · pausa del búho: colchón congelado y campanitas
    if rew0 - freeze > 0.5:
        harm.add(pad_chord([62, 69, 72, 76, 81], rew0 - freeze + 0.3, 3000), freeze, 0.3)
        seq = [86, 89, 93, 88, 84, 89]
        tt, k = freeze + 0.4, 0
        while tt < rew0 - 0.3:
            lead.add(bell(seq[k % len(seq)], 1.4, 1.2, 3.5, 3.0), tt, 0.09, pan=(-0.3, 0.3)[k % 2])
            tt += 0.75
            k += 1
    # 5 · «así sí se responde» + lección: groove luminoso en Fa
    def groove(a, b, extra=False):
        cyc = ['F', 'C', 'Dm', 'Bb']
        tt, i = a, 0
        while tt < b - 1e-6:
            y = min(tt + 2.0, b)
            notes, root = acorde(cyc[i % 4], tt, y, 1700, 0.3)
            bass.add(bass_note(root, (y - tt) * 0.92, 0.55), tt, 0.7)
            if tt + 12 * S < y:
                bass.add(bass_note(root + 7, S * 2, 0.5), tt + 12 * S, 0.5)
            for j, nn in enumerate(notes[:3]):
                harm.add(epiano(nn + 12, 1.7), tt, 0.16, pan=(-0.25, 0.0, 0.25)[j])
            for st in range(0, 16, 2):
                x = tt + st * S
                if x >= y - 1e-6:
                    break
                if st in (0, 8):
                    drums.add(kick(0.75), x, 0.55)
                    pumps.append(x)
                if st in (4, 12):
                    drums.add(clap(), x, 0.2 if extra else 0.14)
                drums.add(hat(False), x, 0.1, pan=-0.25)
                if extra:
                    drums.add(shaker(), x + S, 0.06, pan=0.35)
            for st in range(8):       # pizzicato
                x = tt + st * B / 2
                if x >= y - 1e-6:
                    break
                lead.add(pizz([notes[1], notes[2], notes[3], notes[2]][st % 4] + 12), x, 0.11, pan=(-0.3, 0.3)[st % 2])
            tt += 2.0
            i += 1
    drums.add(crash(1.8), resp, 0.35)
    for j, nn in enumerate([77, 81, 84]):
        lead.add(bell(nn, 1.6, 1.4), resp + j * 0.06, 0.12, pan=(-0.2, 0.0, 0.2)[j])
    groove(resp, lec)
    drums.add(crash(1.6), aprueba, 0.3)
    groove(lec, cta, extra=True)
    # 6 · llamado a la acción: subida B♭ → C con redoble
    mid = cta + (fin - cta) / 2
    for name, x, y in [('Bb', cta, mid), ('C', mid, fin)]:
        notes, root = acorde(name, x, y, 2000, 0.4)
        tt = x
        while tt < y - 1e-6:
            bass.add(bass_note(root, B * 0.45, 0.8), tt, 0.66)
            tt += B / 2
    tt = cta
    while tt < fin - 1e-6:
        drums.add(kick(0.8), tt, 0.6)
        drums.add(snare(), tt, 0.1 + 0.35 * (tt - cta) / max(0.1, fin - cta))
        tt += B if tt < fin - 0.6 else S
    # 7 · logo: groove completo y resolución en Fa mayor
    tt = fin
    while tt < final - 1e-6:
        drums.add(kick(0.9), tt, 0.75)
        drums.add(clap(), tt + B, 0.3)
        drums.add(hat(False), tt + B / 2, 0.16)
        pumps.append(tt)
        tt += 2 * B
    acorde('F', fin, final, 1900, 0.34)
    harm.add(pad_chord([60, 65, 69, 72, 79], dur - final + 0.6, 2100), final, 0.55)
    bass.add(bass_note(29, 1.6, 0.7), final, 1.0)
    drums.add(kick(1.0), final, 0.9)
    drums.add(crash(2.6), final, 0.55)
    for j, nn in enumerate([77, 81, 84, 89]):
        lead.add(bell(nn, 2.2, 1.6), final + j * 0.07, 0.3, pan=(-0.3, -0.1, 0.1, 0.3)[j])

    pump = np.ones(n)
    for bt in pumps:
        i0 = int(bt * SR)
        if i0 >= n:
            continue
        k = int(0.3 * SR)
        seg = 1 - 0.3 * np.exp(-np.arange(min(k, n - i0)) / (0.07 * SR))
        pump[i0:i0 + len(seg)] = np.minimum(pump[i0:i0 + len(seg)], seg)
    bass.x *= pump[:, None]
    harm.x *= pump[:, None] ** 0.8
    mix = drums.x * 0.76 + bass.x * 0.88 + harm.x * 0.82 + lead.x * 0.9
    mix = mix + reverb(mix, 1.6, 0.22)
    # silencio total con la chicharra (el remate del meme) y durante el rebobinado
    for a, b in [(buzz + 0.05, freeze), (rew0, rew1)]:
        i0, i1 = int(a * SR), int(b * SR)
        if i1 > i0:
            r = np.ones(i1 - i0)
            f = min(int(0.04 * SR), len(r))
            r[:] = 0.0
            mix[i0:i1] *= r[:, None]
            mix[i0 - f:i0] *= np.linspace(1, 0, f)[:, None]
            mix[i1:i1 + f] *= np.linspace(0, 1, f)[:, None]
    fade_n = int(1.3 * SR)
    end_i = int(dur * SR)
    mix[end_i - fade_n:end_i] *= np.linspace(1, 0, fade_n)[:, None] ** 1.5
    mix[end_i:] = 0
    return mix[: int(dur * SR)]


# ------------------------------------------------------------------- AviMax (promoción + demo, 16:9)
AV_CHORDS = {
    'F': ([57, 60, 65], 41), 'C': ([55, 60, 64], 36), 'Dm': ([57, 62, 65], 38), 'Bb': ([58, 62, 65], 34),
    'Gm': ([58, 62, 67], 43), 'A7': ([57, 61, 64, 67], 45), 'Am': ([57, 60, 64], 45),
}


def build_music_avimax(dur, marks):
    """Música original de la promo de AviMax (120 BPM, compases de 2 s).

    Problema en Re menor (tic-tac de reloj, pizzicato, pulso grave) que se corta en seco con el sello «CICLO CERRADO»;
    platillo al revés hacia el «drop» de la marca (campanas en Fa mayor); groove optimista Fa–Do–Rem–Sib con marimba en
    la demo; tensión a medio tiempo y «sirena» suave en la alerta; vuelve el groove con «¡A tiempo!», crece en los
    beneficios, se entibia en la escena familiar (sin bombo) y cierra con un acorde de Fa y campanas.
    """
    n = int(dur * SR) + SR
    drums, bass, harm, lead, fx = Bus(n), Bus(n), Bus(n), Bus(n), Bus(n)
    B = 0.5
    S = B / 4
    g = lambda k, d=None: float(marks.get(k, d))
    golpe, cerrado, negro, drop = g('golpe'), g('cerrado'), g('negro'), g('drop')
    demo, alerta, rojo, atiempo = g('demo'), g('alerta'), g('rojo'), g('atiempo')
    panel, benef, familia, cta, fin = g('panel'), g('benef'), g('familia'), g('cta'), g('fin')
    final = fin + 0.25
    prob = 4.4

    def bloques(a, b, seq, paso=2.0):
        out, t, i = [], a, 0
        while t < b - 1e-6:
            out.append((seq[i % len(seq)], t, min(t + paso, b)))
            t += paso
            i += 1
        return out

    # ---- 1. el problema (Re menor)
    intro = bloques(0.0, cerrado + 0.12, ['Dm', 'Bb', 'Gm', 'A7'], 4.0)
    for name, a, b in intro:
        notes, root = AV_CHORDS[name]
        harm.add(pad_chord(notes, b - a + 0.15, 1000), a, 0.5)
    for i in range(int(cerrado / B)):
        fx.add(woodblock(1300 if i % 2 else 950), i * B + 0.02, 0.34, pan=0.35 if i % 2 else -0.35)
    pat = [0, 2, 1, 2, 0, 2, 1, 3]
    for name, a, b in bloques(prob, cerrado, ['Dm', 'Bb', 'Gm', 'A7'], 2.0):
        notes, root = AV_CHORDS[name]
        t, k = a, 0
        while t < b - 1e-6:
            harm.add(pizz(notes[pat[k % 8] % len(notes)] + 12, 0.28), t, 0.62, pan=0.28 if k % 2 else -0.28)
            t += B / 2
            k += 1
        bass.add(bass_note(root, 1.6, 0.6), a, 0.75)
    bass.add(bass_note(26, 1.4, 0.4), golpe - 0.02, 1.0)        # golpe grave en «bajas»
    t = 9.0
    while t < cerrado - 1e-6:                                     # pulso que crece hacia el cierre del ciclo
        drums.add(kick(0.55 + 0.35 * (t - 9.0) / (cerrado - 9.0)), t, 0.7)
        t += B
    # silencio tras el sello y platillo al revés hacia el drop
    rev = crash(1.4)[::-1]
    fx.add(rev, drop - len(rev) / SR + 0.02, 0.55)

    # ---- 2. la marca: drop con campanas en Fa
    drums.add(crash(2.8), drop, 0.85)
    bass.add(kick(1.15), drop, 1.0)
    bass.add(bass_note(29, 1.8, 0.8), drop, 1.0)
    for j, nn in enumerate([77, 81, 84, 89]):
        lead.add(bell(nn, 1.8, 1.7), drop + j * 0.12, 0.42, pan=(-0.3, -0.1, 0.1, 0.3)[j])
    marca = bloques(drop, demo, ['F', 'C', 'Dm', 'Bb'])
    for name, a, b in marca:
        notes, root = AV_CHORDS[name]
        harm.add(pad_chord(notes + [notes[0] + 12], b - a + 0.2, 1900), a, 0.5)
        for st in (0, 6, 8, 14):
            tt = a + st * S
            if tt < b - 1e-6:
                bass.add(bass_note(root + (12 if st == 6 else 0), S * 1.6, 0.8), tt, 0.7)
    t, i = drop + 1.0, 0
    while t < demo - 1e-6:
        drums.add(shaker(), t, 0.4 if i % 2 else 0.22, pan=0.4)
        t += S
        i += 1

    # ---- groove (demo, «a tiempo», panel, beneficios, cierre)
    def groove(a, b, full=True, kick_g=0.95):
        i = 0
        while a + i * S < b - 1e-6:
            tt = a + i * S
            st = i % 16
            if st % 4 == 0:
                drums.add(kick(), tt, kick_g)
            if st in (4, 12):
                drums.add(clap(), tt, 0.8)
            if st in (2, 6, 10, 14):
                drums.add(hat(True), tt, 0.62, pan=0.2)
            elif full:
                drums.add(hat(False), tt, 0.42, pan=-0.2)
            drums.add(shaker(), tt + (0.012 if i % 2 else 0), 0.4 if i % 2 else 0.2, pan=0.4)
            i += 1

    def armonia(a, b, seq, stabs=True, bajo=True, corte=2100, pad_g=0.42):
        for name, x0, x1 in bloques(a, b, seq):
            notes, root = AV_CHORDS[name]
            harm.add(pad_chord(notes, x1 - x0 + 0.2, corte), x0, pad_g)
            if bajo:
                for st, iv in [(0, 0), (3, 0), (6, 7), (8, 0), (10, 12), (11, 0), (14, 7)]:
                    tt = x0 + st * S
                    if tt < x1 - 1e-6:
                        bass.add(bass_note(root + iv, S * (2 if st in (0, 8) else 1.4) + 0.05), tt, 0.9)
            if stabs:
                for st in (2, 6, 10, 14):
                    tt = x0 + st * S
                    if tt < x1 - 1e-6:
                        for j, nn in enumerate(notes):
                            harm.add(pluck(nn + 12, 0.3, 0.85), tt, 0.3, pan=(-0.35, 0.0, 0.35, 0.2)[j % 4])

    def arps(a, b, seq, gain=0.36):
        bl = bloques(a, b, seq)
        t, k = a, 0
        while t < b - 1e-6:
            name = next((nm for nm, x0, x1 in bl if x0 <= t < x1), seq[0])
            notes, _ = AV_CHORDS[name]
            sq = [notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[1] + 24]
            lead.add(marimba(sq[k % 4]), t, gain, pan=0.45 if k % 2 else -0.45)
            t += S
            k += 1

    PROG = ['F', 'C', 'Dm', 'Bb']
    groove(demo, alerta - 0.02)
    armonia(demo, alerta, PROG)
    arps(demo + 8.0, alerta - 0.02, PROG, 0.3)
    for k in range(4):                                            # relleno de caja antes de la alerta
        drums.add(snare(), alerta - 0.5 + k * S, 0.3 + 0.12 * k)

    # ---- 3. alerta: medio tiempo, Re menor filtrado y «sirena» suave en «rojo»
    for name, a, b in bloques(alerta, atiempo, ['Dm', 'Bb', 'Gm', 'A7']):
        notes, root = AV_CHORDS[name]
        harm.add(pad_chord(notes, b - a + 0.2, 900), a, 0.55)
        bass.add(bass_note(root, 1.0, 0.5), a, 0.85)
    t, i = alerta, 0
    while t < atiempo - 0.6 - 1e-6:
        if i % 8 == 0:
            drums.add(kick(0.9), t, 0.85)
        drums.add(hat(False), t + B / 2, 0.3, pan=-0.2)
        t += B / 2
        i += 1
    for j in range(3):
        for dt, nn in ((0.0, 81), (0.14, 82)):
            lead.add(pluck(nn, 0.16, 1.0), rojo + j * 0.32 + dt, 0.3, pan=0.15)
    t = atiempo - 0.6
    while t < atiempo - 1e-6:
        drums.add(snare(), t, 0.22 + 0.6 * (t - (atiempo - 0.6)))
        t += S / 2

    # ---- 4. «¡A tiempo!» y el panel
    drums.add(crash(2.4), atiempo, 0.75)
    for j, nn in enumerate([72, 77, 81, 84]):
        lead.add(bell(nn, 1.4, 1.6), atiempo + j * 0.07, 0.36, pan=(-0.25, -0.08, 0.08, 0.25)[j])
    groove(atiempo, benef)
    armonia(atiempo, benef, PROG)
    arps(panel, benef, PROG, 0.34)

    # ---- 5. beneficios: crece hacia la familia
    groove(benef, familia)
    armonia(benef, familia, ['Bb', 'C'])
    t = familia - 1.0
    while t < familia - 1e-6:
        drums.add(snare(), t, 0.25 + 0.55 * (t - (familia - 1.0)))
        t += S / 2

    # ---- 6. familia: cálido, sin bombo
    drums.add(crash(2.2), familia, 0.55)
    armonia(familia, cta, ['F', 'Bb', 'F', 'C'], stabs=False, bajo=False, corte=2300, pad_g=0.5)
    for name, a, b in bloques(familia, cta, ['F', 'Bb', 'F', 'C']):
        notes, root = AV_CHORDS[name]
        bass.add(bass_note(root, 1.8, 0.6), a, 0.7)
        t, k = a, 0
        while t < b - 1e-6:
            lead.add(pluck([notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[1] + 24][k % 4], 0.5, 0.7), t, 0.32, pan=0.3 if k % 2 else -0.3)
            t += B / 2
            k += 1
    t = familia
    while t < cta - 1e-6:
        drums.add(clap(), t + B, 0.32)
        drums.add(shaker(), t + B / 2, 0.25, pan=0.35)
        t += 2 * B

    # ---- 7. cierre
    groove(cta, final)
    armonia(cta, final, PROG)
    arps(cta + 2.0, final, PROG, 0.3)
    drums.add(crash(2.6), cta, 0.7)
    notes, root = AV_CHORDS['F']
    harm.add(pad_chord(notes + [72, 77], dur - final + 0.6, 2300), final, 0.66)
    bass.add(bass_note(root, 1.4, 0.8), final, 1.0)
    bass.add(kick(1.1), final, 1.0)
    drums.add(crash(3.0), final, 0.8)
    for j, nn in enumerate([77, 81, 84, 89]):
        lead.add(bell(nn, 2.4, 1.8), final + j * 0.06, 0.4, pan=(-0.3, -0.1, 0.1, 0.3)[j])

    # bombeo (sidechain) en los tramos con bombo
    pump = np.ones(n)
    for a, b in ((demo, alerta), (atiempo, familia), (cta, final)):
        for bt in np.arange(a, b - 1e-6, B):
            i = int(bt * SR)
            k = int(0.35 * SR)
            seg = 1 - 0.5 * np.exp(-np.arange(min(k, n - i)) / (0.07 * SR))
            pump[i:i + len(seg)] = np.minimum(pump[i:i + len(seg)], seg)
    bass.x *= pump[:, None]
    harm.x *= pump[:, None] ** 0.8

    # corte seco con el sello (todo lo del problema se apaga en ~60 ms)
    i0, i1 = int(cerrado * SR), int((cerrado + 0.06) * SR)
    for bus in (harm, bass, fx, drums):
        bus.x[i0:i1] *= np.linspace(1, 0, i1 - i0)[:, None]
        j1 = int((drop - 1.45) * SR)
        bus.x[i1:max(i1, j1)] *= 0.0
    mix = drums.x * 0.9 + bass.x * 0.95 + harm.x * 0.85 + lead.x * 0.8 + fx.x * 0.8
    mix = mix + reverb(mix, 1.2, 0.16)
    fade_n = int(1.4 * SR)
    end_i = int(dur * SR)
    mix[end_i - fade_n:end_i] *= np.linspace(1, 0, fade_n)[:, None] ** 1.5
    mix[end_i:] = 0
    return mix[: int(dur * SR)]


# =================================================================== música con SoundFont (serie APA 7)
# «Búho CEA te enseña – Normas APA 7» usa instrumentos muestreados reales (piano eléctrico, marimba, kalimba, cuerdas,
# metales, batería) de la SoundFont GeneralUser GS v2.0.3 (S. Christian Collins; uso libre, también comercial), tocados
# con TinySoundFont. La SoundFont no se versiona: se descarga en build/sf2/ (ver README).
SF2 = os.path.join(VIDEO, 'build', 'sf2', 'GeneralUser-GS.sf2')


class Banda:
    """Secuenciador mínimo sobre TinySoundFont: notas con tiempos en segundos y render offline a 48 kHz estéreo."""

    def __init__(self, transp=0):
        self.canales = {}
        self.ev = []
        self.transp = transp            # semitonos (la batería no se transpone)

    def canal(self, ch, banco, preset, vol=100, pan=64, drums=False):
        self.canales[ch] = (banco, preset, vol, pan, drums)

    def nota(self, ch, t, key, vel, dur):
        if dur <= 0.005:
            return
        if self.transp and not self.canales.get(ch, (0, 0, 0, 0, False))[4]:
            key += self.transp
        vel = int(max(1, min(127, round(vel))))
        self.ev.append((max(0.0, t), 1, ch, int(key), vel))
        self.ev.append((max(0.0, t) + dur, 0, ch, int(key), 0))

    def acorde(self, ch, t, keys, vel, dur, strum=0.0):
        for j, k in enumerate(keys):
            self.nota(ch, t + j * strum, k, vel, dur - j * strum)

    def render(self, dur):
        import tinysoundfont
        if not os.path.exists(SF2):
            raise SystemExit(f'Falta la SoundFont {SF2} (ver README: «Música de la serie APA 7»).')
        syn = tinysoundfont.Synth(samplerate=SR)
        sf = syn.sfload(SF2)
        for ch, (banco, preset, vol, pan, drums) in self.canales.items():
            syn.program_select(ch, sf, banco, preset, is_drums=drums)
            syn.control_change(ch, 7, vol)
            syn.control_change(ch, 10, pan)
        n = int(dur * SR)
        out = np.zeros((n, 2), dtype=np.float64)
        pos = 0
        for t, kind, ch, key, vel in sorted(self.ev, key=lambda e: (e[0], e[1])):
            i = min(n, int(round(t * SR)))
            if i > pos:
                out[pos:i] = np.frombuffer(syn.generate(i - pos), dtype=np.float32).reshape(-1, 2)
                pos = i
            if kind:
                syn.noteon(ch, key, vel)
            else:
                syn.noteoff(ch, key)
        if pos < n:
            out[pos:] = np.frombuffer(syn.generate(n - pos), dtype=np.float32).reshape(-1, 2)
        return out


def _rms_db(x, a=0.0, b=None):
    i0, i1 = int(a * SR), int((b if b is not None else len(x) / SR) * SR)
    seg = x[i0:i1]
    return 20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-12)


# acordes: (raíz del bajo, voicing de piano en la octava central)
APA_ACORDES = {
    'F': (41, [57, 60, 65, 69]), 'C': (36, [55, 60, 64, 67]), 'Dm': (38, [57, 62, 65, 69]), 'Bb': (34, [58, 62, 65, 70]),
    'Am': (45, [57, 60, 64, 69]), 'Gm': (43, [58, 62, 67, 70]), 'A': (45, [57, 61, 64, 69]),
}
# motivo de kalimba (un compás de 4 tiempos por acorde): (tiempo, nota, duración en tiempos)
APA_MOTIVO = {
    'F': [(0, 69, .5), (.5, 72, .5), (1, 77, 1), (2, 76, .5), (2.5, 72, .5), (3, 69, 1)],
    'C': [(0, 67, .5), (.5, 72, .5), (1, 76, 1), (2, 74, .5), (2.5, 72, .5), (3, 67, 1)],
    'Dm': [(0, 69, .5), (.5, 74, .5), (1, 77, 1), (2, 76, .5), (2.5, 74, .5), (3, 69, 1)],
    'Bb': [(0, 70, .5), (.5, 74, .5), (1, 77, 1), (2, 74, .5), (2.5, 72, .5), (3, 70, 1)],
}


def build_music_apa7(dur, marks):
    """Música de «Búho CEA te enseña – Normas APA 7» (120 BPM) con instrumentos reales de la SoundFont GeneralUser GS.

    Marcas (cues.json → marks): drop, intro, e1…eN (cada sección), cierre, confeti, logo; opcionales: alto (golpe
    orquestal del gancho), stop (corte seco antes de la primera sección), comenta + cta (respiro de la invitación a
    comentar: la batería baja y vuelve con platillo en la llamada final), tono (transposición en semitonos) y lead
    (programa GM del motivo). Cada video de la serie usa la misma canción con su propio tono y su propio instrumento
    para el motivo: identidad de serie, color propio.

    Gancho en Re menor: cuerdas, pizzicato que crece, golpe orquestal en «¡Alto!», pulso de bombo y redoble de timbal;
    platillo al revés y «drop» en Fa mayor con el «5 errores» (batería pop, bajo sintetizado, piano eléctrico a
    contratiempo, marimba y el motivo de kalimba). Corte seco en «el quinto error» (timbal) y vuelta a la base. Bajo la
    explicación de cada error, una base liviana (Fa–Do–Rem–Sib) con un color distinto por error y redoble de toms +
    platillo en cada cambio. Estribillo con palmas, metales y glockenspiel en el cierre; acorde final de Fa con piano,
    cuerdas y glockenspiel en el logo.
    """
    B = 0.5
    S16 = B / 4
    g = lambda k: float(marks[k])
    drop = g('drop')
    g0 = drop                                       # el compás arranca con el «drop» del gancho
    q = lambda t: g0 + round((t - g0) / B) * B      # tiempo de pulso más cercano
    alto = g('alto') if 'alto' in marks else None
    intro = g('intro')
    stop = q(g('stop')) if 'stop' in marks else None
    fin_drop = stop if stop is not None else q(intro)
    retoma = stop + B if stop is not None else fin_drop
    claves_e = sorted((k for k in marks if re.fullmatch(r'e\d+', k)), key=lambda k: int(k[1:]))
    errores = [q(g(k)) for k in claves_e]
    coro = q(g('cierre'))
    confeti = q(g('confeti'))
    final = q(g('logo'))
    comenta = q(g('comenta')) if 'comenta' in marks else None
    cta = q(g('cta')) if 'cta' in marks else None
    tono, lead = int(marks.get('tono', 0)), int(marks.get('lead', 108))

    bat, grav, tecl, mel, fx = Banda(), Banda(tono), Banda(tono), Banda(tono), Banda(tono)
    bat.canal(9, 128, 0, 110, 64, drums=True)                      # Standard kit
    grav.canal(0, 0, 38, 110, 64)                                   # Synth Bass 1
    tecl.canal(0, 0, 4, 105, 50)                                    # Tine EP
    tecl.canal(1, 0, 89, 80, 64)                                    # Warm Pad
    tecl.canal(2, 0, 48, 92, 64)                                    # Strings
    tecl.canal(3, 0, 0, 100, 64)                                    # Grand Piano (final)
    mel.canal(0, 0, 12, 96, 84)                                     # Marimba
    mel.canal(1, 0, lead, 100, 72)                                  # Kalimba (o el motivo propio del video)
    mel.canal(2, 0, 45, 100, 44)                                    # Pizzicato
    mel.canal(3, 0, 9, 80, 70)                                      # Glockenspiel
    mel.canal(4, 0, 61, 96, 60)                                     # Brass Section
    fx.canal(0, 0, 55, 110, 64)                                     # Orchestra Hit
    fx.canal(1, 0, 47, 110, 64)                                     # Timpani

    def acordes(a, b, prog, paso, origen):
        out, i = [], int(np.floor((a - origen) / paso + 1e-9))
        while True:
            t0 = origen + i * paso
            s0, s1 = max(a, t0), min(b, t0 + paso)
            if s0 >= b - 1e-9:
                return out
            if s1 > s0 + 1e-6:
                out.append((s0, s1, prog[i % len(prog)], t0))
            i += 1

    def pasos(a, b):
        k0 = int(np.ceil((a - g0) / S16 - 1e-6))
        k1 = int(np.ceil((b - g0) / S16 - 1e-6))
        for k in range(k0, k1):
            yield k, g0 + k * S16, k % 16

    PROG = ['F', 'C', 'Dm', 'Bb']
    CORO = ['Bb', 'C', 'F', 'C', 'Dm', 'Bb', 'Gm', 'C']

    # ---------------------------------------------------------------- partes
    def bateria(a, b, estilo):
        for k, t, p in pasos(a, b):
            compas = (k // 16) % 2
            if estilo == 'full':
                if p % 4 == 0:
                    bat.nota(9, t, 36, (112, 100, 108, 100)[p // 4], 0.2)
                if p in (4, 12):
                    bat.nota(9, t, 38, 86, 0.2); bat.nota(9, t, 39, 98, 0.2)
                if p == 14:
                    bat.nota(9, t, 46, 74, 0.25)
                elif p % 2 == 0:
                    bat.nota(9, t, 42, 84 if p % 4 == 2 else 66, 0.1)
                bat.nota(9, t, 82, 50 if p % 2 else 34, 0.1)
            elif estilo == 'medio':
                if p % 4 == 0:
                    bat.nota(9, t, 36, 96 if p in (0, 8) else 82, 0.2)
                if p in (4, 12):
                    bat.nota(9, t, 39, 82, 0.2)
                if p % 2 == 0:
                    bat.nota(9, t, 42, 70 if p % 4 == 2 else 52, 0.1)
                bat.nota(9, t, 82, 42 if p % 2 else 28, 0.1)
            elif estilo == 'verso':
                if p == 0 or p == 8 or (p == 10 and compas):
                    bat.nota(9, t, 36, 100 if p == 0 else 84 if p == 8 else 66, 0.2)
                if p in (4, 12):
                    bat.nota(9, t, 37, 72, 0.15)
                if p == 12:
                    bat.nota(9, t, 39, 56, 0.2)
                if p % 2 == 0:
                    bat.nota(9, t, 42, 60 if p % 4 == 2 else 44, 0.1)
                bat.nota(9, t, 82, 38 if p % 2 else 24, 0.1)

    def bajo(a, b, prog, paso, origen, estilo):
        for s0, s1, name, _ in acordes(a, b, prog, paso, origen):
            root = APA_ACORDES[name][0]
            for k, t, p in pasos(s0, s1):
                if estilo == 'ochos' and p % 2 == 0:
                    up = p in (6, 14)
                    grav.nota(0, t, root + (12 if up else 0), 96 if p % 4 == 0 else 80 if up else 74, S16 * 1.7)
                elif estilo == 'negras' and (p % 4 == 0 or p == 14):
                    grav.nota(0, t, root + (12 if p == 14 else 0), 88 if p % 4 == 0 else 64, B * (0.85 if p != 14 else 0.4))

    def piano_e(a, b, prog, paso, origen, estilo, vel=70):
        for s0, s1, name, _ in acordes(a, b, prog, paso, origen):
            v = APA_ACORDES[name][1]
            if estilo == 'stabs':
                for k, t, p in pasos(s0, s1):
                    if p % 4 == 2:
                        tecl.acorde(0, t, v, vel, 0.17)
            else:
                tecl.acorde(0, s0, v, vel, s1 - s0 - 0.04, strum=0.012)
                if s1 - s0 >= 1.9:
                    tecl.acorde(0, s0 + (s1 - s0) / 2, v[1:], vel * 0.78, (s1 - s0) / 2 - 0.04, strum=0.012)

    def pad(a, b, prog, paso, origen, vel=46, ch=1, banda=None):
        for s0, s1, name, _ in acordes(a, b, prog, paso, origen):
            root, v = APA_ACORDES[name]
            (banda or tecl).acorde(ch, s0, [root + 12] + v[:3], vel, s1 - s0 + 0.05)

    def arpegio(a, b, prog, paso, origen, ch=0, vel=74, ochos=False, banda=None):
        orden = [0, 1, 2, 3, 2, 1, 0, 1]
        for s0, s1, name, _ in acordes(a, b, prog, paso, origen):
            v = APA_ACORDES[name][1]
            tonos = [v[1] + 12, v[2] + 12, v[3] + 12, v[1] + 24] if ch == 0 else [v[0] + 12, v[1] + 12, v[2] + 12, v[3] + 12]
            for k, t, p in pasos(s0, s1):
                if ochos and p % 2:
                    continue
                (banda or mel).nota(ch, t, tonos[orden[p % 8]], vel + (8 if p % 4 == 0 else 0), S16 * (2.2 if ochos else 1.4))

    def motivo(a, b, prog, paso, origen, vel=84, ch=1, octava=0):
        for s0, s1, name, t0 in acordes(a, b, prog, paso, origen):
            for bt, nn, bd in APA_MOTIVO[name]:
                t = t0 + bt * B
                if s0 - 1e-6 <= t < s1 - 1e-6:
                    mel.nota(ch, t, nn + octava, vel + (6 if bt in (0, 1) else 0), min(bd * B * 0.95, s1 - t))

    def fill(t_cambio, vel=88):
        for j, nn in enumerate([50, 48, 47, 45]):
            bat.nota(9, t_cambio - (4 - j) * S16, nn, vel + j * 4, 0.2)

    def platillo(t, vel=104):
        bat.nota(9, t, 49, vel, 1.5)
        bat.nota(9, t, 36, 112, 0.2)

    # ---------------------------------------------------------------- 1) gancho en Re menor
    hook = ([(0.12, drop - 2.0, 'Dm'), (drop - 2.0, drop - 1.0, 'Bb'), (drop - 1.0, drop - 0.03, 'A')] if drop >= 2.4
            else [(0.12, drop - 0.8, 'Bb'), (drop - 0.8, drop - 0.03, 'A')])
    cuerdas = {'Dm': [50, 57, 62, 65], 'Bb': [46, 58, 62, 65], 'A': [45, 57, 61, 64]}
    pz = {'Dm': [50, 62, 57, 62, 53, 62, 57, 62], 'Bb': [46, 58, 53, 58], 'A': [45, 57, 52, 57]}
    for a, b, name in hook:
        tecl.acorde(2, a, cuerdas[name], {'Dm': 68, 'Bb': 80, 'A': 96}[name], b - a)
        grav.nota(0, a, APA_ACORDES[name][0], 70, b - a - 0.05)
    m = 1
    while drop - m * 0.25 > 0.3:
        t = drop - m * 0.25
        name = next(nm for a, b, nm in hook if a - 1e-6 <= t < b + 0.03)
        seq = pz[name]
        i = int(round((t - g0) / 0.25)) % len(seq)
        mel.nota(2, t, seq[i], 52 + 50 * (t / drop), 0.22)
        m += 1
    if alto is not None:
        fx.acorde(0, alto - 0.01, [50, 62, 65, 69], 122, 0.7)      # golpe orquestal en la alerta del gancho
    for j in range(4):
        if drop - 2.0 + j * B > 0.1:
            bat.nota(9, drop - 2.0 + j * B, 36, 72 + j * 9, 0.2)    # pulso de bombo hacia el «drop»
    tt = drop - 1.25
    while tt < drop - 0.05:
        fx.nota(1, tt, 45, 30 + 80 * (1 - (drop - tt) / 1.25), 0.1)   # redoble de timbal
        tt += 0.0625

    # ---------------------------------------------------------------- 2) «drop» en Fa con el «5 errores»
    platillo(drop, 116)
    fx.acorde(0, drop, [53, 65, 69, 72], 112, 0.8)
    bateria(drop, fin_drop, 'full')
    bajo(drop, fin_drop, PROG, 2.0, g0, 'ochos')
    piano_e(drop, fin_drop, PROG, 2.0, g0, 'stabs', 74)
    pad(drop, fin_drop, PROG, 2.0, g0, 44)
    arpegio(drop, intro, PROG, 2.0, g0, vel=70)
    motivo(drop, min(q(intro) + 2.0, errores[0]), PROG, 2.0, g0, vel=88)
    # ---- corte seco (si el video lo pide) y vuelta a la base
    if stop is not None:
        fx.nota(1, stop, 41, 118, 0.6)
        tecl.acorde(2, stop, [34, 46, 53, 58], 104, 0.42)
        grav.nota(0, stop, 34, 110, 0.4)
    bateria(retoma, errores[0], 'medio')
    bajo(retoma, errores[0], PROG, 2.0, g0, 'ochos')
    piano_e(retoma, errores[0], PROG, 2.0, g0, 'stabs', 66)
    pad(retoma, errores[0], PROG, 2.0, g0, 42)
    arpegio(retoma, errores[0], PROG, 2.0, g0, vel=58, ochos=True)

    # ---------------------------------------------------------------- 3) los cinco errores (base liviana)
    lim = errores + [coro]
    ult = len(errores) - 1
    for i in range(len(errores)):
        a, b = lim[i], lim[i + 1]
        if b - a < 0.2:
            continue
        fill(a, 84)
        platillo(a, 92)
        bateria(a, b, 'verso')
        bajo(a, b, PROG, 2.0, g0, 'negras')
        piano_e(a, b, PROG, 2.0, g0, 'sostenido', 58)
        pad(a, b, PROG, 2.0, g0, 40)
        if i == ult and ult >= 1:
            motivo(a, b, PROG, 2.0, g0, vel=60)
            pad(a, b, PROG, 2.0, g0, 46, ch=2)
            continue
        if i % 4 in (1, 3):
            arpegio(a, b, PROG, 2.0, g0, vel=56, ochos=True)
        if i % 4 in (2, 3):
            arpegio(a, b, PROG, 2.0, g0, ch=2, vel=58, ochos=True)

    # ---------------------------------------------------------------- 4) estribillo del cierre
    fill(coro, 96)
    platillo(coro, 108)
    platillo(confeti, 112)
    if comenta is not None and cta is not None and cta > comenta + 1.0:
        # invitación a comentar: la batería baja (sin bombo a negras) y vuelve con todo en la llamada final
        bateria(coro, comenta, 'full')
        bateria(comenta, cta, 'medio')
        fill(cta, 96)
        platillo(cta, 104)
        bateria(cta, final, 'full')
    else:
        bateria(coro, final, 'full')
    bajo(coro, final, CORO, 1.0, coro, 'ochos')
    piano_e(coro, final, CORO, 1.0, coro, 'stabs', 76)
    pad(coro, final, CORO, 1.0, coro, 48)
    arpegio(coro, final, CORO, 1.0, coro, vel=70)
    for s0, s1, name, _ in acordes(coro, final, CORO, 1.0, coro):
        root, v = APA_ACORDES[name]
        mel.acorde(4, s0, [root + 24] + v[:3], 90, 0.3)
        mel.acorde(4, s0 + 0.75, [root + 24] + v[:3], 72, 0.18)
        tonos = [v[1] + 12, v[2] + 12, v[3] + 12, v[2] + 12]
        for j in range(4):
            if s0 + j * B < s1 - 1e-6:
                mel.nota(1, s0 + j * B, tonos[j], 86 if j == 0 else 76, B * 0.9)
                mel.nota(3, s0 + j * B, tonos[j] + 12, 46, B * 0.6)

    # ---------------------------------------------------------------- 5) acorde final con el logo
    larga = dur - final + 0.5
    platillo(final, 108)
    fx.acorde(0, final, [53, 65, 69, 72], 96, 0.9)
    tecl.acorde(3, final, [41, 53, 60, 65, 69, 72], 96, larga, strum=0.015)
    tecl.acorde(2, final, [53, 60, 65, 69], 80, larga)
    tecl.acorde(1, final, [53, 60, 65, 69], 52, larga)
    grav.nota(0, final, 41, 104, 2.6)
    for j, nn in enumerate([77, 81, 84, 89, 93]):
        mel.nota(3, final + 0.05 + j * 0.09, nn, 86 - j * 4, 2.2)
    for j, nn in enumerate([65, 69, 72, 77]):
        mel.nota(1, final + 0.6 + j * 0.18, nn, 70, 1.6)

    # ---------------------------------------------------------------- render, balance y mezcla
    n = int(dur * SR) + SR
    D, G, K, M, X = (b.render(n / SR) for b in (bat, grav, tecl, mel, fx))
    # balance automático de cada grupo (RMS en la parte con base)
    for x, objetivo in ((D, -21.0), (G, -22.5), (K, -24.0), (M, -24.5)):
        x *= 10 ** ((objetivo - _rms_db(x, drop, final)) / 20)
    X *= 10 ** ((-5.0 - 20 * np.log10(np.max(np.abs(X)) + 1e-9)) / 20)
    # platillo al revés hacia el «drop» y hacia el estribillo (sintetizado, para que termine justo en el golpe)
    rev = crash(1.6)[::-1]
    for t_hit, gn in ((drop, 0.6), (coro, 0.45)):
        i0 = int((t_hit - len(rev) / SR + 0.02) * SR)
        if i0 > 0:
            st = np.stack([rev, rev], axis=1)
            X[i0:i0 + len(rev)] += st[: max(0, min(len(rev), len(X) - i0))] * gn
    # bombeo (sidechain) suave en los tramos con bombo a negras
    pump = np.ones(n)
    for a, b in ((drop, fin_drop), (retoma, errores[0]), (coro, final)):
        for bt in np.arange(a, b - 1e-6, B):
            i = int(bt * SR)
            k = int(0.36 * SR)
            seg = 1 - 0.42 * np.exp(-np.arange(min(k, n - i)) / (0.08 * SR))
            pump[i:i + len(seg)] = np.minimum(pump[i:i + len(seg)], seg)
    G *= pump[:, None]
    K *= pump[:, None] ** 0.7
    # intensidad por sección (la base baja bajo la explicación de los errores)
    env = np.ones(n)
    tt = np.arange(n) / SR
    def tramo(a, b, v, r=0.35):
        w = np.clip(np.minimum((tt - a) / r + 1, (b - tt) / r + 1), 0, 1)
        env[:] = env * (1 - w) + v * w
    tramo(intro + 0.3, errores[0], 0.86)
    tramo(errores[0] + 0.4, coro - 0.1, 0.74)
    K = K + reverb(K, 1.7, 0.2)
    M = M + reverb(M, 1.5, 0.2)
    D = D + reverb(D, 0.8, 0.06)
    X = X + reverb(X, 2.2, 0.24)
    mix = (D + G * 0.95 + K * 0.9 + M * 0.9) * env[:, None] + X * 0.8
    mix *= 10 ** ((-19.0 - _rms_db(mix, drop, final)) / 20)
    fade_n = int(1.5 * SR)
    end_i = int(dur * SR)
    mix[end_i - fade_n:end_i] *= np.linspace(1, 0, fade_n)[:, None] ** 1.6
    mix[end_i:] = 0
    return mix[: int(dur * SR)]


# Música por tipo de video: los proyectos *-negocios usan la misma que su par; cea-jurado2-* la de «El jurado pregunta – Nivel 2»;
# el resto de cea-* la de GROUP CEA.
KIND = ('avimax' if PROJECT.startswith('avimax') else 'cea-jurado3' if PROJECT.startswith('cea-jurado3') else 'cea-jurado2' if PROJECT.startswith('cea-jurado2') else 'cea-apa7' if PROJECT.startswith('cea-apa7') else 'cea' if PROJECT.startswith('cea')
        else 'tutorial' if PROJECT.startswith('tutorial') else 'anuncio')
MUSIC = {'anuncio': lambda dur, marks: build_music(dur, marks),
         'tutorial': lambda dur, marks: build_music_tutorial(dur, marks),
         'cea': lambda dur, marks: build_music_cea(dur, marks),
         'cea-jurado2': lambda dur, marks: build_music_jurado2(dur, marks),
         'cea-jurado3': lambda dur, marks: build_music_jurado3(dur, marks),
         'avimax': lambda dur, marks: build_music_avimax(dur, marks),
         'cea-apa7': lambda dur, marks: build_music_apa7(dur, marks)}

SFX = {
    'whoosh': sfx_whoosh, 'swoosh_up': sfx_swoosh_up, 'swipe': sfx_swipe, 'pop': sfx_pop,
    'pop_big': lambda c: sfx_pop(c, True), 'tap': sfx_tap, 'boing': sfx_boing, 'scribble': sfx_scribble,
    'riser': sfx_riser, 'impact': sfx_impact, 'shimmer': sfx_shimmer, 'mic_on': sfx_mic_on,
    'success': sfx_success, 'success_small': lambda c: sfx_success(c, True), 'confetti': sfx_confetti,
    'ticks': sfx_ticks, 'paper': sfx_paper, 'focus': sfx_focus, 'shutter': sfx_shutter, 'scan': sfx_scan,
    'typing': sfx_typing, 'coins': sfx_coins, 'blip': sfx_blip, 'logo': sfx_logo,
    'step': lambda c: sfx_step(c),
    # Nivel 3 (meme)
    'boom': sfx_boom, 'buzzer': sfx_buzzer, 'crickets': sfx_crickets, 'scratch': sfx_scratch, 'rewind': sfx_rewind,
    'freeze': sfx_freeze, 'heartbeat': sfx_heartbeat, 'whistle': sfx_whistle, 'ding': sfx_ding, 'error': sfx_error,
    'sirena': sfx_sirena,
    # aperturas de los videos 3 a 10
    'tv_off': sfx_tv_off, 'noticia': sfx_noticia, 'mecha': sfx_mecha, 'snap': sfx_snap, 'millon': sfx_millon,
    'fantasma': sfx_fantasma,
}


# ------------------------------------------------------------------- mezcla
def follower(x, attack=0.015, release=0.25):
    """Envolvente con ataque/relajación (x ≥ 0)."""
    a = np.exp(-1 / (attack * SR))
    r = np.exp(-1 / (release * SR))
    # procesamiento por bloques para velocidad: envolvente RMS a 1 kHz y luego interpolación
    hop = 48
    m = len(x) // hop
    rms = np.sqrt(np.mean(x[: m * hop].reshape(m, hop) ** 2, axis=1) + 1e-12)
    a2, r2 = a ** hop, r ** hop
    env = np.zeros(m)
    v = 0.0
    for i in range(m):
        c = a2 if rms[i] > v else r2
        v = c * v + (1 - c) * rms[i]
        env[i] = v
    return np.interp(np.arange(len(x)), np.arange(m) * hop + hop / 2, env)


def limiter(x, ceiling=0.89, look=0.004, release=0.08):
    peak = np.max(np.abs(x), axis=1)
    k = int(look * SR)
    # pico máximo en ventana de anticipación
    from scipy.ndimage import maximum_filter1d
    pk = maximum_filter1d(peak, size=2 * k + 1)
    g = np.minimum(1.0, ceiling / np.maximum(pk, 1e-9))
    # suavizado de la ganancia (relajación)
    hop = 24
    m = len(g) // hop + 1
    gb = np.array([g[i * hop:(i + 1) * hop].min() if i * hop < len(g) else 1 for i in range(m)])
    r = np.exp(-hop / (release * SR))
    out = np.zeros(m)
    v = 1.0
    for i in range(m):
        v = gb[i] if gb[i] < v else r * v + (1 - r) * gb[i]
        out[i] = v
    gs = np.repeat(out, hop)[: len(g)]
    gs = np.minimum(gs, g)
    return x * gs[:, None]


def limiter_tp(x, tp, ceiling, look=0.003, release=0.09):
    """Limitador por bloques usando el pico real por muestra (tp)."""
    from scipy.ndimage import maximum_filter1d, minimum_filter1d
    k = int(look * SR)
    pk = maximum_filter1d(tp, size=2 * k + 1)
    g = np.minimum(1.0, ceiling / np.maximum(pk, 1e-9))
    g = minimum_filter1d(g, size=2 * k + 1)
    # relajación exponencial (por bloques de 16 muestras)
    hop = 16
    m = (len(g) + hop - 1) // hop
    gb = np.pad(g, (0, m * hop - len(g)), constant_values=1).reshape(m, hop).min(axis=1)
    r = np.exp(-hop / (release * SR))
    out = np.empty(m)
    v = 1.0
    for i in range(m):
        v = gb[i] if gb[i] < v else r * v + (1 - r) * gb[i]
        out[i] = v
    gs = np.minimum(np.repeat(out, hop)[: len(g)], g)
    # suavizado de ataque para evitar clics
    gs = np.convolve(gs, np.ones(k) / k, mode='same')
    gs = np.minimum(gs, 1.0)
    return x * gs[:, None]


def main():
    tl = json.load(open(os.path.join(BUILD, 'timeline.json')))
    cues = json.load(open(os.path.join(BUILD, 'cues.json')))
    dur = tl['duration']
    marks = cues['marks']
    n = int(round(dur * SR))

    sr_v, v = wavfile.read(os.path.join(BUILD, 'voice.wav'))
    assert sr_v == SR, sr_v
    v = v.astype(np.float64)
    if v.ndim > 1:
        v = v.mean(axis=1)
    v = np.pad(v, (0, max(0, n - len(v))))[:n]

    print(f'[{PROJECT}] · música…')
    music = MUSIC[KIND](dur, marks)
    music = np.pad(music, ((0, max(0, n - len(music))), (0, 0)))[:n]

    print('· efectos…')
    sfx = Bus(n + SR)
    for c in cues['cues']:
        fn = SFX.get(c['type'])
        if fn is None:
            print('  (sin síntesis para', c['type'], ')')
            continue
        y = fn(c)
        sfx.add(y, c['t'], c.get('gain', 1.0), c.get('pan', 0.0))
    sfx_x = sfx.x[:n]
    sfx_x = sfx_x + reverb(sfx_x, 0.8, 0.12)

    print('· mezcla…')
    # Voz: leve compresión y presencia
    venv = follower(v, 0.005, 0.12)
    thr = 10 ** (-24 / 20)
    gr = np.where(venv > thr, (venv / thr) ** (-(1 - 1 / 2.5)), 1.0)
    vc = v * gr
    vc = vc + sos_filter(vc, 'bandpass', [2500, 6000]) * 0.18
    vc *= 10 ** (3 / 20)
    voice_st = np.stack([vc, vc], axis=1)

    # Ducking: música baja ~9 dB y efectos ~4 dB cuando hay voz
    ve = follower(v, 0.02, 0.35)
    act = np.clip((20 * np.log10(ve + 1e-9) + 46) / 14, 0, 1)
    duck_m = 10 ** (-9.5 * act / 20)
    duck_s = 10 ** (-4 * act / 20)

    music_gain = {'anuncio': 0.42, 'tutorial': 0.70, 'cea': 0.60, 'cea-jurado2': 0.62, 'cea-jurado3': 0.62, 'avimax': 0.38,
                  'cea-apa7': 0.6}[KIND]
    if marks.get('soft'):
        music_gain *= 0.85          # música aún más por debajo de la voz
    music_gain *= float(marks.get('musicGain', 1.0))   # ajuste por proyecto (p. ej. promo más enérgica)
    mix = voice_st * 1.0 + music * music_gain * duck_m[:, None] + sfx_x * 0.62 * duck_s[:, None]
    mix[: int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))[:, None]

    ff = ffmpeg_exe()

    def measure(path):
        r = subprocess.run([ff, '-hide_banner', '-nostats', '-i', path, '-af',
                            'loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json', '-f', 'null', '-'],
                           capture_output=True, text=True)
        txt = r.stderr
        return json.loads(txt[txt.rindex('{'): txt.rindex('}') + 1])

    # 1) medir sonoridad sin limitar y llevar a −14 LUFS
    tmp = os.path.join(BUILD, 'mix_raw.wav')
    wavfile.write(tmp, SR, mix.astype(np.float32))
    m0 = measure(tmp)
    gain_db = -14.0 - float(m0['input_i'])
    mix *= 10 ** (gain_db / 20)
    # 2) limitador con detección de pico real (sobremuestreo 4×)
    for _ in range(3):
        up = signal.resample_poly(mix, 4, 1, axis=0)
        tp = np.max(np.abs(up).reshape(-1, 4, 2).max(axis=1), axis=1)
        if tp.max() <= 10 ** (-1.2 / 20):
            break
        mix = limiter_tp(mix, tp, 10 ** (-1.4 / 20))
    out = os.path.join(BUILD, 'mix_master.wav')
    wavfile.write(out, SR, mix.astype(np.float32))
    wavfile.write(os.path.join(BUILD, 'stem_music.wav'), SR, (music * music_gain * duck_m[:, None]).astype(np.float32))
    wavfile.write(os.path.join(BUILD, 'stem_sfx.wav'), SR, (sfx_x * 0.62 * duck_s[:, None]).astype(np.float32))
    wavfile.write(os.path.join(BUILD, 'stem_voice.wav'), SR, voice_st.astype(np.float32))
    m1 = measure(out)
    print(f"  antes: {float(m0['input_i']):.2f} LUFS → ganancia {gain_db:+.2f} dB")
    print('  final: I={input_i} LUFS  TP={input_tp} dBTP  LRA={input_lra}'.format(**m1))
    print('✔', out)


if __name__ == '__main__':
    main()
