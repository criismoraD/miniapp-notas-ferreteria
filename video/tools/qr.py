#!/usr/bin/env python3
"""Genera la matriz de un código QR (segno, corrección Q) para dibujarlo nítido en el lienzo.

    python tools/qr.py "https://…" assets/cea/qr_apk.json
→ {"url": …, "n": módulos por lado, "filas": ["0101…", …]} (sin el margen blanco, que lo pone el dibujo).
"""
import json
import sys

import segno

url, salida = sys.argv[1], sys.argv[2]
qr = segno.make(url, error='q', micro=False)
filas = [''.join('1' if c else '0' for c in fila) for fila in qr.matrix]
json.dump({'url': url, 'version': qr.version, 'error': qr.error, 'n': len(filas), 'filas': filas}, open(salida, 'w'), indent=0)
print(f'{salida}: versión {qr.version}, corrección {qr.error}, {len(filas)}×{len(filas)} módulos')
