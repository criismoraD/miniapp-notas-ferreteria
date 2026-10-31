"""
Reporte simple de costos en soles — solo clave de pago.

La voz se modela por interacción, no por hora: cada producto registrado son
unos 25 segundos hablando más 5 de silencio antes de que el dictado se corte.

Bloques:
  1. Inventario (con y sin generador de imágenes).
  2. Voz por producto: Live API frente a dictado + TTS del teléfono.
  3. Uso diario con el inventario ya cargado.
"""

try:
    import openpyxl
except ImportError:
    import subprocess, sys
    subprocess.check_call([sys.executable, "-m", "pip", "install", "--quiet", "openpyxl>=3.1.0"])
    import openpyxl

from openpyxl import Workbook
from openpyxl.chart import BarChart, Reference
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter


def xl_color(css_hex: str) -> str:
    value = css_hex.removeprefix("#").upper()
    if len(value) != 6:
        raise ValueError(f"Expected #RRGGBB, got: {css_hex}")
    return "FF" + value


XL_NAVY = xl_color("#003B7A")
XL_NAVY_DARK = xl_color("#002F5E")
XL_GOLD = xl_color("#F1D979")
XL_INPUT = xl_color("#E8EEF7")
XL_TOTAL = xl_color("#DCE4F0")
XL_BORDER = xl_color("#C9D3E0")
XL_WHITE = xl_color("#FFFFFF")
XL_TEXT = xl_color("#1F2937")
XL_MUTED = xl_color("#5B6B7C")
XL_GREEN = xl_color("#EAF3DE")
XL_AMBER = xl_color("#FAEEDA")
XL_AMBER_HEAD = xl_color("#854F0B")
XL_GREEN_HEAD = xl_color("#3B6D11")

thin = Side(style="thin", color=XL_BORDER)
BORDER_BOX = Border(left=thin, right=thin, top=thin, bottom=thin)

FMT_PEN = '"S/" #,##0.00'
FMT_PEN_UNIT = '"S/" #,##0.0000'
FMT_USD = '"$"#,##0.00'
FMT_USD_UNIT = '"$"#,##0.0000'
FMT_RATE = '0.000'
FMT_PRICE = '0.00;-0.00;"—"'
FMT_INT = '#,##0'

TITULO_FONT = Font(name="Calibri", size=15, bold=True, color=XL_WHITE)
SUB_FONT = Font(name="Calibri", size=10, color=XL_MUTED)
SECCION_FONT = Font(name="Calibri", size=11, bold=True, color=XL_WHITE)
HEADER_FONT = Font(name="Calibri", size=10, bold=True, color=XL_WHITE)
BODY_FONT = Font(name="Calibri", size=10, color=XL_TEXT)
BOLD_FONT = Font(name="Calibri", size=10, bold=True, color=XL_TEXT)
NOTE_FONT = Font(name="Calibri", size=9, color=XL_MUTED)

FILL_TITULO = PatternFill("solid", fgColor=XL_NAVY)
FILL_SECCION = PatternFill("solid", fgColor=XL_NAVY_DARK)
FILL_HEADER = PatternFill("solid", fgColor=XL_NAVY)
FILL_INPUT = PatternFill("solid", fgColor=XL_INPUT)
FILL_TOTAL = PatternFill("solid", fgColor=XL_TOTAL)
FILL_GOLD = PatternFill("solid", fgColor=XL_GOLD)
FILL_GREEN = PatternFill("solid", fgColor=XL_GREEN)
FILL_AMBER = PatternFill("solid", fgColor=XL_AMBER)
FILL_AMBER_HEAD = PatternFill("solid", fgColor=XL_AMBER_HEAD)
FILL_GREEN_HEAD = PatternFill("solid", fgColor=XL_GREEN_HEAD)


def titulo(ws, fila, texto, ultima_col):
    ws.merge_cells(start_row=fila, start_column=1, end_row=fila, end_column=ultima_col)
    celda = ws.cell(row=fila, column=1, value=texto)
    celda.font = TITULO_FONT
    celda.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    for columna in range(1, ultima_col + 1):
        ws.cell(row=fila, column=columna).fill = FILL_TITULO
    ws.row_dimensions[fila].height = 30


