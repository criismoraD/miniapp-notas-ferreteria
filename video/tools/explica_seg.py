#!/usr/bin/env python3
"""Serie «CEA EXPLICA» (GROUP CEA · Tesis 2): una locución por video → escenas para audio_prep.

    python tools/explica_seg.py cea2-problema [cea2-objetivos …]     (sin argumentos: los cinco)

Cada video se graba en una sola toma TTS (todas las escenas + la llamada final). Este script:
  1. alinea todas las palabras con align_words.alinear (DTW sin reconocimiento de voz),
  2. reparte las palabras entre las escenas (mismo corte de palabras que align_words),
  3. corta en el centro de la pausa entre escenas (audio_prep ajusta el corte al silencio más cercano),
  4. escribe tools/explica/<proyecto>.json con, por escena: id, text (lo que dice la voz), sub (texto de los
     subtítulos, p. ej. «TESIS» en mayúsculas), cut, marks (todas las palabras, claves como align_words, con
     _2, _3… si se repiten dentro de la escena) y words [[palabra visible, t], …] para los subtítulos.
Las correcciones manuales (palabras cortas o fundidas que el DTW ubica mal) van en FIX[proyecto][escena].
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from align_words import alinear, clave  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / 'assets' / 'audio' / 'raw'
OUT = Path(__file__).resolve().parent / 'explica'
TOKEN = re.compile(r"[¿¡]?[\wáéíóúüñÁÉÍÓÚÜÑ]+[^\s\w]*")

EXPLICA = {
    'cea2-problema': ('ce2_problema.wav', [
        ('s1_gancho', '¿No sabes cómo formular el problema de tu tesis? Sigue estos tres pasos.', None),
        ('s2_identifica', 'Primero, identifica una situación real que necesite ser estudiada.', None),
        ('s3_pregunta', 'Segundo, convierte esa situación en una pregunta clara y específica. Por ejemplo: '
                        '¿cómo se relaciona la calidad del servicio con la satisfacción del cliente?', None),
        ('s4_coherencia', 'Tercero, verifica que tu objetivo general responda a esa pregunta y que ambos sean '
                          'coherentes.', None),
        ('s5_cta', 'Síguenos y guarda este video.', None),
    ]),
    'cea2-objetivos': ('ce2_objetivos.wav', [
        ('s1_gancho', '¿Confundes el objetivo general con los objetivos específicos? Mira esta diferencia.', None),
        ('s2_general', 'El objetivo general expresa el propósito principal de tu investigación.', None),
        ('s3_especificos', 'Los objetivos específicos descomponen ese propósito en acciones concretas que te '
                           'ayudarán a alcanzarlo.', None),
        ('s4_coherencia', 'Recuerda: los objetivos específicos deben contribuir al objetivo general y ser '
                          'coherentes con tu problema de investigación.', None),
        ('s5_cta', 'Síguenos para más videos.', None),
    ]),
    'cea2-metodologia': ('ce2_metodologia.wav', [
        ('s1_gancho', '¿Y si el jurado te pregunta por qué elegiste esa metodología? ¡No improvises!', None),
        ('s2_relaciona', 'Tu respuesta debe relacionar tus objetivos con los datos que necesitabas obtener.', None),
        ('s3_ejemplo', 'Por ejemplo: elegí un enfoque cuantitativo porque necesitaba medir la satisfacción de los '
                       'clientes mediante datos numéricos.', None),
        ('s4_justifica', 'Recuerda: justifica tu elección según los objetivos y las características reales de tu '
                         'investigación.', None),
        ('s5_cta', 'Comenta tesis para más información.', 'Comenta TESIS para más información.'),
    ]),
    'cea2-encuesta': ('ce2_encuesta.wav', [
        ('s1_gancho', '¿Necesitas aplicar una encuesta para tu tesis? Depende de lo que quieras investigar.', None),
        ('s2_encuesta', 'Si necesitas recoger respuestas estandarizadas para medir opiniones, características o '
                        'variables, una encuesta podría ser adecuada.', None),
        ('s3_entrevista', 'Pero si buscas comprender experiencias o conocer opiniones en profundidad, una '
                          'entrevista podría ser más apropiada.', None),
        ('s4_elige', 'La elección depende de tus objetivos, tu enfoque metodológico y la información que necesitas '
                     'obtener.', None),
        ('s5_cta', 'Síguenos y guarda este video.', None),
    ]),
    'cea2-jurado': ('ce2_jurado.wav', [
        ('s1_gancho', '¿Quieres prepararte para las preguntas del jurado? Empieza repasando estos tres puntos.', None),
        ('s2_problema', 'Primero, practica cómo explicar qué problema investigaste y por qué es importante.', None),
        ('s3_metodo', 'Segundo, prepárate para justificar tu metodología y explicar tus principales resultados.', None),
        ('s4_practica', 'Tercero, realiza un simulacro, responde en voz alta y revisa qué necesitas mejorar. '
                        'Practicar te ayudará a explicar tu investigación con mayor claridad.', None),
        ('s5_cta', 'Comenta tesis para más información.', 'Comenta TESIS para más información.'),
    ]),
    # GROUP CEA · Portal del Cliente (dos opciones de anuncio: con el búho y sin personaje)
    'cea-portal-buho': ('portal_buho.wav', [
        ('s1_gancho', '¿Quieres saber cómo va tu tesis y hablar con tu asesor sin esperar? Te presento el Portal del '
                      'Cliente de Grupo Cea.',
         '¿Quieres saber cómo va tu tesis y hablar con tu asesor sin esperar? Te presento el Portal del Cliente de '
         'GROUP CEA.'),
        ('s2_expediente', 'Al ingresar, verás tu expediente: tu asesor asignado, tu porcentaje de avance y cada etapa '
                          'de tu tesis.', None),
        ('s3_mensajes', 'En Mensajes conversas directamente con tu asesor: le envías tus avances, archivos y dudas, y '
                        'todo queda guardado en tu expediente.', None),
        ('s4_ia', 'Además, tienes asistentes de inteligencia artificial: mejoran la redacción de tus borradores, '
                  'transcriben tus audios y resumen tus conversaciones con tu asesor.', None),
        ('s5_cursos', 'Y en Cursos aprendes a tu ritmo, con lecciones, videos y evaluaciones.', None),
        ('s6_cta', '¿Quieres tu acceso? Contrata tu asesoría con Grupo Cea. ¡Escríbenos al WhatsApp!',
         '¿Quieres tu acceso? Contrata tu asesoría con GROUP CEA. ¡Escríbenos al WhatsApp!'),
    ]),
    # (toma recortada: se quitó «y tus cursos» de la escena 5, de silencio a silencio, sin regrabar)
    'cea-portal-motion': ('portal_motion_sin_cursos.wav', [
        ('s1_gancho', 'Tu tesis avanza mejor cuando estás en contacto con tu asesor.', None),
        ('s2_portal', 'Por eso, Grupo Cea creó el Portal del Cliente: una app para seguir tu tesis paso a paso, junto a '
                      'tu asesor.',
         'Por eso, GROUP CEA creó el Portal del Cliente: una app para seguir tu tesis paso a paso, junto a tu asesor.'),
        ('s3_chat', 'Chatea con tu asesor, comparte tus archivos y recibe sus respuestas en el mismo hilo, desde tu '
                    'celular o tu computadora.', None),
        ('s4_ia', 'Sus asistentes de inteligencia artificial te ayudan a mejorar tu redacción, transcribir audios y '
                  'resumir cada conversación.', None),
        ('s5_todo', 'Además, revisa tu avance, la fecha de tu entrega, tus versiones, todo en un solo lugar.', None),
        ('s6_cta', '¿Aún no tienes acceso? Contrata tu asesoría y escríbenos al WhatsApp. Grupo Cea: tu asesor, siempre '
                   'cerca.',
         '¿Aún no tienes acceso? Contrata tu asesoría y escríbenos al WhatsApp. GROUP CEA: tu asesor, siempre cerca.'),
    ]),
}

# escenas que se alinean (para no descuadrar el resto de la toma) pero no van en el video
OMITIR = {'cea-portal-buho': {'s5_cursos'}}

# correcciones manuales verificadas con tools/plot_align.py (tiempo del archivo original)
FIX = {
    'cea2-problema': {'s3_pregunta': {'ejemplo': 15.47}, 's4_coherencia': {'esa': 24.62, 'ambos': 25.70}},
    'cea2-metodologia': {'s1_gancho': {'si': 0.40, 'el': 0.50, 'jurado': 0.56}, 's3_ejemplo': {'ejemplo': 11.12}},
}


def build(project):
    src, scenes = EXPLICA[project]
    path = RAW / src
    full = ' '.join(s[1] for s in scenes)
    r = alinear(str(path), full)
    words, starts, pauses = r['palabras'], r['inicios'], r['pausas']
    segs, i = [], 0
    for idx, (sid, text, sub) in enumerate(scenes):
        toks = TOKEN.findall(text)
        n = len(toks)
        w, t = words[i:i + n], starts[i:i + n]
        vis = TOKEN.findall(sub) if sub else toks
        if len(vis) != n:
            vis = toks
        seen, marks = {}, {}
        for p, tt in zip(w, t):
            k = clave(p)
            seen[k] = seen.get(k, 0) + 1
            marks[k if seen[k] == 1 else f'{k}_{seen[k]}'] = tt
        marks.update(FIX.get(project, {}).get(sid, {}))
        segs.append(dict(id=sid, text=text, sub=sub or text, first=t[0], marks=marks,
                         words=[[v, marks.get(k, tt)] for v, tt, k in zip(vis, t, list(marks.keys())[:n])]))
        i += n
    if i != len(words):
        raise SystemExit(f'{project}: {len(words)} palabras alineadas, {i} repartidas')
    # cortes en el centro de la pausa que precede a cada escena
    for a, b in zip(segs, segs[1:]):
        tb = b['first']
        prev = [(pa, pb) for pa, pb in pauses if pb <= tb + 0.06 and pb >= tb - 0.6]
        cut = (prev[-1][0] + prev[-1][1]) / 2 if prev else tb - 0.08
        a['cut_b'] = b['cut_a'] = round(cut, 3)
    segs[0]['cut_a'], segs[-1]['cut_b'] = 0.0, 99.0
    out = dict(src=src, segments=[])
    for s in segs:
        if s['id'] in OMITIR.get(project, set()):
            continue
        d = dict(id=s['id'], text=s['text'], sub=s['sub'], cut=[s['cut_a'], s['cut_b']], marks=s['marks'],
                 words=s['words'])
        if s is segs[0]:
            d['max_pause'] = 0.30
        out['segments'].append(d)
    OUT.mkdir(exist_ok=True)
    (OUT / f'{project}.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'{project}: {r["dur"]:.2f} s · voz {r["voz"][0]:.2f}–{r["voz"][1]:.2f} · pausas '
          + ', '.join(f'{a:.2f}–{b:.2f}' for a, b in pauses if b - a >= 0.25))
    for s in out['segments']:
        print(f'  {s["id"]:<15} cut {s["cut"][0]:6.2f}–{s["cut"][1]:6.2f} · '
              + '  '.join(f'{k}={v:.2f}' for k, v in s['marks'].items()))


if __name__ == '__main__':
    for p in (sys.argv[1:] or list(EXPLICA)):
        build(p)
