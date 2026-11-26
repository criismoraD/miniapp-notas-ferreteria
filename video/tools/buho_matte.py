#!/usr/bin/env python3
"""Recorta expresiones nuevas del búho (fondo blanco) y las deja con el mismo encuadre que las existentes.

    python tools/buho_matte.py build/tmp/buho_raw/confundido.png [...]

- Fondo: región casi blanca conectada al borde (flood fill), con borde suave estimado por proyección
  sobre el color interior más cercano (pelaje sin halo blanco) y descontaminación del color.
- Encuadre: se mide la montura de los lentes (mayor componente oscura, ancha y baja) y se escala/ubica
  para que coincida con la de feliz.png → la cara no "salta" al cambiar de expresión.
- Lienzo 760 de ancho; base a 12 px del borde inferior (como el resto). Si un accesorio (birrete)
  sobresale por arriba, el PNG crece hacia arriba (drawBuho lo apoya igual en la base).
Salida: assets/cea/buho/<nombre>.png
"""
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
BUHO = os.path.join(HERE, "..", "assets", "cea", "buho")
REF = os.path.join(BUHO, "feliz.png")
W = 760


def glasses_box(rgb, alpha=None):
    """Caja (x0, y0, x1, y1) de la montura: componente oscura más grande que sea ancha y baja."""
    dark = (rgb.max(axis=2) < 75)
    if alpha is not None:
        dark &= alpha > 0.8
    dark = ndimage.binary_opening(dark, iterations=1)
    lab, n = ndimage.label(dark)
    best, best_area = None, 0
    h, w = dark.shape
    for i, sl in enumerate(ndimage.find_objects(lab), start=1):
        ys, xs = sl
        bw, bh = xs.stop - xs.start, ys.stop - ys.start
        area = int((lab[sl] == i).sum())
        if bw > 0.45 * w * 0.6 and bh < 0.45 * h and area > best_area:
            best, best_area = (xs.start, ys.start, xs.stop, ys.stop), area
    if best is None:
        raise SystemExit("no encontré los lentes")
    return best


def matte(path):
    im = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    h, w, _ = im.shape
    border = np.concatenate([im[0], im[-1], im[:, 0], im[:, -1]])
    bgc = np.median(border, axis=0)
    d = np.clip(bgc[None, None, :] - im, 0, None).max(axis=2)
    cand = d < 16
    lab, _ = ndimage.label(cand)
    edge_labels = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg0 = np.isin(lab, edge_labels[edge_labels > 0])
    # zonas casi blancas encerradas (no tocan el borde de la imagen) que en realidad son fondo:
    #  - huecos entre las puntas del plumaje (a ≤ 14 px del fondo exterior)
    #  - bajo el ala del birrete (por encima de los lentes, zonas grandes)
    # solo si las rodea color oscuro/saturado: brillos de la cara o del pecho (rodeados de crema) y los
    # blancos de los ojos (dentro de los lentes, lejos del contorno) se conservan
    dist_bg0 = ndimage.distance_transform_edt(~bg0)
    _, gy0, _, _ = glasses_box(im)
    bg = bg0.copy()
    lab2, _ = ndimage.label(cand & ~bg0)
    for i, sl in enumerate(ndimage.find_objects(lab2), start=1):
        if sl is None:
            continue
        ys = slice(max(0, sl[0].start - 4), sl[0].stop + 4)
        xs = slice(max(0, sl[1].start - 4), sl[1].stop + 4)
        comp = lab2[ys, xs] == i
        near = dist_bg0[ys, xs][comp].min() <= 14
        sobre_lentes = sl[0].stop < gy0 and comp.sum() >= 300   # brillos de la cara: < 50 px
        if not (near or sobre_lentes):
            continue
        ring = ndimage.binary_dilation(comp, iterations=3) & ~comp
        if ring.any() and d[ys, xs][ring].mean() > 90:
            bg[ys, xs] |= comp
    fg = ~bg
    dist_bg = ndimage.distance_transform_edt(fg)     # distancia al fondo (lado del búho)
    interior = fg & (dist_bg > 5)
    # color de referencia: píxel "sólido" más cercano, tomado del interior (> 6 px del contorno):
    # las puntas finas del plumaje ya vienen mezcladas con el blanco en la imagen generada
    solid = fg & (dist_bg > 6) & (d >= 30)
    _, (iy, ix) = ndimage.distance_transform_edt(~solid, return_indices=True)
    F = im[iy, ix]
    band = ndimage.binary_dilation(fg, iterations=2) & ~interior
    v = bgc[None, None, :] - F                       # dirección fondo → color pleno
    u = bgc[None, None, :] - im
    a_est = np.clip((u * v).sum(axis=2) / np.maximum((v * v).sum(axis=2), 1.0), 0, 1)
    alpha = np.where(interior, 1.0, np.where(band, a_est, 0.0))
    alpha[(d < 5) & ~interior] = 0.0
    alpha = np.clip(ndimage.gaussian_filter(alpha, 0.6), 0, 1)
    alpha[interior] = 1.0
    # descontaminar el borde: C = (I − (1 − α)·fondo) / α; con α bajo, usar el color interior
    a3 = alpha[..., None]
    est = (im - (1 - a3) * bgc[None, None, :]) / np.maximum(a3, 0.05)
    mix = np.clip((a3 - 0.15) / 0.35, 0, 1)
    edge_rgb = np.clip(est, 0, 255) * mix + F * (1 - mix)
    # el borde nunca más claro que el pelaje sólido vecino (+40): sin motitas blancas
    edge_rgb = np.minimum(edge_rgb, F + 40)
    rgb = np.where(a3 >= 0.999, im, edge_rgb)
    return rgb, alpha