def seccion(ws, fila, texto, ultima_col):
    ws.merge_cells(start_row=fila, start_column=1, end_row=fila, end_column=ultima_col)
    celda = ws.cell(row=fila, column=1, value=texto)
    celda.font = SECCION_FONT
    celda.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    for columna in range(1, ultima_col + 1):
        ws.cell(row=fila, column=columna).fill = FILL_SECCION
    ws.row_dimensions[fila].height = 20


def encabezados(ws, fila, textos, hasta_col=None):
    for indice, texto in enumerate(textos):
        celda = ws.cell(row=fila, column=1 + indice, value=texto)
        celda.font = HEADER_FONT
        celda.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    fin = hasta_col or len(textos)
    for columna in range(1, fin + 1):
        celda = ws.cell(row=fila, column=columna)
        celda.fill = FILL_HEADER
        celda.border = BORDER_BOX
    ws.row_dimensions[fila].height = 32


def pintar(ws, fila, desde_col, hasta_col, relleno=None, fuente=None):
    for columna in range(desde_col, hasta_col + 1):
        celda = ws.cell(row=fila, column=columna)
        celda.border = BORDER_BOX
        if relleno:
            celda.fill = relleno
        if fuente:
            celda.font = fuente


def fila_datos(ws, fila, valores, formatos, relleno=None, fuente=None):
    for indice, valor in enumerate(valores):
        celda = ws.cell(row=fila, column=1 + indice, value=valor)
        celda.font = fuente or BODY_FONT
        celda.border = BORDER_BOX
        formato = formatos[indice] if indice < len(formatos) else None
        if formato:
            celda.number_format = formato
        if formato and formato.startswith('"'):
            celda.alignment = Alignment(horizontal="right", vertical="center")
        elif isinstance(valor, (int, float)):
            celda.alignment = Alignment(horizontal="right", vertical="center")
        else:
            celda.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
        if relleno:
            celda.fill = relleno


wb = Workbook()

# ============================================================================
# Hoja 1 — Resumen
# ============================================================================
res = wb.active
res.title = "Resumen"
res.sheet_properties.tabColor = "003B7A"
for col, ancho in {"A": 44, "B": 16, "C": 16, "D": 19, "E": 19, "F": 17}.items():
    res.column_dimensions[col].width = ancho

titulo(res, 1, "Costos en soles — inventario, voz por producto y uso diario", 6)
res.merge_cells("A2:F2")
res["A2"] = ("Solo clave de pago. La voz se cobra por interacción: 25 s hablando + 5 s de silencio antes de cortar. "
             "Tipo de cambio S/ 3,46 por USD, editable en Supuestos. Precios de Gemini al 31/10/2026.")
res["A2"].font = SUB_FONT
res["A2"].alignment = Alignment(horizontal="left", vertical="center", indent=1, wrap_text=True)
res.row_dimensions[2].height = 28

# --- 1. Inventario ---------------------------------------------------------
seccion(res, 4, "1. Inventario · gasto único", 6)
encabezados(res, 5, ["Escenario", 100, 300, 500, 1000, "Nota"], hasta_col=6)
for columna in range(2, 6):
    res.cell(row=5, column=columna).number_format = FMT_INT

inventarios = [
    ("Con generador de imágenes", "=Detalle!$B$17*B$5",
     "Cada producto lleva su imagen de catálogo", None),
    ("Sin generador · foto directa", "=Detalle!$B$18*B$5",
     "Se queda la foto real del producto", FILL_GREEN),
]
for indice, (texto, formula, nota, relleno) in enumerate(inventarios):
    fila = 6 + indice
    valores = [texto]
    for columna in range(2, 6):
        letra = get_column_letter(columna)
        valores.append(formula.replace("B$5", f"{letra}$5"))
    valores.append(nota)
    fila_datos(res, fila, valores, [None, FMT_PEN, FMT_PEN, FMT_PEN, FMT_PEN, None], relleno=relleno)
    res.cell(row=fila, column=6).font = NOTE_FONT
    res.cell(row=fila, column=6).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
    res.row_dimensions[fila].height = 26

# --- 2. Voz por producto ---------------------------------------------------
seccion(res, 9, "2. Voz · costo por producto registrado (25 s de voz + 5 s de silencio)", 6)
encabezados(res, 10, ["Productos al día", "Live API · S//día", "Live API · S//mes",
                      "Dictado + TTS · S//día", "Dictado + TTS · S//mes", "Live ÷ dictado"],
            hasta_col=6)
