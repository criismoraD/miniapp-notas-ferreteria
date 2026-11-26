#!/usr/bin/env python3
"""Parches de pico (boca abierta / cerrada) para el búho de GROUP CEA.

Cada expresión `assets/cea/buho/<nombre>.png` tiene su variante de boca generada con IA a partir de ella
(misma cara, solo cambia el pico). Este script:
  1. alinea la variante con el PNG original (escala, traslación y giro leve; optimiza la diferencia sobre
     la cara sin contar el pico),
  2. detecta el pico (amarillo-naranja) y el interior de la boca (rojo/rosado) en ambas imágenes,
  3. corrige el color con un anillo alrededor del pico,
  4. guarda solo el parche del pico con borde suave: assets/cea/buho/boca/<nombre>.png
     y su posición en assets/cea/buho/boca/boca.json.
Así la cara es idéntica píxel a píxel y el cambio de boca se puede interpolar sin «doble cara».

Uso:  python tools/buho_boca.py abierta curioso guino …   (la variante tiene la boca abierta)
      python tools/buho_boca.py cerrada feliz sorprendido … (la variante tiene la boca cerrada)
Crudos: build/tmp/boca_raw/<nombre>.png (IA, fondo blanco) · entrada usada: build/tmp/boca_in/<nombre>.png
(el PNG original en un lienzo blanco de 900 px, con el búho en (70, 90)).
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage, optimize

ROOT = Path(__file__).resolve().parent.parent
BUHO = ROOT / 'assets' / 'cea' / 'buho'
OUT = BUHO / 'boca'
RAW = ROOT / 'build' / 'tmp' / 'boca_raw'
QA = ROOT / 'build' / 'tmp' / 'boca_qa'
IN_CANVAS, IN_OFF = 900, (90, 70)        # (fila, columna) del búho en la entrada de 900 px


def hsv(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    rc = (mx == r) & m
    gc = (mx == g) & m & ~rc
    bc = m & ~rc & ~gc
    h[rc] = ((g - b)[rc] / d[rc]) % 6
    h[gc] = ((b - r)[gc] / d[gc]) + 2
    h[bc] = ((r - g)[bc] / d[bc]) + 4
    h *= 60
    s = np.where(mx > 1e-6, d / np.maximum(mx, 1e-6), 0)
    return h, s, mx


def beak_mask(rgb, center=(475, 380)):
    """Pico (amarillo-naranja) + interior de la boca (rojo/rosado oscuro) cerca del centro de la cara."""
    h, s, v = hsv(rgb)
    yy, xx = np.mgrid[0:rgb.shape[0], 0:rgb.shape[1]]
    zone = (yy > 385) & (yy < 660) & (xx > 270) & (xx < 495)
    beak = zone & (h >= 24) & (h <= 58) & (s > 0.42) & (v > 0.42)
    lab, n = ndimage.label(beak)
    if n == 0:
        raise RuntimeError('no se encontró el pico')
    best, bd = 0, 1e9
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i)
        if len(ys) < 400:
            continue
        dist = np.hypot(ys.mean() - center[0], xs.mean() - center[1])
        if dist < bd:
            best, bd = i, dist
    beak = lab == best
    mouth = zone & (((h < 22) | (h > 325)) & (s > 0.28) & (v > 0.18))
    near = ndimage.binary_dilation(beak, iterations=10)
    lab2, n2 = ndimage.label(mouth)
    keep = np.zeros_like(mouth)
    for i in range(1, n2 + 1):
        comp = lab2 == i
        if (comp & near).any() and comp.sum() > 30:
            keep |= comp
    return ndimage.binary_fill_holes(beak | keep), beak


def warp(img, s, tx, ty, th, shape, order=1):
    """img (G) muestreada en coordenadas de A: g = s·R(th)·a + (ty, tx)."""
    c, sn = np.cos(th), np.sin(th)
    mat = s * np.array([[c, -sn], [sn, c]])
    if img.ndim == 2:
        return ndimage.affine_transform(img, mat, offset=(ty, tx), output_shape=shape, order=order, mode='nearest')
    return np.stack([ndimage.affine_transform(img[..., k], mat, offset=(ty, tx), output_shape=shape, order=order, mode='nearest')
                     for k in range(img.shape[2])], -1)


def register(a_rgb, a_alpha, g_rgb, excl):
    """Optimiza (s, tx, ty, th) a media resolución sobre la cara (sin el pico)."""
    s0 = g_rgb.shape[0] / IN_CANVAS
    p0 = np.array([s0, IN_OFF[1] * s0, IN_OFF[0] * s0, 0.0])
    a_g = a_rgb.mean(-1)
    g_g = g_rgb.mean(-1)
    a_h = ndimage.zoom(a_g, 0.5, order=1)
    g_h = ndimage.zoom(g_g, 0.5, order=1)
    w = ndimage.zoom(((a_alpha > 0.6) & ~excl).astype(np.float32), 0.5, order=0) > 0.5
    w = ndimage.binary_erosion(w, iterations=3)

    def cost(p):
        s, tx, ty, th = p
        gw = warp(g_h, s, tx / 2, ty / 2, th, a_h.shape)
        return float(np.mean((gw[w] - a_h[w]) ** 2))

    res = optimize.minimize(cost, p0, method='Nelder-Mead',
                            options={'initial_simplex': [p0, p0 + [0.012, 0, 0, 0], p0 + [0, 4, 0, 0], p0 + [0, 0, 4, 0], p0 + [0, 0, 0, 0.012]],
                                     'xatol': 0.02, 'fatol': 1e-7, 'maxiter': 600})
    return res.x, cost(p0), res.fun


def process(name, tipo, meta):
    A = np.asarray(Image.open(BUHO / f'{name}.png').convert('RGBA')).astype(np.float32) / 255
    a_alpha = A[..., 3]
    a_rgb = A[..., :3] * a_alpha[..., None] + (1 - a_alpha[..., None])
    G = np.asarray(Image.open(RAW / f'{name}.png').convert('RGB')).astype(np.float32) / 255
    shape = a_alpha.shape

    m_a, beak_a = beak_mask(a_rgb)
    excl = ndimage.binary_dilation(m_a, iterations=45)
    (s, tx, ty, th), c0, c1 = register(a_rgb, a_alpha, G, excl)
    g_w = np.clip(warp(G, s, tx, ty, th, shape, order=3), 0, 1)
    m_g, beak_g = beak_mask(g_w)

    union = ndimage.binary_fill_holes(m_a | m_g)
    # sombras pegadas al pico que también cambian
    near = ndimage.binary_dilation(union, iterations=14)
    diff = np.sqrt(((a_rgb - g_w) ** 2).sum(-1))
    union = ndimage.binary_fill_holes(union | (near & (diff > 0.14)))
    lab, n = ndimage.label(union)
    if n > 1:   # solo la mancha conectada al pico
        sizes = ndimage.sum(union, lab, range(1, n + 1))
        union = lab == (1 + int(np.argmax(sizes)))
    core = ndimage.binary_dilation(union, iterations=5)

    ring = ndimage.binary_dilation(core, iterations=18) & ~ndimage.binary_dilation(core, iterations=6) & (a_alpha > 0.95)
    off = (a_rgb[ring] - g_w[ring]).mean(0)
    g_c = np.clip(g_w + off, 0, 1)

    m = ndimage.gaussian_filter(core.astype(np.float32), 3.2)
    m = np.maximum(m, ndimage.binary_erosion(core, iterations=3).astype(np.float32))
    m *= a_alpha
    ys, xs = np.nonzero(m > 0.004)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    patch = np.dstack([g_c[y0:y1, x0:x1], m[y0:y1, x0:x1]])
    OUT.mkdir(parents=True, exist_ok=True)
    Image.fromarray((patch * 255 + 0.5).astype(np.uint8), 'RGBA').save(OUT / f'{name}.png', optimize=True)
    meta[name] = {'x': int(x0), 'y': int(y0), 'w': int(x1 - x0), 'h': int(y1 - y0), 'tipo': tipo}
    print(f'{name:12s} {tipo:8s} s={s:.4f} t=({tx:.1f},{ty:.1f}) giro={np.degrees(th):+.2f}°  '
          f'error {c0:.5f}→{c1:.5f}  parche {x1 - x0}×{y1 - y0} en ({x0},{y0})  color {off.round(3).tolist()}')

    # control: original · con el parche · mitad (zona del pico ×2) y cuerpo completo sobre azul
    QA.mkdir(parents=True, exist_ok=True)
    b_rgb = a_rgb * (1 - m[..., None]) + g_c * m[..., None]
    h_rgb = a_rgb * (1 - 0.5 * m[..., None]) + g_c * (0.5 * m[..., None])
    cy, cx = (y0 + y1) // 2, (x0 + x1) // 2
    box = (max(0, cy - 130), max(0, cx - 150))
    crop = lambda im: im[box[0]:box[0] + 260, box[1]:box[1] + 300]
    row = np.concatenate([crop(a_rgb), crop(h_rgb), crop(b_rgb)], 1)
    navy = np.array([1, 37, 93], np.float32) / 255
    full = lambda rgb: rgb * a_alpha[..., None] + navy * (1 - a_alpha[..., None])
    fulls = np.concatenate([full(a_rgb), full(b_rgb)], 1)
    Image.fromarray((row * 255).astype(np.uint8)).resize((row.shape[1] * 2, row.shape[0] * 2), Image.LANCZOS).save(QA / f'{name}_pico.png')
    Image.fromarray((fulls * 255).astype(np.uint8)).resize((fulls.shape[1] // 2, fulls.shape[0] // 2), Image.LANCZOS).save(QA / f'{name}_full.png')


def main():
    if len(sys.argv) < 3 or sys.argv[1] not in ('abierta', 'cerrada'):
        sys.exit(__doc__)
    tipo = sys.argv[1]
    meta_path = OUT / 'boca.json'
    meta = json.loads(meta_path.read_text()) if meta_path.exists() else {}
    for name in sys.argv[2:]:
        process(name, tipo, meta)
    OUT.mkdir(parents=True, exist_ok=True)
    meta_path.write_text(json.dumps(dict(sorted(meta.items())), indent=2, ensure_ascii=False) + '\n')


if __name__ == '__main__':
    main()
