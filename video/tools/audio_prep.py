#!/usr/bin/env python3
"""Prepara la locución de un video (por defecto el anuncio; `--project <nombre>`).

Proyectos: anuncio, tutorial (ferretería) y anuncio-negocios, tutorial-negocios
(versiones para cualquier rubro).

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
import sys

import imageio_ffmpeg
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, resample_poly, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
RAW = os.path.join(ROOT, "assets", "audio", "raw")
BUILD_ROOT = os.path.join(ROOT, "build")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

SR = 48000
BPM = 120.0
BEAT = 60.0 / BPM
GRID = BEAT / 2        # corcheas: 0.25 s
ENV_RATE = 100         # envolventes a 100 Hz

# --------------------------------------------------------------------------
# Guiones por proyecto. cut = tiempos aproximados en el audio original; los
# cortes se ajustan solos al silencio más cercano. Las marcas (en segundos del
# audio original) sirven para sincronizar animaciones.
# --------------------------------------------------------------------------
# Cierre común a los cuatro videos: el número de WhatsApp, dígito por dígito.
WA_SEG = dict(id="n_whatsapp", src="cierre_whatsapp.wav", speaker="narradora",
              text="Escríbenos al WhatsApp: 997 489 442.",
              cut=(0.0, 7.04), max_pause=0.24,
              marks={"escribenos": 0.31, "whatsapp": 1.04,
                     "d1": 2.12, "d2": 2.42, "d3": 2.78,
                     "d4": 3.82, "d5": 4.38, "d6": 4.78,
                     "d7": 5.54, "d8": 5.96, "d9": 6.32})
WA_TEMPO = 1.1   # los dígitos del TTS son lentos: se aceleran un poco más que la narración

AD_SEGMENTS = [
    dict(id="dj_cuentas", src="donjose_cuentas.wav", speaker="donjose",
         text="¡Uy, otra vez no me cuadran las cuentas!",
         cut=(0.0, 3.68),
         marks={"uy": 0.30, "otra": 0.97, "cuadran": 2.15, "cuentas": 2.86}),
    dict(id="n_marca", src="narracion.wav", speaker="narradora",
         text="Con Manos a la Obra, tu ferretería cabe en tu celular.",
         cut=(2.95, 6.87),
         marks={"marca": 3.45, "marca_fin": 4.42, "rubro": 4.64, "celular": 6.10}),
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
    WA_SEG,
]
AD_SCHEDULE = {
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

TUT_SEGMENTS = [
    dict(id="n_intro", src="tutorial_narracion.wav", speaker="narradora",
         text="Así funciona Manos a la Obra.",
         cut=(0.0, 2.84),
         marks={"asi": 0.28, "marca": 1.40}),
    dict(id="n_paso1", src="tutorial_narracion.wav", speaker="narradora",
         text="Primero, agrega tus productos con una foto: la inteligencia artificial completa sus datos.",
         cut=(2.84, 9.03),
         marks={"primero": 3.19, "productos": 4.47, "foto": 5.33, "ia": 6.26,
                "completa": 7.53, "datos": 8.12}),
    dict(id="n_paso2", src="tutorial_narracion.wav", speaker="narradora",
         text="¿Un cliente trae su lista escrita a mano? Tómale foto, y la aplicación encuentra cada producto.",
         cut=(9.03, 15.68),
         marks={"cliente": 9.60, "lista": 10.26, "mano": 11.26, "foto": 12.50,
                "aplicacion": 13.35, "encuentra": 13.95, "producto": 14.78}),
    dict(id="n_paso3", src="tutorial_narracion.wav", speaker="narradora",
         text="Para vender, solo habla.",
         cut=(15.68, 18.10),
         marks={"vender": 16.30, "solo": 16.97, "habla": 17.30}),
    dict(id="dj_venta", src="tutorial_donjose.wav", speaker="donjose",
         text="Vendí dos martillos y dos alicates.",
         cut=(0.0, 3.76),
         marks={"vendi": 0.28, "dos": 0.99, "item1": 1.18, "dos2": 1.80, "item2": 2.27}),
    dict(id="n_lista", src="tutorial_narracion.wav", speaker="narradora",
         text="¡Y la venta queda lista!",
         cut=(18.10, 20.08),
         marks={"venta": 18.72, "lista": 19.25}),
    dict(id="n_paso4", src="tutorial_narracion.wav", speaker="narradora",
         text="Cobra como prefieras, y comparte la boleta en PDF.",
         cut=(20.08, 24.12),
         marks={"cobra": 20.47, "prefieras": 21.13, "comparte": 22.04, "boleta": 22.58, "pdf": 22.92}),
    dict(id="n_paso5", src="tutorial_narracion.wav", speaker="narradora",
         text="El stock se descuenta solo, y ves tus ventas del día.",
         cut=(24.12, 28.0),
         marks={"stock": 24.65, "descuenta": 25.10, "solo": 25.75, "ventas": 26.90, "dia": 27.32}),
    # El cierre de los tutoriales es solo el WhatsApp (el nombre ya está en pantalla y
    # en la intro): así ambos quedan por debajo de los 40 s.
    WA_SEG,
]
TUT_SCHEDULE = {
    "n_intro": dict(at=0.55),
    "n_paso1": dict(gap=0.84, grid=GRID),
    "n_paso2": dict(gap=1.05, grid=GRID),
    "n_paso3": dict(gap=0.95, grid=GRID),
    "dj_venta": dict(gap=0.30, grid=GRID),
    "n_lista": dict(gap=0.25, grid=GRID),
    "n_paso4": dict(gap=0.50, grid=GRID),
    "n_paso5": dict(gap=0.95, grid=GRID),
    "n_whatsapp": dict(gap=0.85, grid=GRID),
}


def swap(segments, **new):
    """Copia una lista de segmentos reemplazando los indicados por id."""
    return [new.get(s["id"], s) for s in segments]


# GROUP CEA · Video 1 «¿Cómo elaborar un marco teórico?» — narradora con voz TTS voice-02
# (un clip por escena; en pantalla, el búho de la marca). Guion adaptado de 60 s a ≤ 45 s.
CEA_MT_SEGMENTS = [
    dict(id="s1_gancho", src="cea_s1_gancho.wav", speaker="narradora",
         text="¿Estás elaborando tu tesis y no sabes cómo hacer el marco teórico? "
              "¡Aquí te explicamos cómo organizarlo, paso a paso!",
         cut=(0.0, 99.0), max_pause=0.30,
         marks={"estas": 0.33, "tesis": 1.58, "sabes": 2.27, "marco": 3.48, "pregunta_fin": 4.30,
                "aqui": 4.87, "explicamos": 5.38, "organizarlo": 6.31, "paso": 7.38}),
    dict(id="s2_antecedentes", src="cea_s2_antecedentes.wav", speaker="narradora",
         text="Primero, busca antecedentes. Revisa tesis y artículos científicos sobre tu tema: "
              "qué se investigó, con qué métodos, y qué resultados obtuvieron.",
         cut=(0.0, 99.0),
         marks={"primero": 0.29, "busca": 1.07, "antecedentes": 1.48, "revisa": 2.79, "tesis": 3.36,
                "articulos": 3.82, "tema": 5.65, "investigo": 6.49, "metodos": 7.82,
                "resultados": 9.07, "obtuvieron": 10.10}),
    dict(id="s3_bases", src="cea_s3_bases.wav", speaker="narradora",
         text="Segundo, identifica las teorías y modelos que explican tus variables. "
              "No se trata de copiar información, sino de comprenderla y relacionarla con tu investigación.",
         cut=(0.0, 99.0),
         marks={"segundo": 0.28, "identifica": 1.38, "teorias": 2.33, "modelos": 3.13, "variables": 4.46,
                "no_copiar": 5.47, "copiar": 6.48, "sino": 7.84, "comprenderla": 8.41,
                "relacionarla": 9.34, "investigacion": 10.55}),
    dict(id="s4_conceptos", src="cea_s4_conceptos.wav", speaker="narradora",
         text="Tercero, define los conceptos clave con fuentes académicas confiables, "
              "y cita correctamente a los autores.",
         cut=(0.0, 99.0),
         marks={"tercero": 0.39, "define": 1.33, "conceptos": 2.05, "clave": 2.68, "fuentes": 3.22,
                "confiables": 4.46, "cita": 5.29, "autores": 6.90}),
    dict(id="s5_cierre", src="cea_s5_cierre.wav", speaker="narradora",
         text="¡Y recuerda! Un buen marco teórico no es una colección de textos copiados, "
              "sino una base científica que sustenta tu investigación.",
         cut=(0.0, 99.0),
         marks={"recuerda": 0.27, "buen": 1.46, "marco": 1.89, "no_es": 2.98, "coleccion": 3.74,
                "copiados": 4.85, "sino": 5.68, "base": 6.38, "cientifica": 6.73, "sustenta": 7.58,
                "investigacion": 8.28}),
    dict(id="s6_cta", src="cea_s6_cta.wav", speaker="narradora",
         text="Sigue a Grupo CEA para aprender más sobre tu tesis.",   # en el TTS: «Grupo Cea»
         cut=(0.0, 99.0),
         marks={"sigue": 0.28, "marca": 0.85, "aprender": 1.97, "tesis": 3.32}),
]
CEA_MT_SCHEDULE = {
    "s1_gancho": dict(at=0.35),
    "s2_antecedentes": dict(gap=0.36, grid=GRID / 4),
    "s3_bases": dict(gap=0.36, grid=GRID / 4),
    "s4_conceptos": dict(gap=0.34, grid=GRID / 4),
    "s5_cierre": dict(gap=0.38, grid=GRID / 4),
    "s6_cta": dict(gap=0.30, grid=GRID / 4),
}


# GROUP CEA · Video 2 «¿Cómo elegir el tema de tu tesis?» — misma voz (voice-02) y mismo búho.
# Guion adaptado de 55–60 s a ≤ 45 s. Marcas medidas con tools/align_words.py (tiempo del archivo).
CEA_TT_SEGMENTS = [
    dict(id="s1_gancho", src="cea2_s1_gancho.wav", speaker="narradora",
         text="¿Todavía no sabes qué tema elegir para tu tesis? "
              "¡Cuidado! Un tema demasiado amplio puede complicar toda tu investigación.",
         cut=(0.0, 99.0), max_pause=0.30,
         marks={"todavia": 0.28, "tema": 1.41, "elegir": 1.63, "tesis": 2.73, "pregunta_fin": 3.10,
                "cuidado": 3.68, "un": 4.56, "demasiado": 5.20, "amplio": 5.85, "complicar": 6.70,
                "investigacion": 7.75}),
    dict(id="s2_problema", src="cea2_s2_problema.wav", speaker="narradora",
         text="Primero, identifica una situación que merezca ser investigada. "
              "Puede surgir de tu entorno profesional, de una organización o de estudios anteriores.",
         cut=(0.0, 99.0),
         marks={"primero": 0.26, "identifica": 0.94, "situacion": 1.89, "merezca": 2.63,
                "investigada": 3.25, "puede": 4.51, "surgir": 4.74, "entorno": 5.16, "profesional": 5.60,
                "de_una": 6.31, "organizacion": 6.80, "o": 8.17, "estudios": 8.33, "anteriores": 8.85}),
    dict(id="s3_verifica", src="cea2_s3_verifica.wav", speaker="narradora",
         text="Segundo, comprueba que existan fuentes académicas confiables y que puedas acceder a los datos. "
              "Un tema interesante también debe ser viable.",
         cut=(0.0, 99.0),
         marks={"segundo": 0.35, "comprueba": 1.29, "existan": 1.87, "fuentes": 2.48, "academicas": 2.80,
                "confiables": 3.51, "y": 4.50, "puedas": 4.85, "acceder": 5.10, "datos": 5.75, "un": 6.72,
                "interesante": 7.11, "tambien": 8.05, "debe": 8.53, "viable": 9.07}),
    dict(id="s4_delimita", src="cea2_s4_delimita.wav", speaker="narradora",
         text="Tercero, delimita qué estudiarás, en quiénes, dónde y, cuando corresponda, en qué periodo. "
              "Por ejemplo, pasa de la satisfacción laboral en general a la de los trabajadores "
              "de una empresa específica.",
         cut=(0.0, 99.0),
         marks={"tercero": 0.26, "delimita": 1.26, "que": 2.05, "en": 3.38, "quienes": 3.52, "donde": 4.67,
                "cuando": 5.59, "en_que": 7.25, "periodo": 7.70, "por": 8.77, "ejemplo": 8.92, "pasa": 9.78,
                "satisfaccion": 10.32, "laboral": 10.86, "general": 11.42, "trabajadores": 12.83,
                "empresa": 13.85, "especifica": 14.52}),
    dict(id="s5_cierre", src="cea2_s5_cierre.wav", speaker="narradora",
         text="Un tema bien delimitado te ayuda a formular mejores objetivos y preguntas de investigación.",
         cut=(0.0, 99.0),
         marks={"un": 0.26, "delimitado": 0.96, "ayuda": 2.11, "formular": 2.40, "mejores": 3.14,
                "objetivos": 3.63, "preguntas": 4.63, "investigacion": 5.16}),
    dict(id="s6_cta", src="cea2_s6_cta.wav", speaker="narradora",
         text="Guarda este video y síguenos para aprender más.",
         cut=(0.0, 99.0),
         marks={"guarda": 0.28, "video": 0.95, "siguenos": 1.68, "aprender": 2.58, "mas": 3.18}),
]
# GROUP CEA · video 3 «¿Cómo elegir la metodología de tu tesis?» (texto literal del guion; marcas en
# tiempo de archivo, verificadas con energía + sibilantes)
CEA_MET_SEGMENTS = [
    dict(id="s1_gancho", src="cea3_s1_gancho.wav", speaker="narradora",
         text="¿No sabes si tu tesis debe ser cuantitativa o cualitativa? "
              "La respuesta depende de lo que quieras investigar.",
         cut=(0.0, 99.0), max_pause=0.30,
         marks={"no": 0.27, "sabes": 0.38, "tesis": 0.99, "debe": 1.38, "cuantitativa": 1.83, "o": 2.71,
                "cualitativa": 2.76, "pregunta_fin": 3.94, "respuesta": 4.65, "depende": 5.13, "quieras": 6.21,
                "investigar": 6.48}),
    dict(id="s2_cuanti", src="cea3_s2_cuanti.wav", speaker="narradora",
         text="El enfoque cuantitativo es útil cuando necesitas medir variables, analizar datos numéricos "
              "o evaluar relaciones mediante procedimientos estadísticos.",
         cut=(0.0, 99.0),
         marks={"el": 0.28, "cuantitativo": 0.88, "util": 2.02, "necesitas": 2.77, "medir": 3.45,
                "variables": 3.63, "analizar": 4.69, "datos": 5.17, "numericos": 5.60, "o": 6.67,
                "evaluar": 6.73, "relaciones": 6.95, "mediante": 7.66, "procedimientos": 8.19,
                "estadisticos": 9.05}),
    dict(id="s3_cuali", src="cea3_s3_cuali.wav", speaker="narradora",
         text="El enfoque cualitativo permite comprender experiencias, opiniones y significados. "
              "Puede utilizar entrevistas, observaciones y análisis de documentos, según los objetivos "
              "del estudio.",
         cut=(0.0, 99.0),
         marks={"el": 0.28, "cualitativo": 0.91, "permite": 1.90, "comprender": 2.54, "experiencias": 2.94,
                "opiniones": 4.15, "y": 5.11, "significados": 5.22, "puede": 6.73, "utilizar": 6.90,
                "entrevistas": 7.38, "observaciones": 8.54, "analisis": 9.89, "documentos": 10.57,
                "segun": 11.67, "objetivos": 12.06, "estudio": 12.74}),
    dict(id="s4_decide", src="cea3_s4_decide.wav", speaker="narradora",
         text="Antes de elegir, revisa tu pregunta de investigación, tus objetivos, el tipo de información "
              "que necesitas y las orientaciones metodológicas de tu universidad.",
         cut=(0.0, 99.0),
         marks={"antes": 0.26, "elegir": 0.83, "revisa": 1.63, "pregunta": 2.23, "investigacion": 2.79,
                "tus": 4.07, "objetivos": 4.34, "el": 5.32, "tipo": 5.38, "informacion": 5.68,
                "necesitas": 6.35, "y": 6.98, "orientaciones": 7.80, "metodologicas": 8.57,
                "universidad": 9.68}),
    dict(id="s5_cierre", src="cea3_s5_cierre.wav", speaker="narradora",
         text="No elijas una metodología solo porque parece más fácil. "
              "Elige la que responda mejor a tu investigación.",
         cut=(0.0, 99.0),
         marks={"no": 0.28, "metodologia": 0.88, "solo": 1.89, "porque": 2.39, "parece": 2.69, "mas": 3.04,
                "facil": 3.25, "elige": 4.12, "responda": 4.81, "mejor": 5.36, "investigacion": 5.92}),
    dict(id="s6_cta", src="cea3_s6_cta.wav", speaker="narradora",
         text="¡Síguenos para aprender más sobre tesis!",
         cut=(0.0, 99.0),
         marks={"siguenos": 0.37, "aprender": 1.06, "mas": 1.66, "sobre": 1.96, "tesis": 2.20}),
]

# GROUP CEA · video 4 «¿Cómo analizar los resultados de tu tesis?» (guion de 60 s condensado a ≤ 45 s;
# marcas en tiempo de archivo: DTW + revisión con energía y sibilantes)
CEA_RES_SEGMENTS = [
    dict(id="s1_gancho", src="cea4_s1_gancho.wav", speaker="narradora",
         text="¿Ya recopilaste tus datos, pero no sabes cómo analizar los resultados de tu tesis? "
              "Presta atención.",
         cut=(0.0, 99.0), max_pause=0.30,
         marks={"ya": 0.30, "recopilaste": 0.40, "datos": 1.20, "pero": 1.59, "no": 1.93, "sabes": 2.08,
                "como": 2.52, "analizar": 2.79, "resultados": 3.68, "tesis": 4.54, "pregunta_fin": 5.00,
                "presta": 5.48, "atencion": 5.75}),
    dict(id="s2_organiza", src="cea4_s2_organiza.wav", speaker="narradora",
         text="Primero, revisa que tus datos estén completos, bien registrados y organizados. "
              "Si usas encuestas, verifica la codificación de las respuestas antes de analizar.",
         cut=(0.0, 99.0),
         marks={"primero": 0.28, "revisa": 1.08, "datos": 1.83, "esten": 2.14, "completos": 2.56, "bien": 3.60,
                "registrados": 3.74, "organizados": 4.52, "si": 6.36, "usas": 6.51, "encuestas": 6.78,
                "verifica": 7.83, "codificacion": 8.47, "respuestas": 9.44, "antes": 10.29, "analizar": 10.55}),
    dict(id="s3_selecciona", src="cea4_s3_selecciona.wav", speaker="narradora",
         text="Segundo, selecciona el análisis según tus objetivos, el diseño de investigación y las "
              "características de tus variables. Puedes necesitar estadísticas descriptivas o pruebas "
              "inferenciales.",
         cut=(0.0, 99.0),
         marks={"segundo": 0.24, "selecciona": 1.18, "analisis": 1.66, "segun": 2.58, "objetivos": 3.02,
                "diseno": 4.13, "investigacion": 4.42, "caracteristicas": 5.84, "variables": 7.14, "puedes": 8.36,
                "necesitar": 8.58, "estadisticas": 9.02, "descriptivas": 9.69, "o": 10.39, "pruebas": 10.58,
                "inferenciales": 10.98}),
    dict(id="s4_interpreta", src="cea4_s4_interpreta.wav", speaker="narradora",
         text="Tercero, explica qué significan los resultados y cómo responden a tus objetivos. No basta con "
              "mostrar porcentajes o valores: interprétalos correctamente y evita conclusiones que tus datos "
              "no permiten sostener.",
         cut=(0.0, 99.0),
         marks={"tercero": 0.44, "explica": 1.38, "significan": 2.02, "resultados": 2.75, "responden": 4.19,
                "objetivos": 4.92, "no": 6.16, "basta": 6.33, "mostrar": 6.83, "porcentajes": 7.32,
                "valores": 8.11, "interpretalos": 9.07, "correctamente": 10.00, "evita": 11.31,
                "conclusiones": 11.79, "datos": 13.03, "permiten": 13.40, "sostener": 13.70}),
    dict(id="s5_cierre", src="cea4_s5_cierre.wav", speaker="narradora",
         text="Recuerda: analizar no es solo calcular, sino comprender lo que los datos revelan.",
         cut=(0.0, 99.0),
         marks={"recuerda": 0.25, "analizar": 1.35, "solo": 2.41, "calcular": 2.85, "sino": 3.97,
                "comprender": 4.22, "datos": 5.30, "revelan": 5.72}),
    dict(id="s6_cta", src="cea4_s6_cta.wav", speaker="narradora",
         text="Sigue a Grupo Cea para aprender más.",
         cut=(0.0, 99.0),
         marks={"sigue": 0.27, "grupo": 0.83, "cea": 1.36, "aprender": 1.99, "mas": 2.32}),
]

# GROUP CEA · video 5 «¿Cómo prepararte para sustentar tu tesis?» (guion de 60 s condensado a ≤ 45 s;
# marcas en tiempo de archivo: DTW + revisión con energía y sibilantes)
CEA_SUS_SEGMENTS = [
    dict(id="s1_gancho", src="cea5_s1_gancho.wav", speaker="narradora",
         text="¿Se acerca tu sustentación y te preocupa no saber qué responder? "
              "Prepararte con anticipación marca la diferencia.",
         cut=(0.0, 99.0), max_pause=0.30,
         marks={"se": 0.28, "acerca": 0.42, "sustentacion": 0.78, "te": 2.00, "preocupa": 2.09, "no": 2.83,
                "saber": 3.04, "responder": 3.47, "pregunta_fin": 4.08, "prepararte": 4.76, "anticipacion": 5.35,
                "marca": 6.47, "diferencia": 7.03}),
    dict(id="s2_domina", src="cea5_s2_domina.wav", speaker="narradora",
         text="Primero, repasa tu problema, objetivos, metodología y resultados. "
              "Comprende por qué tomaste cada decisión; no te limites a memorizar diapositivas.",
         cut=(0.0, 99.0),
         marks={"primero": 0.30, "repasa": 1.04, "problema": 1.70, "objetivos": 2.59, "metodologia": 3.64,
                "resultados": 4.62, "comprende": 5.96, "por": 6.53, "tomaste": 7.04, "cada": 7.50, "decision": 7.72,
                "no": 8.87, "limites": 9.08, "memorizar": 9.55, "diapositivas": 10.39}),
    dict(id="s3_diapositivas", src="cea5_s3_diapositivas.wav", speaker="narradora",
         text="Segundo, usa diapositivas claras, con poco texto y gráficos legibles. "
              "Organiza la presentación para explicar el proceso de investigación y destacar tus hallazgos.",
         cut=(0.0, 99.0),
         marks={"segundo": 0.29, "usa": 1.17, "diapositivas": 1.47, "claras": 2.40, "con": 3.17, "poco": 3.47,
                "texto": 3.79, "graficos": 4.46, "legibles": 4.94, "organiza": 6.14, "presentacion": 6.88,
                "explicar": 7.75, "proceso": 8.37, "investigacion": 8.84, "destacar": 10.04, "hallazgos": 10.82}),
    dict(id="s4_preguntas", src="cea5_s4_preguntas.wav", speaker="narradora",
         text="Tercero, practica preguntas sobre tu metodología, resultados, limitaciones y conclusiones. "
              "Ensaya respuestas claras, sustentadas en tu investigación y dentro del tiempo establecido.",
         cut=(0.0, 99.0),
         marks={"tercero": 0.28, "practica": 1.24, "preguntas": 1.58, "metodologia": 2.54, "resultados": 3.81,
                "limitaciones": 4.99, "conclusiones": 6.14, "ensaya": 7.49, "respuestas": 7.91, "claras": 8.66,
                "sustentadas": 9.43, "investigacion": 10.28, "dentro": 11.50, "tiempo": 12.13, "establecido": 12.37}),
    dict(id="s5_cierre", src="cea5_s5_cierre.wav", speaker="narradora",
         text="La seguridad se construye con preparación y práctica.",
         cut=(0.0, 99.0),
         marks={"la": 0.28, "seguridad": 0.50, "construye": 1.63, "preparacion": 2.26, "practica": 3.28}),
    dict(id="s6_cta", src="cea5_s6_cta.wav", speaker="narradora",
         text="En Grupo Cea podemos orientarte para preparar tus diapositivas y practicar tu sustentación. "
              "¡Escríbenos!",
         cut=(0.0, 99.0),
         marks={"en": 0.26, "grupo": 0.44, "cea": 0.80, "podemos": 1.30, "orientarte": 1.71, "preparar": 2.62,
                "diapositivas": 3.23, "practicar": 4.21, "sustentacion": 4.78, "escribenos": 5.93}),
]

# GROUP CEA · «¿Cómo formular el problema de tu tesis?» (guion de 25 s mejorado y extendido: un ejemplo que
# recorre los tres pasos + cierre y CTA de la serie; marcas: DTW + revisión con energía y sibilantes)
CEA_PRO_SEGMENTS = [
    dict(id="s1_gancho", src="cea6_s1_gancho.wav", speaker="narradora",
         text="¿No sabes cómo formular el problema de tu tesis? Sigue estos tres pasos.",
         cut=(0.0, 99.0), max_pause=0.30,
         marks={"no": 0.36, "sabes": 0.59, "como": 1.02, "formular": 1.31, "problema": 1.99, "tesis": 2.73,
                "pregunta_fin": 3.07, "sigue": 3.66, "tres": 4.37, "pasos": 4.68}),
    dict(id="s2_identifica", src="cea6_s2_identifica.wav", speaker="narradora",
         text="Primero, identifica una situación real que necesite ser estudiada, a partir de datos, dificultades "
              "o hechos concretos. Por ejemplo: en una empresa, aumentan las quejas de los clientes.",
         cut=(0.0, 99.0),
         marks={"primero": 0.30, "identifica": 1.04, "situacion": 1.87, "real": 2.42, "necesite": 3.29,
                "estudiada": 4.05, "partir": 5.21, "datos": 5.76, "dificultades": 6.51, "hechos": 7.62,
                "concretos": 8.04, "ejemplo": 9.42, "empresa": 10.58, "aumentan": 11.38, "quejas": 12.29,
                "clientes": 12.95}),
    dict(id="s3_pregunta", src="cea6_s3_pregunta.wav", speaker="narradora",
         text="Segundo, convierte esa situación en una pregunta clara y específica. Por ejemplo: ¿cómo se "
              "relaciona la calidad del servicio con la satisfacción del cliente?",
         cut=(0.0, 99.0),
         marks={"segundo": 0.30, "convierte": 1.16, "situacion": 2.05, "pregunta": 3.40, "clara": 4.08,
                "especifica": 4.47, "ejemplo": 5.82, "como": 6.85, "relaciona": 7.26, "calidad": 8.27,
                "servicio": 8.78, "satisfaccion": 9.65, "cliente": 10.48}),
    dict(id="s4_coherencia", src="cea6_s4_coherencia.wav", speaker="narradora",
         text="Tercero, verifica que tu objetivo general responda a esa pregunta y que ambos sean coherentes, "
              "con las mismas variables.",
         cut=(0.0, 99.0),
         marks={"tercero": 0.29, "verifica": 1.28, "objetivo": 1.74, "general": 2.48, "responda": 3.33,
                "pregunta": 4.46, "ambos": 5.45, "coherentes": 6.06, "mismas": 7.55, "variables": 7.91}),
    dict(id="s5_cierre", src="cea6_s5_cierre.wav", speaker="narradora",
         text="Un problema bien formulado orienta toda tu investigación.",
         cut=(0.0, 99.0),
         marks={"un": 0.28, "problema": 0.49, "bien": 1.12, "formulado": 1.35, "orienta": 2.18, "toda": 2.90,
                "investigacion": 3.23}),
    dict(id="s6_cta", src="cea6_s6_cta.wav", speaker="narradora",
         text="Sigue a Grupo Cea para aprender más sobre tu tesis.",
         cut=(0.0, 99.0),
         marks={"sigue": 0.36, "grupo": 0.59, "cea": 1.03, "aprender": 1.82, "tesis": 2.99}),
]

CEA_PRO_SCHEDULE = {
    "s1_gancho": dict(at=0.35),
    "s2_identifica": dict(gap=0.36, grid=GRID / 4),
    "s3_pregunta": dict(gap=0.36, grid=GRID / 4),
    "s4_coherencia": dict(gap=0.36, grid=GRID / 4),
    "s5_cierre": dict(gap=0.4, grid=GRID / 4),
    "s6_cta": dict(gap=0.32, grid=GRID / 4),
}

CEA_SUS_SCHEDULE = {
    "s1_gancho": dict(at=0.35),
    "s2_domina": dict(gap=0.32, grid=GRID / 4),
    "s3_diapositivas": dict(gap=0.32, grid=GRID / 4),
    "s4_preguntas": dict(gap=0.32, grid=GRID / 4),
    "s5_cierre": dict(gap=0.36, grid=GRID / 4),
    "s6_cta": dict(gap=0.30, grid=GRID / 4),
}

CEA_RES_SCHEDULE = {
    "s1_gancho": dict(at=0.35),
    "s2_organiza": dict(gap=0.32, grid=GRID / 4),
    "s3_selecciona": dict(gap=0.32, grid=GRID / 4),
    "s4_interpreta": dict(gap=0.32, grid=GRID / 4),
    "s5_cierre": dict(gap=0.36, grid=GRID / 4),
    "s6_cta": dict(gap=0.30, grid=GRID / 4),
}

CEA_MET_SCHEDULE = {
    "s1_gancho": dict(at=0.35),
    "s2_cuanti": dict(gap=0.34, grid=GRID / 4),
    "s3_cuali": dict(gap=0.34, grid=GRID / 4),
    "s4_decide": dict(gap=0.34, grid=GRID / 4),
    "s5_cierre": dict(gap=0.38, grid=GRID / 4),
    "s6_cta": dict(gap=0.30, grid=GRID / 4),
}

CEA_TT_SCHEDULE = {
    "s1_gancho": dict(at=0.35),
    "s2_problema": dict(gap=0.32, grid=GRID / 4),
    "s3_verifica": dict(gap=0.32, grid=GRID / 4),
    "s4_delimita": dict(gap=0.30, grid=GRID / 4),
    "s5_cierre": dict(gap=0.34, grid=GRID / 4),
    "s6_cta": dict(gap=0.28, grid=GRID / 4),
}

PROJECTS = {
    # Anuncio de ferretería (primer video)
    "anuncio": dict(
        narr_tempo=1.04, max_inner_pause=0.22, outro_tail=1.3,
        sources={"narracion.wav": "narr", "donjose_cuentas.wav": "dj", "donjose_pedido.wav": "dj",
                 "cierre_whatsapp.wav": ("narr", WA_TEMPO)},
        segments=AD_SEGMENTS,
        schedule=AD_SCHEDULE,
    ),
    # Tutorial "Así funciona" de ferretería (segundo video)
    "tutorial": dict(
        narr_tempo=1.04, max_inner_pause=0.26, outro_tail=1.4,
        sources={"tutorial_narracion.wav": "narr", "tutorial_donjose.wav": "dj",
                 "cierre_whatsapp.wav": ("narr", WA_TEMPO)},
        segments=TUT_SEGMENTS,
        schedule=TUT_SCHEDULE,
    ),
    # Anuncio para cualquier negocio
    "anuncio-negocios": dict(
        narr_tempo=1.04, max_inner_pause=0.22, outro_tail=1.3,
        sources={"narracion.wav": "narr", "negocios_marca.wav": "narr", "donjose_cuentas.wav": "dj",
                 "negocios_donjose.wav": "dj", "cierre_whatsapp.wav": ("narr", WA_TEMPO)},
        segments=swap(
            AD_SEGMENTS,
            n_marca=dict(id="n_marca", src="negocios_marca.wav", speaker="narradora",
                         text="Con Manos a la Obra, tu negocio cabe en tu celular.",
                         cut=(0.0, 4.20),
                         marks={"marca": 0.44, "marca_fin": 1.60, "rubro": 1.96, "celular": 3.12}),
            dj_pedido=dict(id="dj_pedido", src="negocios_donjose.wav", speaker="donjose",
                           text="Vendí dos americanos y dos queques.",
                           cut=(0.0, 3.24),
                           marks={"vendi": 0.31, "dos": 0.66, "item1": 0.84, "y": 1.52,
                                  "dos2": 1.62, "item2": 2.08}),
        ),
        schedule=AD_SCHEDULE,
    ),
    # Tutorial para cualquier negocio (boutique, librería y cafetería)
    "tutorial-negocios": dict(
        narr_tempo=1.04, max_inner_pause=0.26, outro_tail=1.4,
        sources={"tutorial_narracion.wav": "narr", "negocios_intro.wav": "narr",
                 "negocios_donjose.wav": "dj", "cierre_whatsapp.wav": ("narr", WA_TEMPO)},
        segments=swap(
            TUT_SEGMENTS,
            n_intro=dict(id="n_intro", src="negocios_intro.wav", speaker="narradora",
                         text="Así funciona Manos a la Obra, en cualquier negocio.",
                         cut=(0.0, 4.40),
                         marks={"asi": 0.27, "marca": 1.20, "negocio": 2.71}),
            dj_venta=dict(id="dj_venta", src="negocios_donjose.wav", speaker="donjose",
                          text="Vendí dos americanos y dos queques.",
                          cut=(0.0, 3.24),
                          marks={"vendi": 0.31, "dos": 0.66, "item1": 0.84, "dos2": 1.62, "item2": 2.08}),
        ),
        schedule=TUT_SCHEDULE,
    ),
    # GROUP CEA · «¿Cómo elaborar un marco teórico?» (voz pausada: se acelera un 16 %)
    "cea-marco-teorico": dict(
        narr_tempo=1.16, max_inner_pause=0.18, outro_tail=1.6,
        sources={s["src"]: "narr" for s in CEA_MT_SEGMENTS},
        segments=CEA_MT_SEGMENTS,
        schedule=CEA_MT_SCHEDULE,
    ),
    # GROUP CEA · «¿Cómo formular el problema de tu tesis?» (ritmo más relajado: hay margen hasta 45 s)
    "cea-problema": dict(
        narr_tempo=1.16, max_inner_pause=0.2, outro_tail=1.6,
        sources={s["src"]: "narr" for s in CEA_PRO_SEGMENTS},
        segments=CEA_PRO_SEGMENTS,
        schedule=CEA_PRO_SCHEDULE,
    ),
    # GROUP CEA · video 5 «¿Cómo prepararte para sustentar tu tesis?» (guion condensado; voz un 22 % más ágil)
    "cea-sustentacion": dict(
        narr_tempo=1.22, max_inner_pause=0.15, outro_tail=1.5,
        sources={s["src"]: "narr" for s in CEA_SUS_SEGMENTS},
        segments=CEA_SUS_SEGMENTS,
        schedule=CEA_SUS_SCHEDULE,
    ),
    # GROUP CEA · video 4 «¿Cómo analizar los resultados de tu tesis?» (guion condensado; voz un 21 % más ágil)
    "cea-resultados": dict(
        narr_tempo=1.21, max_inner_pause=0.15, outro_tail=1.5,
        sources={s["src"]: "narr" for s in CEA_RES_SEGMENTS},
        segments=CEA_RES_SEGMENTS,
        schedule=CEA_RES_SCHEDULE,
    ),
    # GROUP CEA · video 3 «¿Cómo elegir la metodología de tu tesis?» (texto literal; ritmo del video 2)
    "cea-metodologia": dict(
        narr_tempo=1.18, max_inner_pause=0.15, outro_tail=1.55,
        sources={s["src"]: "narr" for s in CEA_MET_SEGMENTS},
        segments=CEA_MET_SEGMENTS,
        schedule=CEA_MET_SCHEDULE,
    ),
    # GROUP CEA · «¿Cómo elegir el tema de tu tesis?» (misma voz; un poco más ágil para no pasar de 45 s)
    "cea-tema-tesis": dict(
        narr_tempo=1.18, max_inner_pause=0.15, outro_tail=1.55,
        sources={s["src"]: "narr" for s in CEA_TT_SEGMENTS},
        segments=CEA_TT_SEGMENTS,
        schedule=CEA_TT_SCHEDULE,
    ),
}


# GROUP CEA · Tesis 2 · serie «CEA EXPLICA»: una toma TTS por video, dividida en escenas por
# tools/explica_seg.py (tools/explica/<proyecto>.json: cortes, marcas de todas las palabras y subtítulos)
EXPLICA_TEMPO = {"cea2-problema": 1.10, "cea2-objetivos": 1.10, "cea2-metodologia": 1.10,
                 "cea2-encuesta": 1.14, "cea2-jurado": 1.12,
                 # Portal del Cliente (mismo divisor de escenas y subtítulos)
                 "cea-portal-motion": 1.02, "cea-portal-celular": 1.02, "cea-portal-celular-buho": 1.02,
                 # curso «Aumenta tus ventas con IA»: promo dinámica (toma de 52 s → ≤ 45 s)
                 "cea-curso-ia": 1.16,
                 # tutoriales del Portal (≈ 1 min): ritmo ágil pero claro, con un respiro entre secciones
                 "cea-tutorial-tesista-h": 1.02, "cea-tutorial-tesista-v": 1.02,
                 "cea-tutorial-asesor-h": 1.02, "cea-tutorial-asesor-v": 1.02}
# proyectos que reutilizan la toma y los cortes de otro (misma locución, otro storyboard)
EXPLICA_ALIAS = {"cea-portal-celular": "cea-portal-motion",
                "cea-portal-celular-buho": "cea-portal-motion",
                # cada tutorial: una sola locución para la versión horizontal (laptop) y la vertical (celular)
                "cea-tutorial-tesista-h": "cea-tutorial-tesista", "cea-tutorial-tesista-v": "cea-tutorial-tesista",
                "cea-tutorial-asesor-h": "cea-tutorial-asesor", "cea-tutorial-asesor-v": "cea-tutorial-asesor"}
# ajustes opcionales por proyecto: pausa máxima dentro de cada escena (general y por escena), cola final y
# separación entre escenas (p. ej. el temario «relámpago» del curso de IA va casi sin respiro entre frases)
EXPLICA_OPTS = {"cea-curso-ia": dict(max_inner_pause=0.14, outro_tail=1.6, max_pause={"s1_gancho": 0.2},
                                     gaps={"s4_whatsapp": 0.22, "s5_inventario": 0.22, "s6_asistentes": 0.24})}
# tutoriales: cada sección empieza con un respiro (el clic y la pantalla nueva) y el cierre deja leer la web
_TUT = dict(max_inner_pause=0.28, outro_tail=2.4, gap=0.75)
for _p in ("cea-tutorial-tesista-h", "cea-tutorial-tesista-v", "cea-tutorial-asesor-h", "cea-tutorial-asesor-v"):
    EXPLICA_OPTS[_p] = _TUT

# serie «EL JURADO PREGUNTA: ¿QUÉ RESPONDERÍAS?» (10 videos de 25–30 s): gancho → pregunta → respuesta modelo →
# consejo; 1 s antes de la respuesta (el sello «¿Qué responderías?»), 1 s después (la tarjeta completa queda a la vista)
# y una cola sin voz para el cierre
# (logo + «Prepárate para responder con seguridad. CEA EXPLICA», que en el guion es solo texto).
# Tempo por video para que todos queden entre 25 y 30 s sin apurar la voz más de la cuenta.
JURADO_TEMPO = {1: 1.10, 2: 1.06, 3: 1.02, 4: 1.00, 5: 1.08, 6: 1.07, 7: 1.04, 8: 1.06, 9: 1.09, 10: 1.08}
for _n, _tempo in JURADO_TEMPO.items():
    EXPLICA_TEMPO[f"cea-jurado-{_n:02d}"] = _tempo
    EXPLICA_OPTS[f"cea-jurado-{_n:02d}"] = dict(
        max_inner_pause=0.22, max_pause={"s3_respuesta": 0.3}, outro_tail=3.0,
        gaps={"s2_pregunta": 0.45, "s3_respuesta": 1.0, "s4_consejo": 1.0})
# el 4 es el guion más corto: algo más de aire entre escenas y en el cierre para no bajar de 25 s
EXPLICA_OPTS["cea-jurado-04"].update(max_inner_pause=0.26, outro_tail=3.2,
                                    gaps={"s2_pregunta": 0.5, "s3_respuesta": 1.1, "s4_consejo": 1.05})

# App del Portal (V0.28): «Instala la app» y «Notificaciones», verticales de ~45 s. 1 s de apertura antes de la voz,
# ~0,8–1 s entre escenas (cambios de pantalla) y un cierre sin voz para leer; el de la APK es más largo porque vuelve
# a mostrar el QR de descarga.
_APP = dict(max_inner_pause=0.26, outro_tail=3.8, gap=0.8, at=1.0)
EXPLICA_TEMPO.update({"cea-app-instalar": 1.0, "cea-app-notificaciones": 1.0})
EXPLICA_OPTS["cea-app-instalar"] = {**_APP, "outro_tail": 4.6, "gaps": {"s2_qr": 1.0, "s3_instalar": 1.0, "s5_avisos": 1.0}}
EXPLICA_OPTS["cea-app-notificaciones"] = {**_APP, "gaps": {"s3_cliente": 1.0, "s4_asesor": 0.9, "s5_abrir": 0.9}}

# «EL JURADO PREGUNTA – NIVEL 2» (estética 3D): voz ágil en el gancho, las preguntas y el cierre, y algo más pausada en
# las dos respuestas modelo (lo pide el cliente: «la respuesta modelo debe tener un ritmo más pausado»). Un respiro
# antes de cada respuesta (la pregunta queda en el aire) y otro después (la tarjeta completa queda a la vista).
# Tempo general y tempo de las respuestas por video (≈ 45 s: el guion completo no entra en 30 s sin apurar la voz).
JURADO2_TEMPO = {1: (1.12, 1.04), 2: (1.12, 1.04), **{n: (1.12, 1.04) for n in range(3, 11)}}
for _n, (_tempo, _resp) in JURADO2_TEMPO.items():
    EXPLICA_TEMPO[f"cea-jurado2-{_n:02d}"] = _tempo
    EXPLICA_OPTS[f"cea-jurado2-{_n:02d}"] = dict(
        at=0.30, max_inner_pause=0.2, outro_tail=2.7,
        max_pause={"s5_respuesta": 0.32, "s7_respuesta2": 0.32},
        tempos={"s5_respuesta": _resp, "s7_respuesta2": _resp},
        gaps={"s2_intro": 0.3, "s3_info": 0.32, "s4_pregunta": 0.34, "s5_respuesta": 0.58, "s6_pregunta2": 0.58,
              "s7_respuesta2": 0.5, "s8_cta": 0.62})
# videos con guion más largo: tempo algo mayor y pausas más cortas para no pasar de 45 s (pedido del cliente)
JURADO2_AJUSTE = {7: dict(tempo=1.16, resp=1.08, gaps=0.6, tail=2.2), 8: dict(tempo=1.17, resp=1.09, gaps=0.55, tail=2.2)}
for _n, _a in JURADO2_AJUSTE.items():
    _k = f"cea-jurado2-{_n:02d}"
    EXPLICA_TEMPO[_k] = _a["tempo"]
    _o = EXPLICA_OPTS[_k]
    _o["tempos"] = {k: _a["resp"] for k in _o["tempos"]}
    _o["gaps"] = {k: round(v * _a["gaps"], 3) for k, v in _o["gaps"].items()}
    _o["outro_tail"] = _a["tail"]
    _o["max_inner_pause"] = 0.16

# «EL JURADO PREGUNTA – NIVEL 3» (tercera tanda): diálogo con varias voces (tools/explica_seg.py · JURADO3, una toma por
# personaje). Pausas «dramáticas» entre réplicas, que son el remate de cada momento: el golpe tras la pregunta del
# jurado, el silencio incómodo tras la respuesta floja (grillos), la pausa del búho que congela la escena y el rebobinado
# antes de la respuesta correcta. Voz del búho algo ágil (como en el Nivel 2); el jurado pregunta sin apuro y la
# respuesta correcta del tesista va clara y segura. 35–40 s, como pide el PDF.
# s0_alerta: «¡Atención!» / «¡Cuidado!» desde el primer instante (sin acelerar) y la pregunta medio segundo después
JURADO3_OPTS = dict(at=0.14, max_inner_pause=0.24, outro_tail=2.5,
                    max_pause={"s1_pregunta": 0.36, "s2_reaccion": 0.45},
                    tempos={"s0_alerta": 1.0, "s1_pregunta": 1.04, "s2_reaccion": 1.04, "s4_respuesta": 1.07},
                    gaps={"s1_pregunta": 0.5, "s2_reaccion": 1.05, "s3_alto": 1.45, "s4_respuesta": 1.0, "s5_leccion": 0.75,
                          "s6_cta": 0.45})
for _n in range(1, 11):
    EXPLICA_TEMPO[f"cea-jurado3-{_n:02d}"] = 1.12
    EXPLICA_OPTS[f"cea-jurado3-{_n:02d}"] = json.loads(json.dumps(JURADO3_OPTS))
# el 1 tiene el guion más largo: búho y respuesta apenas más ágiles para quedar en ~40 s
EXPLICA_TEMPO["cea-jurado3-01"] = 1.15
EXPLICA_OPTS["cea-jurado3-01"]["tempos"].update({"s1_pregunta": 1.06, "s4_respuesta": 1.1})
EXPLICA_OPTS["cea-jurado3-01"]["outro_tail"] = 2.4
# 2, 5, 7, 8 y 9: las aperturas más largas («¿Tu problema existe… o es un fantasma?», «Si el jurado te pregunta esto…
# no respondas así.», «¡Por esta respuesta te pueden desaprobar!», «¡Cuidado, tesista! Esta pregunta tiene trampa.»,
# «La pregunta del millón: ¿la sabrías responder?») van un poco más ágiles y la pregunta entra antes, hacia el segundo 3
for _p in ("cea-jurado3-02", "cea-jurado3-05", "cea-jurado3-07", "cea-jurado3-08", "cea-jurado3-09"):
    EXPLICA_OPTS[_p]["tempos"]["s0_alerta"] = 1.1
    EXPLICA_OPTS[_p]["gaps"]["s1_pregunta"] = 0.4

# AVIMAX · promoción + demo horizontal (~60 s): la narradora algo ágil (tono de anuncio) y Julio a su ritmo natural
# (sus frases son la emoción de la historia). Respiros donde la imagen lo pide: el «drop» con la marca, la entrada a la
# demo, el cambio al panel, los beneficios y la llamada final; la última frase de Julio continúa la de la narradora.
EXPLICA_TEMPO["avimax-promo"] = 1.12
EXPLICA_OPTS["avimax-promo"] = dict(
    at=0.45, max_inner_pause=0.22, outro_tail=3.4,
    tempos={"s1_gancho": 1.0, "s7_atiempo": 1.0, "s10_familia": 1.02},
    max_pause={"s1_gancho": 0.3},
    gaps={"s2_problema": 0.45, "s3_marca": 0.75, "s4_registro": 0.7, "s5_indicadores": 0.45, "s6_alerta": 0.4,
          "s7_atiempo": 0.35, "s8_panel": 0.65, "s9_beneficios": 0.6, "s10_familia": 0.12, "s11_cta": 0.7})


# «BÚHO CEA TE ENSEÑA – NORMAS APA 7» (tutorial dinámico de 50–60 s): voz del búho ágil (como en el Nivel 3) y un respiro
# antes de cada error para el número y el título en pantalla (el búho no los lee); tras las líneas cortas de los errores
# 2 y 4 queda un poco más de aire para leer el ejemplo correcto; el 5 (el que anuncia la introducción) entra con pausa.
EXPLICA_TEMPO["cea-apa7-01"] = 1.18
EXPLICA_OPTS["cea-apa7-01"] = dict(
    at=0.22, max_inner_pause=0.22, outro_tail=1.9,
    max_pause={"s1_gancho": 0.3},
    gaps={"s2_intro": 0.34, "s3_error1": 0.85, "s4_error2": 0.8, "s5_error3": 1.0, "s6_error4": 0.8,
          "s7_error5": 1.0, "s8_cierre": 0.72, "s9_marca": 0.3})


# Videos 2–11 (una toma por video): tempo según la duración que pide cada guion y respiros donde la pantalla muestra
# algo que el búho no lee (el ejemplo, la lista de requisitos, la comparación de listas, la regla general…). La llamada
# final entra con un respiro corto y la firma («Grupo Cea…») casi pegada.
APA7_SERIE = {
    2: (1.08, {"s2_intro": 0.34, "s3_narrativa": 1.2, "s4_parentetica": 1.15, "s5_cierre": 0.65, "s6_comenta": 0.5,
               "s7_cta": 0.45, "s8_marca": 0.3}),
    3: (1.18, {"s2_intro": 0.34, "s3_incorrecto": 1.0, "s4_correcto": 1.05, "s5_sinpaginas": 0.5, "s6_cierre": 0.7,
               "s7_comenta": 0.5, "s8_cta": 0.45, "s9_marca": 0.3}),
    4: (1.02, {"s2_intro": 0.34, "s3_error": 1.3, "s4_puntuacion": 6.6, "s5_cierre": 0.8, "s6_cta": 0.5, "s7_marca": 0.3}),
    5: (1.15, {"s2_intro": 0.34, "s3_original": 1.3, "s4_incorrecto": 1.5, "s5_correcto": 1.5, "s6_cierre": 0.7,
               "s7_cta": 0.45, "s8_marca": 0.3}),
    6: (1.2, {"s2_intro": 0.34, "s3_regla": 1.05, "s4_importante": 1.0, "s5_ambiguedad": 0.4, "s6_cierre": 0.6,
              "s7_comenta": 0.4, "s8_cta": 1.1, "s9_marca": 0.3}),
    7: (1.08, {"s2_intro": 0.34, "s3_soloTexto": 1.7, "s4_narrativa": 1.4, "s5_recuerda": 0.5, "s6_cierre": 0.7,
               "s7_cta": 0.45, "s8_marca": 0.3}),
    8: (1.01, {"s2_intro": 0.25, "s3_falta": 0.55, "s4_excepcion": 0.45, "s5_cierre": 0.45, "s6_cta": 0.3, "s7_marca": 0.25}),
    9: (1.12, {"s2_intro": 0.34, "s3_ejemplo": 0.55, "s4_elementos": 0.55, "s5_ciudad": 0.4, "s6_cierre": 0.6,
               "s7_comenta": 0.5, "s8_cta": 0.45, "s9_marca": 0.3}),
    10: (1.1, {"s2_intro": 0.34, "s3_incorrecto": 0.55, "s4_impresa": 0.55, "s5_ilustrativo": 0.4, "s6_cierre": 0.7,
                "s7_cta": 0.45, "s8_marca": 0.3}),
    11: (1.24, {"s2_intro": 0.3, "s3_numero": 0.5, "s4_titulo": 0.4, "s5_contenido": 0.45, "s6_nota": 0.45,
                "s7_figura": 0.7, "s8_orden": 0.5, "s9_cierre": 0.6, "s10_comenta": 0.45, "s11_cta": 0.45, "s12_marca": 0.3}),
}
for _n, (_tempo, _gaps) in APA7_SERIE.items():
    EXPLICA_TEMPO[f"cea-apa7-{_n:02d}"] = _tempo
    EXPLICA_OPTS[f"cea-apa7-{_n:02d}"] = dict(at=0.22, max_inner_pause=0.17 if _n == 11 else 0.2, outro_tail=1.9,
                                              max_pause={"s1_gancho": 0.3}, gaps=dict(_gaps))

# La nueva toma del gancho necesita un poco menos de cola, sin acelerar la frase.
EXPLICA_OPTS["cea-apa7-11"]["outro_tail"] = 1.7

def explica_project(name):
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "explica", f"{EXPLICA_ALIAS.get(name, name)}.json")
    with open(path, encoding="utf-8") as f:
        d = json.load(f)
    opts = EXPLICA_OPTS.get(name, {})
    gaps, max_pause = opts.get("gaps", {}), opts.get("max_pause", {})
    segs = []
    for s in d["segments"]:
        # (Nivel 3: cada escena trae su archivo y su hablante)
        seg = dict(id=s["id"], src=s.get("src", d["src"]), speaker=s.get("speaker", "narradora"), text=s["text"],
                   sub=s.get("sub", s["text"]),
                   cut=tuple(s["cut"]), marks=s["marks"], words=s["words"])
        if s["id"] in max_pause:
            seg["max_pause"] = max_pause[s["id"]]
        elif "max_pause" in s:
            seg["max_pause"] = s["max_pause"]
        if s["id"] in opts.get("tempos", {}):      # tempo propio de la escena (p. ej. respuestas más pausadas)
            seg["tempo"] = opts["tempos"][s["id"]]
        if name == "cea-apa7-11" and s["id"] == "s1_gancho":
            # Toma nueva, grabada completa para pronunciar «cuidado» con claridad.
            # Marcas medidas en el WAV nuevo (segundos de la toma original).
            tiempos = [0.24, 0.50, 0.86, 1.00, 1.44, 1.78, 3.06, 4.07, 4.40, 4.69, 5.06, 5.88, 6.21, 6.57]
            claves = ["tus", "tablas", "y", "figuras", "estan", "desordenadas", "cuidado", "apa", "siete", "tambien", "establece", "como", "debes", "presentarlas"]
            seg["src"] = "apa7_11_gancho_v2.wav"
            seg["cut"] = (0.0, 99.0)
            seg["marks"] = dict(zip(claves, tiempos))
            seg["words"] = [[w[0], t] for w, t in zip(s["words"], tiempos)]
            seg["tempo"] = 1.16
        segs.append(seg)
    sched = {segs[0]["id"]: dict(at=opts.get("at", 0.35))}   # «at»: cuándo empieza la voz (apertura más larga)
    gap = opts.get("gap")              # separación general entre escenas (por defecto 0.36 s; 0.40 s antes del cierre)
    for s in segs[1:-1]:
        sched[s["id"]] = dict(gap=gaps.get(s["id"], gap or 0.36), grid=GRID / 4)
    sched[segs[-1]["id"]] = dict(gap=gaps.get(segs[-1]["id"], gap or 0.40), grid=GRID / 4)
    return dict(narr_tempo=EXPLICA_TEMPO[name], max_inner_pause=opts.get("max_inner_pause", 0.2),
                outro_tail=opts.get("outro_tail", 1.9),
                sources={src: "narr" for src in dict.fromkeys(s["src"] for s in segs)}, segments=segs, schedule=sched)


PROJECT = "anuncio"
for i, a in enumerate(sys.argv[1:]):
    if a == "--project" and i + 2 <= len(sys.argv[1:]):
        PROJECT = sys.argv[1:][i + 1]
if PROJECT in EXPLICA_TEMPO:
    PROJECTS[PROJECT] = explica_project(PROJECT)
if PROJECT not in PROJECTS:
    raise SystemExit(f"Proyecto desconocido: {PROJECT} (opciones: {', '.join(PROJECTS)})")
CFG = PROJECTS[PROJECT]
NARR_TEMPO = CFG["narr_tempo"]
MAX_INNER_PAUSE = CFG["max_inner_pause"]
OUTRO_TAIL = CFG["outro_tail"]
SEGMENTS = CFG["segments"]
SCHEDULE = CFG["schedule"]
BUILD = os.path.join(BUILD_ROOT, PROJECT)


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


def compress_pauses(x, t0, t1, fade=0.012, max_pause=None):
    """Extrae x[t0:t1] acortando pausas internas largas. Devuelve audio y TimeMap
    (tiempo fuente absoluto -> tiempo relativo al inicio del recorte)."""
    max_pause = MAX_INNER_PAUSE if max_pause is None else max_pause
    seg = x[int(t0 * SR): int(t1 * SR)].copy()
    sil = [s for s in find_silences(seg, thr_db=-40.0, min_len=0.12)
           if s[0] > 0.05 and s[1] < (len(seg) / SR) - 0.05]
    tm = TimeMap()
    pieces, cursor, out_t = [], 0.0, 0.0
    tm.add(t0, 0.0)
    for a, b in sil:
        if b - a <= max_pause:
            continue
        keep = max_pause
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

    sources = {}
    for name, spec in CFG["sources"].items():
        # spec: "narr" | "dj" | (tipo, tempo propio)
        kind, tempo = spec if isinstance(spec, tuple) else (spec, NARR_TEMPO if spec == "narr" else 1.0)
        path = os.path.join(RAW, name)
        if abs(tempo - 1.0) > 1e-6:
            fast = os.path.join(BUILD, name.replace(".wav", "_tempo.wav"))
            stretch(path, fast, tempo)
            sources[name] = (load_wav(fast), 1.0 / tempo)
        else:
            sources[name] = (load_wav(path), 1.0)
    sil_cache = {k: find_silences(v[0], min_len=0.06) for k, v in sources.items()}

    def variante(name, tempo):
        """La misma toma con otro tempo (escenas con «tempo» propio)."""
        key = f"{name}@{tempo:.3f}"
        if key not in sources:
            path = os.path.join(RAW, name)
            if abs(tempo - 1.0) > 1e-6:
                fast = os.path.join(BUILD, name.replace(".wav", f"_tempo{tempo:.3f}.wav"))
                stretch(path, fast, tempo)
                sources[key] = (load_wav(fast), 1.0 / tempo)
            else:
                sources[key] = (load_wav(path), 1.0)
            sil_cache[key] = find_silences(sources[key][0], min_len=0.06)
        return key

    placed = []
    prev_end = 0.0
    for seg in SEGMENTS:
        key = variante(seg["src"], seg["tempo"]) if "tempo" in seg else seg["src"]
        x, k = sources[key]
        total = len(x) / SR
        sils = sil_cache[key]
        ca, cb = seg["cut"][0] * k, seg["cut"][1] * k
        sa = snap_cut(sils, ca, total)
        sb = snap_cut(sils, cb, total)
        win_a, win_b = sa[1] if ca > 0 else 0.0, sb[0] if cb < total - 0.02 else total
        s0, s1 = speech_bounds(x, win_a, win_b)
        pre, post = 0.04, 0.08
        t0, t1 = max(0.0, s0 - pre), min(total, s1 + post)
        audio, tm = compress_pauses(x, t0, t1, max_pause=seg.get("max_pause"))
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
        extra = {}
        if "sub" in seg:                       # texto de subtítulos y palabras con su tiempo final
            extra["sub"] = seg["sub"]
            extra["words"] = [[w, round(start + tm(v * k), 3)] for w, v in seg.get("words", [])]
        placed.append(dict(id=seg["id"], speaker=seg["speaker"], text=seg["text"],
                           start=round(start, 3), end=round(start + dur, 3),
                           speechStart=round(speech_start, 3), speechEnd=round(speech_end, 3),
                           marks=marks, audio=audio, **extra))
        prev_end = speech_end

    total = float(np.ceil((prev_end + OUTRO_TAIL) * 30) / 30)
    n = int(total * SR)
    voice = np.zeros(n, dtype=np.float32)
    tracks = {"donjose": np.zeros(n, dtype=np.float32), "narradora": np.zeros(n, dtype=np.float32)}
    for p in placed:
        i0 = int(round(p["start"] * SR))
        a = p["audio"][: max(0, n - i0)]
        voice[i0: i0 + len(a)] += a
        if p["speaker"] not in tracks:          # otros hablantes (Nivel 3: jurado, tesista, búho)
            tracks[p["speaker"]] = np.zeros(n, dtype=np.float32)
        tracks[p["speaker"]][i0: i0 + len(a)] += a
    # Video 4: narrar la lista visual durante el hueco entre escenas, sin alterar sus marcas.
    extra_subs = []
    if PROJECT == "cea-apa7-04":
        fast = os.path.join(BUILD, "apa7_04_reglas_tempo.wav")
        stretch(os.path.join(RAW, "apa7_04_reglas.wav"), fast, 1.5)
        a = normalize_speech(fade_edges(sosfilt(hp, load_wav(fast)).astype(np.float32)))
        inicio = next(p["speechEnd"] for p in placed if p["id"] == "s3_error") + 0.12
        limite = next(p["speechStart"] for p in placed if p["id"] == "s4_puntuacion") - 0.08
        assert inicio + len(a) / SR <= limite, "La narración de reglas invade la escena siguiente"
        i = round(inicio * SR)
        voice[i:i + len(a)] += a
        tracks["buho"][i:i + len(a)] += a
        texto = "En párrafo aparte, sin comillas, con sangría e interlineado doble. Incluye autor, año y página."
        tiempos = [0.30, 0.48, 0.91, 1.80, 2.10, 3.10, 3.35, 4.20, 4.35, 5.05, 6.15, 6.55, 7.75, 8.20, 8.45]
        palabras = texto.split()
        assert len(palabras) == len(tiempos)
        extra_subs.append(dict(id="s3_reglas", text=texto, sub=texto, speaker="buho",
            start=inicio, end=inicio + len(a) / SR, speechStart=inicio + 0.2,
            speechEnd=inicio + 9.1 / 1.5,
            words=[[w, round(inicio + t / 1.5, 3)] for w, t in zip(palabras, tiempos)]))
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
        envRate=ENV_RATE, extraSubs=extra_subs,
        segments=[{k: v for k, v in p.items() if k != "audio"} for p in placed],
        env={name: env_db(sig) for name, sig in tracks.items()},
    )
    with open(os.path.join(BUILD, "timeline.json"), "w", encoding="utf-8") as f:
        json.dump(timeline, f, ensure_ascii=False)

    print(f"[{PROJECT}] Duración total: {total:.2f} s  →  {BUILD}")
    for p in placed:
        print(f"  {p['id']:<11} {p['speechStart']:6.2f} → {p['speechEnd']:6.2f}  "
              f"{p['text'][:52]}")
        print("              " + "  ".join(f"{k}={v:.2f}" for k, v in p["marks"].items()))


if __name__ == "__main__":
    main()