for columna in (2, 3):
    res.cell(row=10, column=columna).fill = FILL_AMBER_HEAD
for columna in (4, 5):
    res.cell(row=10, column=columna).fill = FILL_GREEN_HEAD

for indice, productos in enumerate([10, 20, 50, 100]):
    fila = 11 + indice
    fila_datos(res, fila, [
        productos,
        f"=Detalle!$C$12*{productos}",
        f"=B{fila}*Supuestos!$B$31",
        f"=Detalle!$C$13*{productos}",
        f"=D{fila}*Supuestos!$B$31",
        f'=IF(OR(D{fila}="",D{fila}=0),"",B{fila}/D{fila})',
    ], [FMT_INT, FMT_PEN, FMT_PEN, FMT_PEN, FMT_PEN, '0.0"×"'])
    res.cell(row=fila, column=2).fill = FILL_AMBER
    res.cell(row=fila, column=3).fill = FILL_AMBER
    res.cell(row=fila, column=4).fill = FILL_GREEN
    res.cell(row=fila, column=5).fill = FILL_GREEN
    res.cell(row=fila, column=6).alignment = Alignment(horizontal="center", vertical="center")
    res.row_dimensions[fila].height = 22

res.merge_cells("A15:F15")
res["A15"] = ("Cada interacción se corta sola a los 5 segundos de silencio, así que el cliente no paga por pensar. "
              "La diferencia entre las dos columnas es la salida de audio: en Live habla el modelo, en dictado lee el teléfono.")
res["A15"].font = NOTE_FONT
res["A15"].alignment = Alignment(horizontal="left", vertical="center", wrap_text=True, indent=1)
res.row_dimensions[15].height = 28

# --- 3. Uso diario ---------------------------------------------------------
seccion(res, 17, "3. Uso diario · con el inventario ya cargado", 6)
encabezados(res, 18, ["Actividad", "Veces al día", "S/ por vez", "S/ por día", "S/ por mes", "Nota"],
            hasta_col=6)

actividades = [
    ("Escaneo de hoja o nota (foto)", "=Supuestos!B28", "=Detalle!$G$5",
     "Factura del proveedor, cuaderno de ventas"),
    ("Registro de producto o venta por voz", "=Supuestos!B29", "=Detalle!$C$13",
     "25 s de voz + 5 s de silencio, con dictado"),
    ("Consulta de texto al asistente", "=Supuestos!B30", "=Detalle!$G$8",
     "«¿Qué me falta?», «¿cuánto vendí?»"),
]
for indice, (texto, veces, unitario, nota) in enumerate(actividades):
    fila = 19 + indice
    fila_datos(res, fila, [texto, veces, unitario, f"=B{fila}*C{fila}",
                           f"=D{fila}*Supuestos!$B$31", nota],
               [None, FMT_INT, FMT_PEN_UNIT, FMT_PEN, FMT_PEN, None])
    res.cell(row=fila, column=6).font = NOTE_FONT
    res.cell(row=fila, column=6).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
    res.row_dimensions[fila].height = 24

fila_datos(res, 22, ["Subtotal IA", "", "", "=SUM(D19:D21)", "=SUM(E19:E21)", "Solo consumo de Gemini"],
           [None, None, None, FMT_PEN, FMT_PEN, None], relleno=FILL_TOTAL, fuente=BOLD_FONT)
res.cell(row=22, column=6).font = NOTE_FONT
res.cell(row=22, column=6).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)

fila_datos(res, 23, ["Infraestructura y servicios", "", "", "=Infraestructura!C11/Supuestos!$B$31",
                     "=Infraestructura!C11", "Cloud Run, Supabase, Cloudflare, dominio"],
           [None, None, None, FMT_PEN, FMT_PEN, None])
res.cell(row=23, column=6).font = NOTE_FONT
res.cell(row=23, column=6).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)

fila_datos(res, 24, ["Total del día y del mes", "", "", "=D22+D23", "=E22+E23",
                     "Lo que cuesta operar un cliente"],
           [None, None, None, FMT_PEN, FMT_PEN, None], relleno=FILL_GOLD, fuente=BOLD_FONT)
