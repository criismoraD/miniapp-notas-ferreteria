"""Analiza silencios de un WAV (para cortar la locución por frases)."""
import sys, numpy as np
from scipy.io import wavfile

def load(path):
    sr, x = wavfile.read(path)
    x = x.astype(np.float32)
    if x.ndim > 1: x = x.mean(axis=1)
    x /= 32768.0
    return sr, x

def envelope(x, sr, win=0.01):
    n = int(sr*win)
    m = len(x)//n
    fr = x[:m*n].reshape(m, n)
    return np.sqrt((fr**2).mean(axis=1) + 1e-12)

def silences(x, sr, thr_db=-42, min_len=0.06):
    env = envelope(x, sr)
    db = 20*np.log10(env/ (env.max()+1e-9))
    quiet = db < thr_db
    out = []; i = 0; N = len(quiet)
    while i < N:
        if quiet[i]:
            j = i
            while j < N and quiet[j]: j += 1
            if (j-i)*0.01 >= min_len: out.append((i*0.01, j*0.01))
            i = j
        else: i += 1
    return out, len(x)/sr

if __name__ == '__main__':
    for p in sys.argv[1:]:
        sr, x = load(p)
        s, dur = silences(x, sr)
        print(f'== {p}  dur={dur:.2f}s  peak={np.abs(x).max():.3f}')
        for a, b in s:
            print(f'   silence {a:6.2f} -> {b:6.2f}  ({(b-a)*1000:4.0f} ms)')