def main():
    ref = np.asarray(Image.open(REF)).astype(np.float32)
    rx0, ry0, rx1, ry1 = glasses_box(ref[..., :3], ref[..., 3] / 255)
    rgw, rcx, rcy = rx1 - rx0, (rx0 + rx1) / 2, (ry0 + ry1) / 2
    print(f"ref lentes: ancho {rgw}, centro ({rcx:.1f}, {rcy:.1f})")
    for path in sys.argv[1:]:
        name = os.path.splitext(os.path.basename(path))[0]
        rgb, alpha = matte(path)
        gx0, gy0, gx1, gy1 = glasses_box(rgb, alpha)
        s = rgw / (gx1 - gx0)
        ys, xs = np.nonzero(alpha > 0.08)
        bw = xs.max() - xs.min() + 1
        print(f"{name}: lentes {gx1 - gx0}px → escala {s:.4f} (por ancho del contorno sería {690 / bw:.4f})")
        rgba = np.dstack([rgb, alpha * 255]).astype(np.float32)
        # premultiplicar para remuestrear sin halos
        pm = rgba.copy()
        pm[..., :3] *= alpha[..., None]
        Hs, Ws = int(round(pm.shape[0] * s)), int(round(pm.shape[1] * s))
        chans = [np.asarray(Image.fromarray(pm[..., c]).resize((Ws, Hs), Image.LANCZOS)) for c in range(4)]
        sm = np.dstack(chans)
        # ubicación: centro de lentes → centro de lentes de referencia
        ox = rcx - (gx0 + gx1) / 2 * s
        oy = rcy - (gy0 + gy1) / 2 * s
        top = min(0, int(np.floor(oy + ys.min() * s)) - 6)   # crecer hacia arriba si hace falta
        H = W - top
        canvas = np.zeros((H, W, 4), np.float32)
        x0, y0 = int(round(ox)), int(round(oy)) - top
        sx0, sy0 = max(0, -x0), max(0, -y0)
        dx0, dy0 = max(0, x0), max(0, y0)
        cw = min(Ws - sx0, W - dx0)
        ch = min(Hs - sy0, H - dy0)
        canvas[dy0:dy0 + ch, dx0:dx0 + cw] = sm[sy0:sy0 + ch, sx0:sx0 + cw]
        a = np.clip(canvas[..., 3], 0, 255)
        out = np.zeros_like(canvas)
        nz = a > 0.5
        out[..., :3][nz] = np.clip(canvas[..., :3][nz] / (a[nz, None] / 255), 0, 255)
        out[..., 3] = a
        oys, oxs = np.nonzero(a > 20)
        clipped = (oxs.min() <= 0 or oxs.max() >= W - 1 or oys.max() >= H - 1)
        print(f"   lienzo {W}×{H} · contorno x {oxs.min()}–{oxs.max()} y {oys.min()}–{oys.max()}"
              f" (base {H - 1 - oys.max()} px del borde){'  ⚠ RECORTADO' if clipped else ''}")
        Image.fromarray(out.astype(np.uint8), "RGBA").save(os.path.join(BUHO, f"{name}.png"), optimize=True)


if __name__ == "__main__":
    main()