res.cell(row=24, column=6).font = NOTE_FONT
res.cell(row=24, column=6).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)

fila_datos(res, 25, ["Total si esos registros fueran con Live API", "", "",
                     "=D24-D20+Detalle!$C$12*Supuestos!$B$29",
                     "=E24-E20+Detalle!$C$12*Supuestos!$B$29*Supuestos!$B$31",
                     "Cambia solo la línea de voz"],
           [None, None, None, FMT_PEN, FMT_PEN, None], relleno=FILL_AMBER)
res.cell(row=25, column=6).font = NOTE_FONT
res.cell(row=25, column=6).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)

res.merge_cells("A27:F27")
res["A27"] = ("La fila ámbar es el mismo día con la voz cambiada. Con dictado, el costo por cliente es casi todo "
              "infraestructura; con Live, la voz vuelve a pesar más que todo lo demás.")
res["A27"].font = NOTE_FONT
res["A27"].alignment = Alignment(horizontal="left", vertical="center", wrap_text=True, indent=1)
res.row_dimensions[27].height = 26

# --- Gráfico ---------------------------------------------------------------
grafico = BarChart()
grafico.type = "col"
grafico.title = "Costo mensual de la voz según productos al día (S/)"
grafico.y_axis.title = "Soles por mes"
grafico.add_data(Reference(res, min_col=3, min_row=10, max_row=14), titles_from_data=True)
grafico.add_data(Reference(res, min_col=5, min_row=10, max_row=14), titles_from_data=True)
grafico.set_categories(Reference(res, min_col=1, min_row=11, max_row=14))
grafico.height = 7
grafico.width = 15
grafico.legend.position = "b"
res.add_chart(grafico, "A29")

# ============================================================================
# Hoja 2 — Detalle
# ============================================================================
det = wb.create_sheet("Detalle")
det.sheet_properties.tabColor = "5B6B7C"
for col, ancho in {"A": 36, "B": 25, "C": 14, "D": 14, "E": 19, "F": 19, "G": 16, "H": 14}.items():
    det.column_dimensions[col].width = ancho

titulo(det, 1, "Costo por llamada, por producto y por interacción de voz", 8)
det.merge_cells("A2:H2")
det["A2"] = "Cada llamada se cobra por tokens: (entrada × precio + salida × precio) / 1.000.000."
det["A2"].font = SUB_FONT
det["A2"].alignment = Alignment(horizontal="left", vertical="center", indent=1, wrap_text=True)

seccion(det, 3, "1. Costo por llamada", 8)
encabezados(det, 4, ["Operación", "Modelo", "Tokens entrada", "Tokens salida",
                     "Precio entrada USD/1M", "Precio salida USD/1M", "Costo S/", "Costo USD"],
            hasta_col=8)

operaciones = [
    ("Escaneo de hoja o nota (foto)", "gemini-3.5-flash-lite", "=Supuestos!B21", "=Supuestos!C21",
     "=Supuestos!B8", "=Supuestos!D8"),
    ("Dictado corto (20 s de voz)", "gemini-3.5-flash-lite", "=Supuestos!B22", "=Supuestos!C22",
     "=Supuestos!C8", "=Supuestos!D8"),
    ("Imagen de catálogo 1K", "gemini-3.1-flash-lite-image", "=Supuestos!B23", "=Supuestos!C23",
     "=Supuestos!B11", "=Supuestos!E11"),
    ("Consulta de texto", "gemini-3.5-flash-lite", "=Supuestos!B24", "=Supuestos!C24",
     "=Supuestos!B8", "=Supuestos!D8"),
]
for indice, (nombre, modelo, tok_in, tok_out, precio_in, precio_out) in enumerate(operaciones):
    fila = 5 + indice
    fila_datos(det, fila, [nombre, modelo, tok_in, tok_out, precio_in, precio_out,
                           f"=H{fila}*Supuestos!$B$4",
                           f"=(C{fila}*E{fila}+D{fila}*F{fila})/1000000"],
               [None, None, FMT_INT, FMT_INT, FMT_PRICE, FMT_PRICE, FMT_PEN_UNIT, FMT_USD_UNIT])
    det.row_dimensions[fila].height = 22

