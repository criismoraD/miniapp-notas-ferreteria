#!/usr/bin/env python3
"""Renderizador estático de referencia de los layouts de la MiniApp.

Genera capturas 390x844 en screenshots/ usando EXACTAMENTE la paleta declarada
en app/src/main/res/values/colors.xml (se parsea del archivo, no se duplica)
y las fotos reales de producto de drawable-nodpi.

Son renders de referencia (no hay emulador Android en este entorno):
reproducen la estructura de los layouts para evaluar la estética.

Uso: python3 tools/render_screens.py
"""
import os
import re
import xml.etree.ElementTree as ET

from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, "app", "src", "main", "res")
OUT = os.path.join(ROOT, "screenshots")

W, H = 390, 844
FONT_R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def hx(s):
    s = s.lstrip("#")
    if len(s) == 8:  # AARRGGBB
        s = s[2:]
    return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def load_palette():
    p = {}
    tree = ET.parse(os.path.join(RES, "values", "colors.xml"))
    for c in tree.getroot():
        p[c.get("name")] = hx(c.text.strip())
    return p


P = load_palette()


def apply(p):
    """Fija los roles de color globales que usan las pantallas."""
    global AMBER, AMBER_SOFT, DARK, DARK2, ON_DARK_TXT, PAPER, WHITE, INK
    global MUTED, OUTLINE, LABEL_DARK, MUTED_DARK, CREAM, DEEP, HAIR
    global NAV_INACT, SUB_ON_ACCENT, BTN_TXT, PLATE_ACCENT
    AMBER = p["md_primary"]
    AMBER_SOFT = p["md_primary_container"]
    DARK = p["md_secondary"]
    DARK2 = p["md_secondary_container"]
    ON_DARK_TXT = p["md_on_secondary"]
    PAPER = p["md_surface"]
    WHITE = p["md_surface_white"]
    INK = p["md_on_surface"]
    MUTED = p["md_on_surface_variant"]
    OUTLINE = p["md_outline"]
    LABEL_DARK = p["md_label_on_dark"]
    MUTED_DARK = p["md_muted_on_dark"]
    CREAM = p["md_surface_container"]
    DEEP = p["md_primary_deep"]
    HAIR = p["md_outline_variant"]
    NAV_INACT = p.get("nav_inactive", (140, 124, 114, 255))
    SUB_ON_ACCENT = p["md_on_primary"]
    BTN_TXT = p["md_on_primary"]
    PLATE_ACCENT = p.get("md_plate_accent", p["md_primary"])


apply(P)

RED = (192, 74, 60, 255)
METAL_L = (214, 214, 210, 255)
METAL_D = (110, 108, 104, 255)

_fc = {}


def font(size, bold=False):
    key = (size, bold)
    if key not in _fc:
        _fc[key] = ImageFont.truetype(FONT_B if bold else FONT_R, size)
    return _fc[key]


_patron = None
_patron_cat = None
USE_CAT_PATTERN = False


def patron():
    global _patron, _patron_cat
    if USE_CAT_PATTERN:
        if _patron_cat is None:
            _patron_cat = Image.open(os.path.join(RES, "drawable-nodpi", "patron_ferreteria_cat.png")).convert("RGBA")
        return _patron_cat
    if _patron is None:
        _patron = Image.open(os.path.join(RES, "drawable-nodpi", "patron_ferreteria.png")).convert("RGBA")
    return _patron


def new_screen():
    im = Image.new("RGB", (W, H), PAPER[:3])
    pat = patron().convert("RGB").resize((520, 520))
    layer = Image.new("RGB", (W, H), PAPER[:3])
    for y in range(-40, H, 520):
        for x in range(-60, W, 520):
            layer.paste(pat, (x, y))
    im = Image.blend(im, layer, 0.25)
    return im.convert("RGBA")


D = None  # current draw


def tw(text, size, bold=False):
    d = ImageDraw.Draw(Image.new("RGBA", (4, 4)))
    l, t, r, b = d.textbbox((0, 0), text, font=font(size, bold))
    return r - l, b - t


