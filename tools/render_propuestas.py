#!/usr/bin/env python3
"""Renderiza 4 propuestas de paleta sobre el layout de Inicio y arma una
comparativa 2x2 etiquetada en screenshots/propuestas/comparativa.png.

Uso: python3 tools/render_propuestas.py
"""
import os

from PIL import Image, ImageDraw, ImageFont

import render_screens as R

OUT = os.path.join(R.OUT, "propuestas")

A = 255

PROPUESTAS = {
    "1-grafito-oro": {
        "label": "1 · Grafito & Oro",
        "md_surface": (243, 244, 245, A), "md_surface_white": (255, 255, 255, A),
        "md_on_surface": (34, 39, 43, A), "md_on_surface_variant": (91, 101, 112, A),
        "md_outline": (138, 148, 158, A), "md_outline_variant": (211, 217, 222, A),
        "md_surface_container": (233, 236, 238, A),
        "md_primary": (233, 168, 60, A), "md_primary_container": (246, 223, 172, A),
        "md_on_primary": (36, 26, 5, A), "md_primary_deep": (150, 105, 0, A),
        "md_secondary": (49, 56, 62, A), "md_secondary_container": (66, 74, 82, A),
        "md_on_secondary": (242, 245, 247, A),
        "md_label_on_dark": (174, 184, 192, A), "md_muted_on_dark": (222, 227, 231, A),
        "md_plate_accent": (243, 193, 105, A), "nav_inactive": (124, 132, 140, A),
    },
    "2-petroleo-ambar": {
        "label": "2 · Petróleo & Ámbar",
        "md_surface": (241, 245, 246, A), "md_surface_white": (255, 255, 255, A),
        "md_on_surface": (31, 42, 46, A), "md_on_surface_variant": (82, 101, 107, A),
        "md_outline": (124, 144, 151, A), "md_outline_variant": (207, 218, 221, A),
        "md_surface_container": (228, 236, 237, A),
        "md_primary": (240, 180, 65, A), "md_primary_container": (248, 227, 180, A),
        "md_on_primary": (37, 27, 6, A), "md_primary_deep": (138, 90, 0, A),
        "md_secondary": (23, 80, 92, A), "md_secondary_container": (42, 101, 113, A),
        "md_on_secondary": (234, 244, 245, A),
        "md_label_on_dark": (169, 196, 201, A), "md_muted_on_dark": (214, 230, 232, A),
        "md_plate_accent": (246, 200, 102, A), "nav_inactive": (116, 134, 140, A),
    },
    "3-salvia-arena": {
        "label": "3 · Salvia & Arena",
        "md_surface": (244, 242, 234, A), "md_surface_white": (255, 254, 249, A),
        "md_on_surface": (38, 43, 36, A), "md_on_surface_variant": (93, 100, 89, A),
        "md_outline": (139, 145, 132, A), "md_outline_variant": (217, 216, 204, A),
        "md_surface_container": (234, 231, 220, A),
        "md_primary": (134, 169, 115, A), "md_primary_container": (220, 232, 210, A),
        "md_on_primary": (28, 36, 23, A), "md_primary_deep": (62, 107, 52, A),
        "md_secondary": (51, 64, 47, A), "md_secondary_container": (70, 84, 66, A),
        "md_on_secondary": (239, 243, 234, A),
        "md_label_on_dark": (183, 195, 175, A), "md_muted_on_dark": (222, 230, 214, A),
        "md_plate_accent": (217, 231, 198, A), "nav_inactive": (124, 130, 118, A),
    },
    "4-terracota-crema": {
        "label": "4 · Terracota & Crema",
        "md_surface": (247, 243, 238, A), "md_surface_white": (255, 255, 255, A),
        "md_on_surface": (46, 38, 34, A), "md_on_surface_variant": (107, 93, 84, A),
        "md_outline": (160, 141, 128, A), "md_outline_variant": (226, 216, 207, A),
        "md_surface_container": (238, 231, 224, A),
        "md_primary": (192, 91, 54, A), "md_primary_container": (246, 220, 207, A),
        "md_on_primary": (255, 246, 240, A), "md_primary_deep": (164, 74, 42, A),
        "md_secondary": (70, 51, 43, A), "md_secondary_container": (92, 70, 60, A),
        "md_on_secondary": (246, 237, 231, A),
        "md_label_on_dark": (203, 182, 171, A), "md_muted_on_dark": (232, 221, 214, A),
        "md_plate_accent": (240, 169, 135, A), "nav_inactive": (140, 124, 114, A),
    },
}


def lum(c):
    def lin(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2])


def contrast(a, b):
    la, lb = lum(a), lum(b)
    if la < lb:
        la, lb = lb, la
    return (la + 0.05) / (lb + 0.05)


def main():
    os.makedirs(OUT, exist_ok=True)
    tiles = []
    for key, pal in PROPUESTAS.items():
        print(f"-- {pal['label']}: contrastes clave --")
        print("   cifra/placa  %.2f" % contrast(pal["md_plate_accent"], pal["md_secondary"]))
        print("   texto/botón  %.2f" % contrast(pal["md_on_primary"], pal["md_primary"]))
        print("   cuerpo/fondo %.2f" % contrast(pal["md_on_surface"], pal["md_surface"]))
        R.apply(pal)
        im = R.screen01().convert("RGB")
        im.save(os.path.join(OUT, f"prop-{key}.png"))
        tiles.append((pal["label"], im))

    # comparativa 2x2 a media escala con banda de título
    band = 44
    sw, sh = R.W // 2, R.H // 2
    comp = Image.new("RGB", (sw * 2, (sh + band) * 2), (250, 250, 250))
    d = ImageDraw.Draw(comp)
    fb = ImageFont.truetype(R.FONT_B, 24)
    for i, (label, im) in enumerate(tiles):
        x = (i % 2) * sw
        y = (i // 2) * (sh + band)
        d.rectangle([x, y, x + sw, y + band], fill=(34, 39, 43))
        d.text((x + 12, y + 8), label, font=fb, fill=(255, 255, 255))
        comp.paste(im.resize((sw, sh)), (x, y + band))
    comp.save(os.path.join(OUT, "comparativa.png"))
    print("comparativa lista")


if __name__ == "__main__":
    main()