seccion(det, 10, "2. Voz · costo por producto registrado", 8)
encabezados(det, 11, ["Opción", "USD por producto", "S/ por producto", "S/ por 100 al día",
                      "Cómo se compone"], hasta_col=8)
det.merge_cells("E11:H11")

voz = [
    ("Live API · conversación",
     "=((Supuestos!B32+Supuestos!B33)/60)*Supuestos!B16+(Supuestos!B34/60)*Supuestos!B17",
     "30 s de micrófono a 0,005/min + 7 s del modelo a 0,018/min"),
    ("Dictado + TTS del teléfono",
     "=((Supuestos!B32+Supuestos!B33)*32*Supuestos!B8+150*Supuestos!D8)/1000000",
     "30 s × 32 tokens de audio + 150 de texto; el TTS es gratis"),
]
for indice, (texto, usd_producto, nota) in enumerate(voz):
    fila = 12 + indice
    fila_datos(det, fila, [texto, usd_producto, f"=B{fila}*Supuestos!$B$4", f"=C{fila}*100", nota],
               [None, FMT_USD_UNIT, FMT_PEN_UNIT, FMT_PEN, None],
               relleno=FILL_GREEN if indice == 1 else None)
    det.merge_cells(start_row=fila, start_column=5, end_row=fila, end_column=8)
    det.cell(row=fila, column=5).font = NOTE_FONT
    det.cell(row=fila, column=5).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
    pintar(det, fila, 5, 8, relleno=FILL_GREEN if indice == 1 else None)
    det.row_dimensions[fila].height = 26

seccion(det, 15, "3. Costo por producto inventariado", 8)
encabezados(det, 16, ["Escenario", "S/ por producto", "Cómo se compone"], hasta_col=8)
det.merge_cells("C16:H16")

productos = [
    ("Con generador de imágenes", "=1.2*G5+0.25*G6+1*G7",
     "1,2 escaneos + 0,25 dictados + 1 imagen", None),
    ("Sin generador · foto directa", "=1.2*G5+0.25*G6",
     "1,2 escaneos + 0,25 dictados, sin imagen", FILL_GREEN),
]
for indice, (texto, formula, nota, relleno) in enumerate(productos):
    fila = 17 + indice
    fila_datos(det, fila, [texto, formula, nota], [None, FMT_PEN_UNIT, None], relleno=relleno)
    det.merge_cells(start_row=fila, start_column=3, end_row=fila, end_column=8)
    det.cell(row=fila, column=3).font = NOTE_FONT
    det.cell(row=fila, column=3).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
    pintar(det, fila, 3, 8, relleno=relleno)
    det.row_dimensions[fila].height = 22

# ============================================================================
# Hoja 3 — Supuestos
# ============================================================================
sup = wb.create_sheet("Supuestos")
sup.sheet_properties.tabColor = "C9D3E0"
for col, ancho in {"A": 48, "B": 15, "C": 15, "D": 15, "E": 15, "F": 40}.items():
    sup.column_dimensions[col].width = ancho

titulo(sup, 1, "Supuestos", 6)
sup.merge_cells("A2:F2")
sup["A2"] = "Cambiar cualquier celda azul recalcula el Resumen y el Detalle."
sup["A2"].font = SUB_FONT
sup["A2"].alignment = Alignment(horizontal="left", vertical="center", indent=1, wrap_text=True)

fila_datos(sup, 4, ["Tipo de cambio (S/ por USD)", 3.46, "Mercado, 31/10/2026", "cuantoestaeldolar.pe"],
           [None, FMT_RATE, None, None], relleno=FILL_INPUT)
sup.cell(row=4, column=1).font = BOLD_FONT
sup.cell(row=4, column=3).font = NOTE_FONT
pintar(sup, 4, 1, 4, relleno=FILL_INPUT)

seccion(sup, 6, "1. Precios de Gemini (USD por millón de tokens)", 6)
encabezados(sup, 7, ["Modelo", "Entrada texto/imagen", "Entrada audio", "Salida texto", "Salida imagen"],
            hasta_col=5)