def text(x, y, s, size, color, bold=False, anchor=None):
    D.text((x, y), s, font=font(size, bold), fill=color, anchor=anchor)


def rr(box, r, fill=None, stroke=None, w=2):
    D.rounded_rectangle(box, radius=r, fill=fill, outline=stroke, width=w)


def shadow(box, r, dy=4, alpha=42):
    pad = 26
    bw = int(box[2] - box[0]); bh = int(box[3] - box[1])
    sh = Image.new("RGBA", (bw + pad * 2, bh + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(sh)
    d.rounded_rectangle([pad, pad - dy, pad + bw, pad + bh + dy], radius=r, fill=(35, 38, 42, alpha))
    sh = sh.filter(ImageFilter.GaussianBlur(8))
    screen_im.paste(sh, (int(box[0]) - pad, int(box[1]) - pad), sh)


def rivet(cx, cy, s=6):
    return
    D.ellipse([cx - s, cy - s, cx + s, cy + s], fill=METAL_L, outline=METAL_D, width=1)
    D.ellipse([cx - s + 1, cy - s + 1, cx + 1, cy + 1], fill=(238, 238, 234, 255))
    D.line([cx - 3, cy, cx + 3, cy], fill=(52, 50, 46, 255), width=2)
    D.line([cx, cy - 3, cx, cy + 3], fill=(52, 50, 46, 255), width=2)


def plate(box, fill, stroke=None, r=16, w=0, rivets=False):
    shadow(box, r)
    if stroke and w:
        rr(box, r, fill=fill, stroke=stroke, w=w)
    else:
        rr(box, r, fill=fill)


def pill(box, fill, stroke=None, r=50, w=0):
    if stroke and w:
        rr(box, r, fill=fill, stroke=stroke, w=w)
    else:
        rr(box, r, fill=fill)


# ------------------------------- iconos ---------------------------------
def i_plus(cx, cy, s, color, w=3):
    D.line([cx - s, cy, cx + s, cy], fill=color, width=w)
    D.line([cx, cy - s, cx, cy + s], fill=color, width=w)


def i_chevron(cx, cy, s, color, w=4):
    D.line([cx - s * 0.4, cy - s, cx + s * 0.6, cy], fill=color, width=w)
    D.line([cx + s * 0.6, cy, cx - s * 0.4, cy + s], fill=color, width=w)


def i_mic(cx, cy, s, color, w=3):
    D.rounded_rectangle([cx - s * 0.42, cy - s, cx + s * 0.42, cy + s * 0.25], radius=s * 0.42, fill=color)
    D.arc([cx - s * 0.8, cy - s * 0.5, cx + s * 0.8, cy + s * 0.75], start=0, end=180, fill=color, width=w)
    D.line([cx, cy + s * 0.75, cx, cy + s * 1.1], fill=color, width=w)
    D.line([cx - s * 0.5, cy + s * 1.1, cx + s * 0.5, cy + s * 1.1], fill=color, width=w)


def i_cam(cx, cy, s, color):
    D.rounded_rectangle([cx - s, cy - s * 0.62, cx + s, cy + s * 0.7], radius=s * 0.22, fill=color)
    D.rounded_rectangle([cx - s * 0.35, cy - s * 0.9, cx + s * 0.35, cy - s * 0.5], radius=s * 0.12, fill=color)
    D.ellipse([cx - s * 0.45, cy - s * 0.45, cx + s * 0.45, cy + s * 0.45], fill=WHITE)
    D.ellipse([cx - s * 0.25, cy - s * 0.25, cx + s * 0.25, cy + s * 0.25], fill=color)


def i_search(cx, cy, s, color, w=3):
    D.ellipse([cx - s * 0.8, cy - s * 0.8, cx + s * 0.45, cy + s * 0.45], outline=color, width=w)
    D.line([cx + s * 0.35, cy + s * 0.35, cx + s * 0.9, cy + s * 0.9], fill=color, width=w)


def i_person(cx, cy, s, color):
    D.ellipse([cx - s * 0.42, cy - s * 0.75, cx + s * 0.42, cy + s * 0.05], fill=color)
    D.pieslice([cx - s * 0.85, cy - s * 0.1, cx + s * 0.85, cy + s * 1.1], start=180, end=360, fill=color)


def i_home(cx, cy, s, color):
    D.polygon([(cx - s, cy - s * 0.05), (cx, cy - s * 0.95), (cx + s, cy - s * 0.05)], fill=color)
    D.rectangle([cx - s * 0.72, cy - s * 0.1, cx + s * 0.72, cy + s * 0.85], fill=color)
    D.rectangle([cx - s * 0.2, cy + s * 0.25, cx + s * 0.2, cy + s * 0.85], fill=WHITE)


def i_inv(cx, cy, s, color):
    D.rounded_rectangle([cx - s * 0.9, cy - s * 0.85, cx + s * 0.9, cy + s * 0.85], radius=s * 0.18, fill=color)
    for yy in (-0.45, 0.0, 0.45):
        D.rectangle([cx - s * 0.62, cy + s * yy - 1, cx - s * 0.25, cy + s * yy + 2], fill=WHITE)
        D.rectangle([cx - s * 0.1, cy + s * yy - 1, cx + s * 0.62, cy + s * yy + 2], fill=WHITE)


def i_sales(cx, cy, s, color):
    D.rectangle([cx - s * 0.85, cy - s * 0.1, cx - s * 0.45, cy + s * 0.85], fill=color)
    D.rectangle([cx - s * 0.2, cy - s * 0.6, cx + s * 0.2, cy + s * 0.85], fill=color)
    D.rectangle([cx + s * 0.45, cy - s * 0.95, cx + s * 0.85, cy + s * 0.85], fill=color)


def i_receipt(cx, cy, s, color):
    D.rounded_rectangle([cx - s * 0.75, cy - s * 0.85, cx + s * 0.75, cy + s * 0.85], radius=s * 0.2, fill=color)
    D.line([cx - s * 0.4, cy - s * 0.35, cx + s * 0.4, cy - s * 0.35], fill=DARK, width=2)
    D.line([cx - s * 0.4, cy + 0, cx + s * 0.4, cy], fill=DARK, width=2)
    D.line([cx - s * 0.4, cy + s * 0.35, cx + s * 0.1, cy + s * 0.35], fill=DARK, width=2)


def i_pct(cx, cy, s, color, w=3):
    D.line([cx - s * 0.7, cy + s * 0.7, cx + s * 0.7, cy - s * 0.7], fill=color, width=w)
    D.ellipse([cx - s * 0.75, cy - s * 0.75, cx - s * 0.15, cy - s * 0.15], outline=color, width=w)
    D.ellipse([cx + s * 0.15, cy + s * 0.15, cx + s * 0.75, cy + s * 0.75], outline=color, width=w)


def i_folder(cx, cy, s, color):
    D.rounded_rectangle([cx - s * 0.8, cy - s * 0.5, cx + s * 0.8, cy + s * 0.65], radius=s * 0.15, fill=color)
    D.rounded_rectangle([cx - s * 0.8, cy - s * 0.75, cx - s * 0.1, cy - s * 0.4], radius=s * 0.1, fill=color)


# --------------------------- piezas comunes -----------------------------
def status_bar():
    text(26, 16, "11:02", 15, INK, bold=True)
    x = W - 26
    D.rounded_rectangle([x - 25, 18, x - 3, 29], radius=3, outline=INK, width=2)
    D.rectangle([x - 2, 21, x, 26], fill=INK)
    D.rectangle([x - 22, 21, x - 8, 26], fill=INK)
    for i, hgt in enumerate((4, 6, 8, 10)):
        bx = x - 66 + i * 5
        D.rectangle([bx, 29 - hgt, bx + 3, 29], fill=INK)
    for i in range(3):
        D.arc([x - 52 - (2 - i) * 5, 17 + i * 0, x - 36 + (2 - i) * 5, 33], start=200, end=340, fill=INK, width=2) if False else None
    D.arc([x - 52, 18, x - 36, 32], start=210, end=330, fill=INK, width=2)
    D.arc([x - 48, 22, x - 40, 30], start=210, end=330, fill=INK, width=2)
    D.ellipse([x - 45, 26, x - 43, 28], fill=INK)


def header(sub="Ferretería · Chiclayo", title="Manos a la Obra"):
    shadow([24, 62, 78, 116], 16)
    rr([24, 62, 78, 116], 16, fill=AMBER)
    text(51, 89, "M", 30, BTN_TXT, bold=True, anchor="mm")
    text(92, 70, title, 19, INK, bold=True)
    text(92, 95, sub, 14, MUTED)
    shadow([W - 68, 64, W - 24, 108], 22)
    D.ellipse([W - 68, 64, W - 24, 108], fill=AMBER)
    i_person(W - 46, 86, 13, BTN_TXT)


def bottom_nav(active):
    y0 = H - 78
    D.rectangle([0, y0, W, H], fill=WHITE)
    D.rectangle([0, y0, W, y0 + 1], fill=HAIR)
    items = [("Inicio", i_home), ("Inventario", i_inv), ("Ventas", i_sales)]
    for idx, (name, icon) in enumerate(items):
        cx = int(W * (idx + 0.5) / 3)
        on = name == active
        if on:
            pill([cx - 44, y0 + 10, cx + 44, y0 + 42], AMBER_SOFT)
        icon(cx, y0 + 26, 11, DEEP if on else NAV_INACT)
        text(cx, y0 + 56, name, 13, DEEP if on else NAV_INACT, bold=on, anchor="mt")
    D.rounded_rectangle([W // 2 - 67, H - 9, W // 2 + 67, H - 5], 3, fill=(150, 156, 163, 255))


def section_title(y, s):
    text(26, y, s, 20, INK, bold=True)
    return y + 30


def product_thumb(path, box):
    im = Image.open(path).convert("RGBA")
    side = box[2] - box[0]
    im = im.resize((side, side))
    mask = Image.new("L", (side, side), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, side, side], radius=12, fill=255)
    D.rounded_rectangle(box, radius=12, fill=CREAM)
    screen_im.paste(im, (box[0], box[1]), mask)


screen_im = None


# ------------------------------- pantallas -------------------------------
def screen01():
    global D, screen_im
    screen_im = new_screen(); D = ImageDraw.Draw(screen_im)
    status_bar(); header()
    text(26, 138, "¡Hola, Don José!", 26, INK, bold=True)
    text(26, 172, "Así va tu negocio hoy", 15, MUTED)

    plate([28, 206, 362, 392], DARK, r=20)
    text(52, 230, "Ventas de hoy", 15, LABEL_DARK)
    pill([296, 226, 340, 254], AMBER)
    text(318, 240, "Hoy", 13, BTN_TXT, bold=True, anchor="mm")
    text(52, 258, "S/ 94.00", 40, PLATE_ACCENT, bold=True)
    D.line([52, 320, 338, 320], fill=PLATE_ACCENT, width=2)
    cols = [("Ventas", "3", ON_DARK_TXT), ("Unidades", "156", ON_DARK_TXT), ("Esta semana", "S/ 206.50", PLATE_ACCENT)]
    for i, (lab, val, vc) in enumerate(cols):
        cx = 52 + i * 100
        text(cx, 332, lab, 13, LABEL_DARK)
        text(cx, 354, val, 17, vc, bold=True)

    y = section_title(414, "Atajos")
    # tarjeta ámbar: dictado
    plate([28, y + 6, 362, y + 100], AMBER, r=20)
    D.ellipse([46, y + 26, 98, y + 78], fill=DARK)
    i_mic(72, y + 50, 13, AMBER)
    text(112, y + 24, "Registrar hablando", 17, BTN_TXT, bold=True)
    text(112, y + 50, "Anota una venta sin usar", 13, SUB_ON_ACCENT)
    text(112, y + 68, "el teclado", 13, SUB_ON_ACCENT)
    i_chevron(334, y + 52, 10, BTN_TXT)
    # tarjeta topo: foto
    y2 = y + 116
    plate([28, y2, 362, y2 + 94], DARK, r=20)
    D.ellipse([46, y2 + 21, 98, y2 + 73], fill=AMBER)
    i_cam(72, y2 + 48, 13, INK)
    text(112, y2 + 20, "Leer notas o listas", 17, ON_DARK_TXT, bold=True)
    text(112, y2 + 46, "Usa una foto para cargar", 13, LABEL_DARK)
    text(112, y2 + 64, "los productos", 13, LABEL_DARK)
    i_chevron(334, y2 + 47, 10, PLATE_ACCENT)

    y3 = section_title(y2 + 118, "Acceso rápido")
    plate([28, y3 + 4, 188, y3 + 78], WHITE, r=16)
    i_inv(60, y3 + 41, 12, INK)
    text(82, y3 + 41, "Inventario", 15, INK, bold=True, anchor="lm")
    plate([202, y3 + 4, 362, y3 + 78], AMBER, r=16)
    i_sales(232, y3 + 41, 12, BTN_TXT)
    text(254, y3 + 41, "Mis ventas", 15, BTN_TXT, bold=True, anchor="lm")
    bottom_nav("Inicio")
    return screen_im


def screen02():
    global D, screen_im
    screen_im = new_screen(); D = ImageDraw.Draw(screen_im)
    status_bar(); header()
    text(26, 132, "Inventario", 30, INK, bold=True)
    text(26, 172, "Productos y existencias de tu tienda", 15, MUTED)

    plate([24, 202, 206, 250], AMBER, r=14)
    i_plus(52, 226, 8, BTN_TXT, 3)
    text(70, 226, "Nuevo producto", 15, BTN_TXT, bold=True, anchor="lm")
    plate([218, 202, 366, 250], WHITE, r=14)
    i_cam(243, 226, 10, INK)
    text(262, 226, "Foto con IA", 15, INK, bold=True, anchor="lm")

    rr([24, 266, 366, 314], 14, fill=WHITE, stroke=HAIR, w=2)
    i_search(48, 290, 10, MUTED)
    text(70, 290, "Buscar productos", 15, MUTED, anchor="lm")

    chips = [("Todos", True), ("Herramientas", False), ("Eléctricos", False), ("Fijac…", False)]
    x = 24
    for name, on in chips:
        wtxt, _ = tw(name, 15)
        bw = wtxt + 36
        pill([x, 330, x + bw, 370], AMBER if on else WHITE)
        text(x + bw / 2, 350, name, 15, BTN_TXT if on else INK, bold=on, anchor="mm")
        x += bw + 12

    rows = [("product_hammer.jpg", "Martillo de uña", "Herramientas · 8 disp.", "S/ 28.50"),
            ("product_drill.jpg", "Taladro percutor", "Eléctricos · 4 disp.", "S/ 189.00"),
            ("product_nails.jpg", "Clavos 2 pulgadas", "Fijaciones · 35 disp.", "S/ 5.00")]
    y = 392
    for img, name, meta, price in rows:
        plate([24, y, 366, y + 126], WHITE, r=20)
        product_thumb(os.path.join(RES, "drawable-nodpi", img), [40, y + 17, 128, y + 105])
        text(142, y + 26, name, 17, INK, bold=True)
        text(142, y + 52, meta, 14, MUTED)
        text(142, y + 82, price, 18, INK, bold=True)
        shadow([312, y + 62, 352, y + 102], 14)
        rr([312, y + 62, 352, y + 102], 14, fill=AMBER)
        i_plus(332, y + 82, 9, BTN_TXT, 3)
        y += 142
    bottom_nav("Inventario")
    return screen_im


def screen03():
    global D, screen_im
    screen_im = new_screen(); D = ImageDraw.Draw(screen_im)
    status_bar(); header(sub="Ferretería · Chiclayo")
    text(26, 128, "Tus ventas", 30, INK, bold=True)
    text(26, 168, "Hoy y tu última semana", 15, MUTED)

    plate([24, 200, 366, 330], DARK, r=20)
    text(195, 222, "Ingresos de hoy", 15, LABEL_DARK, anchor="mt")
    text(195, 244, "S/ 94.00", 40, PLATE_ACCENT, bold=True, anchor="mt")
    text(195, 296, "3 ventas · Semana S/ 206.50", 14, ON_DARK_TXT, anchor="mt")

    y = section_title(352, "Elige un día")
    days = [("Mié 7", "S/ 0.00", False), ("Jue 8", "S/ 18.00", False), ("Vie 9", "S/ 9.50", False), ("Sáb 10", "S/ 94.00", True)]
    x = 16
    for name, val, on in days:
        bw = 86
        if on:
            plate([x, y, x + bw, y + 96], DARK, r=16)
            text(x + bw / 2, y + 14, name, 15, PLATE_ACCENT, bold=True, anchor="mt")
            text(x + bw / 2, y + 40, val, 13, ON_DARK_TXT, anchor="mt")
            pill([x + bw / 2 - 22, y + 64, x + bw / 2 + 22, y + 86], AMBER)
            text(x + bw / 2, y + 75, "Hoy", 12, BTN_TXT, bold=True, anchor="mm")
        else:
            plate([x, y, x + bw, y + 96], WHITE, r=16)
            text(x + bw / 2, y + 18, name, 15, INK, bold=True, anchor="mt")
            text(x + bw / 2, y + 56, val, 13, INK, anchor="mt")
        x += bw + 8
    text(195, y + 108, "Semana S/ 206.50 · Toca un día para filtrar", 13, MUTED, anchor="mt")

    y2 = section_title(y + 136, "Comparte tu reporte")
    plate([24, y2 + 4, 190, y2 + 56], AMBER, r=16)
    text(107, y2 + 30, "Compartir", 16, BTN_TXT, bold=True, anchor="mm")
    plate([202, y2 + 4, 366, y2 + 56], WHITE, r=16)
    text(284, y2 + 30, "Exportar PDF", 16, INK, bold=True, anchor="mm")

    y3 = section_title(y2 + 82, "Movimientos recientes")
    moves = [("3 bolsas de cemento", "10:42 a. m. · 3 productos", "S/ 75.00"),
             ("6 clavos 2 pulgadas por S/ 1.00", "9:15 a. m. · 1 producto", "S/ 6.00")]
    y = y3 + 4
    for title_, meta, val in moves:
        plate([24, y, 366, y + 78], WHITE, r=16)
        rr([40, y + 17, 80, y + 57], 10, fill=AMBER)
        i_receipt(60, y + 37, 11, BTN_TXT)
        text(94, y + 18, title_, 15, INK, bold=True)
        text(94, y + 42, meta, 13, MUTED)
        text(350, y + 30, val, 17, INK, bold=True, anchor="rt")
        y += 92
    bottom_nav("Ventas")
    return screen_im


def screen04():
    global D, screen_im
    screen_im = new_screen(); D = ImageDraw.Draw(screen_im)
    # barra superior tenue
    for i in range(3):
        D.line([26, 66 + i * 7, 50, 66 + i * 7], fill=MUTED, width=3)
    rr([171, 46, 219, 94], 14, fill=AMBER)
    text(195, 70, "M", 26, BTN_TXT, bold=True, anchor="mm")
    i_search(315, 70, 11, MUTED)
    i_plus(352, 70, 10, MUTED, 3)

    plate([24, 112, 366, 826], WHITE, r=24)
    text(48, 142, "Revisar producto", 25, INK, bold=True)
    text(48, 176, "Confirma y completa los datos del producto.", 13, MUTED)

    rr([48, 204, 342, 322], 16, fill=CREAM)
    img = Image.open(os.path.join(RES, "drawable-nodpi", "product_hammer.jpg")).convert("RGBA").resize((150, 110))
    screen_im.paste(img, (115, 210))
    rr([200, 214, 334, 240], 6, fill=AMBER)
    text(267, 227, "IA · FOTO MEJORADA", 10, BTN_TXT, bold=True, anchor="mm")

    fields = [("Nombre del producto", "Martillo de uña"), ("Precio en soles (S/)", "28.50"),
              ("Stock inicial", "8"), ("Categoría", "Herramientas")]
    y = 338
    for lab, val in fields:
        text(48, y, lab, 15, INK, bold=True)
        rr([48, y + 24, 342, y + 64], 12, fill=WHITE, stroke=OUTLINE, w=2)
        text(62, y + 44, val, 15, INK, anchor="lm")
        y += 78
    text(48, y, "Descripción corta (opcional)", 15, INK, bold=True)
    rr([48, y + 24, 342, y + 76], 12, fill=WHITE, stroke=OUTLINE, w=2)
    text(62, y + 40, "Mango de fibra y cabeza de acero", 14, INK, anchor="lm")
    y += 92

    plate([48, y, 186, y + 50], WHITE, r=14)
    i_mic(80, y + 24, 9, INK)
    text(98, y + 25, "Dictar", 15, INK, bold=True, anchor="lm")
    plate([198, y, 342, y + 50], AMBER, r=14)
    i_plus(228, y + 25, 8, BTN_TXT, 3)
    text(246, y + 25, "Guardar", 15, BTN_TXT, bold=True, anchor="lm")
    text(195, y + 60, "Cancelar", 14, MUTED, bold=True, anchor="mt")
    return screen_im


def screen05():
    global D, screen_im
    screen_im = new_screen(); D = ImageDraw.Draw(screen_im)
    # fondo de tienda atenuado
    D.rectangle([0, 0, W, H], fill=(138, 118, 90, 255))
    for sx in (0, W - 70):
        D.rectangle([sx, 120, sx + 70, 560], fill=(112, 94, 68, 255))
        for yy in range(150, 540, 60):
            D.rectangle([sx + 6, yy, sx + 64, yy + 8], fill=(84, 70, 50, 255))
            for k in range(4):
                D.rectangle([sx + 10 + k * 14, yy - 22, sx + 20 + k * 14, yy], fill=AMBER if k % 2 else (88, 74, 54, 255))
    D.rectangle([0, 0, W, H], fill=(40, 34, 26, 110))

    px, py, pw = 34, 106, 322
    plate([px, py, px + pw, 792], WHITE, r=26)
    shadow([W / 2 - 44, py - 44, W / 2 + 44, py + 44], 44)
    D.ellipse([W / 2 - 44, py - 44, W / 2 + 44, py + 44], fill=DARK, outline=AMBER, width=3)
    i_mic(W / 2, py - 2, 16, PLATE_ACCENT, 4)

    text(W / 2, py + 66, "Asistente en vivo", 22, INK, bold=True, anchor="mt")
    text(W / 2, py + 96, "Voz seleccionada · Español", 14, MUTED, anchor="mt")

    pill([px + 38, py + 124, px + pw - 38, py + 158], AMBER, r=17)
    rivet(px + 50, py + 141, 4); rivet(px + pw - 50, py + 141, 4)
    D.ellipse([px + 62, py + 137, px + 70, py + 145], fill=RED)
    text(px + 80, py + 141, "Conectado", 13, BTN_TXT, bold=True, anchor="lm")
    text(px + 162, py + 141, "· Escuchando…", 13, SUB_ON_ACCENT, anchor="lm")

    text(px + 26, py + 176, "Tú dices", 14, MUTED)
    plate([px + 20, py + 198, px + pw - 20, py + 288], CREAM, r=16)
    text(px + 36, py + 214, "¿Cuánto stock queda del", 14, INK)
    text(px + 36, py + 236, "martillo? ¿Puedes agregar más", 14, INK)
    text(px + 36, py + 258, "si hace falta?", 14, INK)

    text(px + 26, py + 308, "✦ Respuesta del asistente", 16, INK, bold=True)
    plate([px + 20, py + 334, px + pw - 20, py + 438], DARK, r=16)
    text(px + 36, py + 350, "Quedan 8 martillos de uña", 15, PLATE_ACCENT, bold=True)
    text(px + 36, py + 375, "disponibles en el inventario.", 15, PLATE_ACCENT, bold=True)
    text(px + 36, py + 400, "¿Agrego más unidades?", 15, PLATE_ACCENT, bold=True)

    text(px + 26, py + 458, "En pantalla", 14, MUTED)
    plate([px + 20, py + 480, px + pw - 20, py + 560], WHITE, r=16)
    rr([px + 34, py + 496, px + 74, py + 536], 10, fill=AMBER)
    i_folder(px + 54, py + 516, 11, SUB_ON_ACCENT)
    text(px + 88, py + 496, "Inventario · Martillo", 14, INK, bold=True)
    text(px + 88, py + 518, "8 unidades disponibles", 13, MUTED)
    text(px + 88, py + 538, "S/ 28.50 por unidad", 13, INK, bold=True)

    text(W / 2, py + 576, "Habla con naturalidad; interrumpe", 12, MUTED, anchor="mt")
    text(W / 2, py + 592, "cuando quieras.", 12, MUTED, anchor="mt")

    plate([px + 20, py + 610, px + 150, py + 658], WHITE, r=14)
    text(px + 85, py + 634, "Terminar", 15, INK, bold=True, anchor="mm")
    plate([px + 162, py + 610, px + pw - 20, py + 658], AMBER, r=14)
    text(px + 162 + (pw - 182) / 2, py + 634, "Reiniciar", 15, BTN_TXT, bold=True, anchor="mm")
    return screen_im


CLASICO = {
    "md_surface": (239, 236, 227, 255), "md_surface_white": (255, 254, 250, 255),
    "md_on_surface": (17, 17, 17, 255), "md_on_surface_variant": (74, 74, 74, 255),
    "md_outline": (42, 42, 42, 255), "md_outline_variant": (196, 192, 180, 255),
    "md_surface_container": (228, 224, 212, 255),
    "md_primary": (255, 205, 17, 255), "md_primary_container": (255, 229, 102, 255),
    "md_on_primary": (17, 17, 17, 255), "md_primary_deep": (17, 17, 17, 255),
    "md_secondary": (17, 17, 17, 255), "md_secondary_container": (28, 28, 28, 255),
    "md_on_secondary": (255, 255, 255, 255),
    "md_label_on_dark": (184, 184, 184, 255), "md_muted_on_dark": (208, 208, 208, 255),
    "md_plate_accent": (255, 205, 17, 255), "nav_inactive": (110, 110, 110, 255),
}


def main():
    import sys
    global USE_CAT_PATTERN
    prefix = "suave-"
    if len(sys.argv) > 1 and sys.argv[1] == "clasico":
        apply(CLASICO)
        USE_CAT_PATTERN = True
        prefix = "clasico-"
    os.makedirs(OUT, exist_ok=True)
    jobs = [("suave-01-inicio.png", screen01), ("suave-02-inventario.png", screen02),
            ("suave-03-ventas.png", screen03), ("suave-04-alta-producto.png", screen04),
            ("suave-05-gemini-live.png", screen05)]
    for name, fn in jobs:
        im = fn().convert("RGB")
        im.save(os.path.join(OUT, prefix + name[len("suave-"):]))
        print("rendered", name)


if __name__ == "__main__":
    main()