precios = [
    ("gemini-3.5-flash-lite", 0.30, 0.30, 2.50, 0),
    ("gemini-3.1-flash-lite", 0.25, 0.50, 1.50, 0),
    ("gemini-2.5-flash-lite", 0.10, 0.30, 0.40, 0),
    ("gemini-3.1-flash-lite-image", 0.25, 0, 1.50, 30.00),
    ("gemini-3.1-flash-image", 0.50, 0, 3.00, 60.00),
]
for indice, valores in enumerate(precios):
    fila = 8 + indice
    fila_datos(sup, fila, list(valores), [None, FMT_PRICE, FMT_PRICE, FMT_PRICE, FMT_PRICE],
               relleno=FILL_INPUT)
    sup.cell(row=fila, column=1).alignment = Alignment(horizontal="left", vertical="center")
    pintar(sup, fila, 1, 5, relleno=FILL_INPUT)

seccion(sup, 14, "2. Live API · precio por minuto de audio", 6)
encabezados(sup, 15, ["Concepto", "USD por minuto", "Nota"], hasta_col=6)
sup.merge_cells("C15:F15")
live = [
    ("Entrada de audio · habla el cliente", 0.005, "3,00 USD por millón de tokens"),
    ("Salida de audio · habla el modelo", 0.018, "12,00 USD por millón de tokens"),
]
for indice, (concepto, valor, nota) in enumerate(live):
    fila = 16 + indice
    fila_datos(sup, fila, [concepto, valor, nota, "", "", ""],
               [None, FMT_USD_UNIT, None, None, None, None], relleno=FILL_INPUT)
    sup.merge_cells(start_row=fila, start_column=3, end_row=fila, end_column=6)
    sup.cell(row=fila, column=3).font = NOTE_FONT
    sup.cell(row=fila, column=3).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
    pintar(sup, fila, 1, 6, relleno=FILL_INPUT)
    sup.row_dimensions[fila].height = 22

seccion(sup, 19, "3. Consumo por operación (tokens)", 6)
encabezados(sup, 20, ["Operación", "Tokens entrada", "Tokens salida", "Cómo se calcula"], hasta_col=6)
sup.merge_cells("D20:F20")
tokens = [
    ("Escaneo de hoja o nota (foto)", 1212, 150, "1.032 de imagen (4 tiles × 258) + 180 de instrucción"),
    ("Dictado corto (20 s)", 700, 120, "20 s × 32 tokens/s + 60 de instrucción"),
    ("Imagen de catálogo 1K", 1112, 1120, "1.032 de la foto + 80 de prompt; salida de 1.120 tokens"),
    ("Consulta de texto", 400, 250, "Pregunta corta sobre el inventario"),
]
for indice, (nombre, tok_in, tok_out, detalle) in enumerate(tokens):
    fila = 21 + indice
    fila_datos(sup, fila, [nombre, tok_in, tok_out, detalle], [None, FMT_INT, FMT_INT, None],
               relleno=FILL_INPUT)
    sup.merge_cells(start_row=fila, start_column=4, end_row=fila, end_column=6)
    sup.cell(row=fila, column=4).font = NOTE_FONT
    sup.cell(row=fila, column=4).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
    pintar(sup, fila, 1, 6, relleno=FILL_INPUT)
    sup.row_dimensions[fila].height = 22

seccion(sup, 26, "4. Uso diario y tiempos de la voz", 6)
encabezados(sup, 27, ["Concepto", "Valor", "Nota"], hasta_col=6)
sup.merge_cells("C27:F27")
usos = [
    ("Escaneos de hoja o nota", 5, "Facturas de proveedor y cuaderno de ventas", FMT_INT),
    ("Productos registrados o vendidos al día", 30, "Cada uno con su dictado", FMT_INT),
    ("Consultas de texto", 10, "Preguntas al asistente sobre el negocio", FMT_INT),
    ("Días por mes", 30, "Mes comercial", FMT_INT),
    ("Segundos de voz por producto", 25, "Lo que tarda en dictar un producto", FMT_INT),
    ("Segundos de silencio antes de cortar", 5, "Si nadie habla, el dictado se cierra", FMT_INT),
    ("Segundos de respuesta hablada del modelo", 7, "Solo en Live: es lo que se cobra como salida", FMT_INT),
]
for indice, (concepto, valor, nota, formato) in enumerate(usos):
    fila = 28 + indice
    fila_datos(sup, fila, [concepto, valor, nota, "", "", ""], [None, formato, None, None, None, None],
               relleno=FILL_INPUT)
    sup.merge_cells(start_row=fila, start_column=3, end_row=fila, end_column=6)
    sup.cell(row=fila, column=3).font = NOTE_FONT
    sup.cell(row=fila, column=3).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
    pintar(sup, fila, 1, 6, relleno=FILL_INPUT)
    sup.row_dimensions[fila].height = 22

seccion(sup, 37, "5. Fuentes", 6)
fuentes = [
    "Precios de Gemini: ai.google.dev/gemini-api/docs/pricing (consultado el 31/10/2026, nivel estándar).",
    "Live API: 3,00 USD por millón de tokens de entrada y 12,00 de salida (0,005 y 0,018 USD por minuto).",
    "Tokens de imagen: 258 por tile de 768×768; una foto de 1024×1024 son 4 tiles (1.032 tokens).",
    "Audio: 32 tokens por segundo.",
    "TTS del teléfono (Android TextToSpeech): sin costo, corre en el equipo.",
    "El corte a los 5 segundos de silencio evita pagar el tiempo en que nadie habla.",
    "La Live API exige cuenta de facturación, por eso el reporte no modela cuota gratuita.",
    "Tipo de cambio: cuantoestaeldolar.pe, mercado del 31/10/2026 (compra 3,458 / venta 3,467).",
    "No incluye IGV ni comisiones de tarjeta; Google factura en dólares.",
]
for indice, texto in enumerate(fuentes):
    fila = 38 + indice
    sup.merge_cells(start_row=fila, start_column=1, end_row=fila, end_column=6)
    celda = sup.cell(row=fila, column=1, value=f"· {texto}")
    celda.font = NOTE_FONT
    celda.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True, indent=1)
    sup.row_dimensions[fila].height = 20

# ============================================================================
# Hoja 4 — Infraestructura
# ============================================================================
inf = wb.create_sheet("Infraestructura")
inf.sheet_properties.tabColor = "5B6B7C"
for col, ancho in {"A": 44, "B": 15, "C": 15, "D": 44}.items():
    inf.column_dimensions[col].width = ancho

titulo(inf, 1, "Infraestructura y servicios", 4)
inf.merge_cells("A2:D2")
inf["A2"] = "Cloud Run con min-instances 0, PostgreSQL en Supabase y el backoffice en Cloudflare Pages."
inf["A2"].font = SUB_FONT
inf["A2"].alignment = Alignment(horizontal="left", vertical="center", indent=1, wrap_text=True)

encabezados(inf, 4, ["Concepto", "USD/mes", "S//mes", "Nota"])
servicios = [
    ("Cloud Run · backend FastAPI", 0, "Cubierto por el nivel gratuito mensual"),
    ("Supabase · PostgreSQL", 0, "Plan gratuito (500 MB)"),
    ("Cloudflare Pages + R2", 0, "Plan gratuito"),
    ("Dominio grupoceaperu.com", 1.00, "≈ USD 12 al año, prorrateado"),
    ("Google Play Console", 0, "USD 25 pago único"),
    ("IA de 1 cliente · 30 productos nuevos al mes", "=Detalle!B17*30/Supuestos!$B$4",
     "Con generador; sin generador usa Detalle!B18"),
]
for indice, (concepto, usd, nota) in enumerate(servicios):
    fila = 5 + indice
    fila_datos(inf, fila, [concepto, usd, f"=B{fila}*Supuestos!$B$4", nota],
               [None, FMT_USD, FMT_PEN, None])
    inf.cell(row=fila, column=4).font = NOTE_FONT
    inf.cell(row=fila, column=4).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
    inf.row_dimensions[fila].height = 22

fila_datos(inf, 11, ["Total mensual (1 cliente)", "=SUM(B5:B10)", "=B11*Supuestos!$B$4",
                     "Sin voz ni ventas del día"],
           [None, FMT_USD, FMT_PEN, None], relleno=FILL_TOTAL, fuente=BOLD_FONT)
inf.cell(row=11, column=4).font = NOTE_FONT
pintar(inf, 11, 1, 4, relleno=FILL_TOTAL)

wb.properties.title = "Costos en soles — inventario, voz por producto y uso diario"
wb.properties.creator = "CEA GROUP"

wb.save(r"C:/Users/Lenovo/Desktop/proyecto2/miniapp-notas-ferreteria/Reporte_costos_simple.xlsx")
print("Workbook generado")
